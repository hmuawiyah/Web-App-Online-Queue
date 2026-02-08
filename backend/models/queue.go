package models

import "time"

type Queue struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Number    string    `gorm:"not null" json:"number"`
	Name      string    `gorm:"not null" json:"name"`
	Status    string    `gorm:"default:waiting" json:"status"` // waiting, serving, done, cancelled
	CreatedAt time.Time `gorm:"index" json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
