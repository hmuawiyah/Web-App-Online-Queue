package handlers

import (
	"backend/db"
	"backend/models"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type WebSocketMessage struct {
	Type         string  `json:"type"`
	CurrentNum   *string `json:"current_number,omitempty"`
	CurrentName  *string `json:"current_name,omitempty"`
	TotalWaiting *int    `json:"total_waiting,omitempty"`
}

func BroadcastUpdate() {
	var currentServing models.Queue
	var totalWaiting int64

	// Get today's start in local time
	now := time.Now()
	startOfDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	// Get current serving
	db.DB.Where("status = ? AND created_at >= ?", "serving", startOfDay).First(&currentServing)

	// Get total waiting
	db.DB.Model(&models.Queue{}).Where("status = ? AND created_at >= ?", "waiting", startOfDay).Count(&totalWaiting)

	totalWaitingInt := int(totalWaiting)
	var currentNum *string
	var currentName *string

	if currentServing.ID != 0 {
		currentNum = &currentServing.Number
		currentName = &currentServing.Name
	}

	msg := WebSocketMessage{
		Type:         "queue_update",
		CurrentNum:   currentNum,
		CurrentName:  currentName,
		TotalWaiting: &totalWaitingInt,
	}

	updateJSON, _ := json.Marshal(msg)
	Broadcast <- updateJSON
}

func TakeQueue(c *gin.Context) {
	var input struct {
		Name string `json:"name" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Calculate atomic number (max number + 1)
	var lastQueue models.Queue
	var newNumber int

	// Find the highest number created TODAY
	now := time.Now()
	startOfDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	result := db.DB.Where("created_at >= ?", startOfDay).Order("id desc").First(&lastQueue)

	if result.Error == gorm.ErrRecordNotFound {
		newNumber = 1
	} else {
		// Convert string number back to int for calculation
		num, err := strconv.Atoi(lastQueue.Number)
		if err != nil {
			newNumber = 1 // Fallback if conversion fails
		} else {
			newNumber = num + 1
		}
	}

	queue := models.Queue{
		Name:   input.Name,
		Number: fmt.Sprintf("%03d", newNumber),
		Status: "waiting",
	}

	if err := db.DB.Create(&queue).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create queue"})
		return
	}

	BroadcastUpdate()
	c.JSON(http.StatusOK, queue)
}

func GetCurrentQueue(c *gin.Context) {
	var currentServing models.Queue
	var totalWaiting int64

	now := time.Now()
	startOfDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	db.DB.Where("status = ? AND created_at >= ?", "serving", startOfDay).First(&currentServing)
	db.DB.Model(&models.Queue{}).Where("status = ? AND created_at >= ?", "waiting", startOfDay).Count(&totalWaiting)

	c.JSON(http.StatusOK, gin.H{
		"current_serving": currentServing,
		"total_waiting":   totalWaiting,
	})
}

func GetQueueById(c *gin.Context) {
	id := c.Param("id")
	var queue models.Queue

	if err := db.DB.First(&queue, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Queue not found"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch queue"})
		}
		return
	}

	c.JSON(http.StatusOK, queue)
}

func CancelQueue(c *gin.Context) {
	id := c.Param("id")

	// Only allow cancelling if status is waiting
	result := db.DB.Model(&models.Queue{}).Where("id = ? AND status = ?", id, "waiting").Update("status", "cancelled")

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cancel queue"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Queue not found or cannot be cancelled"})
		return
	}

	BroadcastUpdate()
	c.JSON(http.StatusOK, gin.H{"message": "Queue cancelled"})
}

// Admin Handlers

func GetAllQueues(c *gin.Context) {
	queues := []models.Queue{}
	query := db.DB.Order("id desc")

	// Filter by today unless "all=true" is passed
	if c.Query("all") != "true" {
		now := time.Now()
		startOfDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
		query = query.Where("created_at >= ?", startOfDay)
	}

	query.Find(&queues)
	c.JSON(http.StatusOK, queues)
}

func GetAllQueuesDemo(c *gin.Context) {
	queues := []models.Queue{}
	db.DB.Order("id desc").Find(&queues)

	c.JSON(http.StatusOK, queues)
}

func UpdateQueueStatus(c *gin.Context) {
	id := c.Param("id")
	var input struct {
		Status string `json:"status" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := db.DB.Model(&models.Queue{}).Where("id = ?", id).Update("status", input.Status).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update queue"})
		return
	}

	BroadcastUpdate()

	// Broadcast status update for the specific queue
	statusMsg := map[string]interface{}{
		"type":     "queue_status",
		"queue_id": id,
		"status":   input.Status,
	}
	statusMsgJSON, _ := json.Marshal(statusMsg)
	Broadcast <- statusMsgJSON

	c.JSON(http.StatusOK, gin.H{"message": "Queue updated"})
}

func CallNextQueue(c *gin.Context) {
	// 1. Mark current serving as done
	db.DB.Model(&models.Queue{}).Where("status = ?", "serving").Update("status", "done")

	// 2. Find next waiting queue
	var nextQueue models.Queue
	now := time.Now()
	startOfDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	result := db.DB.Where("status = ? AND created_at >= ?", "waiting", startOfDay).Order("id asc").First(&nextQueue)

	if result.Error == gorm.ErrRecordNotFound {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No waiting queue"})
		BroadcastUpdate() // Ensure UI updates even if no one is next
		return
	}

	// 3. Mark next as serving
	nextQueue.Status = "serving"
	db.DB.Save(&nextQueue)

	BroadcastUpdate()

	// Broadcast status update for the next queue
	statusMsg := map[string]interface{}{
		"type":     "queue_status",
		"queue_id": nextQueue.ID,
		"status":   "serving",
	}
	statusMsgJSON, _ := json.Marshal(statusMsg)
	Broadcast <- statusMsgJSON

	c.JSON(http.StatusOK, nextQueue)
}

func ResetQueue(c *gin.Context) {
	// Ideally we don't delete, just ensure new numbers start from 1 next day.
	// But explicit reset might be requested.
	// For this task, we will delete all queues (Truncate) or just soft delete.
	// Let's delete all for simplicity as requested "Reset".

	if err := db.DB.Exec("TRUNCATE TABLE queues RESTART IDENTITY").Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to reset queues"})
		return
	}

	// Broadcast reset for clients to clear localStorage
	msg := map[string]string{"type": "queue_reset"}
	msgJSON, _ := json.Marshal(msg)
	Broadcast <- msgJSON

	BroadcastUpdate()
	c.JSON(http.StatusOK, gin.H{"message": "All queues reset"})
}
