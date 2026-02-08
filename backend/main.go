package main

import (
	"log"
	"os"

	"backend/db"
	"backend/handlers"
	"backend/middleware"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Println("Warning: Error loading .env file")
	}

	db.ConnectDatabase()

	// Start WebSocket Hub
	go handlers.RunHub()

	r := gin.Default()

	// CORS Middleware
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	// WebSocket request handler
	r.GET("/ws", handlers.HandleWebSocket)

	api := r.Group("/api")
	{
		// Auth
		api.POST("/auth/login", handlers.Login)

		// Public Queue Routes
		api.POST("/queue", handlers.TakeQueue) // Ambil antrian
		api.GET("/queue/current", handlers.GetCurrentQueue)
		api.GET("/queue/:id", handlers.GetQueueById)
		api.DELETE("/queue/:id", handlers.CancelQueue)
		api.GET("/queue", handlers.GetAllQueues) // For demo/debug purposes, maybe limit? Let's keep for now.

		// Protected Admin Routes
		admin := api.Group("/admin")
		admin.Use(middleware.AuthMiddleware())
		{
			admin.GET("/queue", handlers.GetAllQueues)
			admin.PUT("/queue/:id", handlers.UpdateQueueStatus)
			admin.POST("/queue/next", handlers.CallNextQueue)
			admin.POST("/queue/reset", handlers.ResetQueue)
		}
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Println("Server running on port " + port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to run server:", err)
	}
}
