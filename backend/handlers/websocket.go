package handlers

import (
	"log"
	"net/http"
	"sync"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

type Client struct {
	Conn *websocket.Conn
	Send chan []byte
}

var (
	Clients    = make(map[*Client]bool)
	Broadcast  = make(chan []byte)
	Register   = make(chan *Client)
	Unregister = make(chan *Client)
	mutex      = &sync.Mutex{}
)

func HandleWebSocket(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Println("Failed to upgrade to websocket:", err)
		return
	}

	client := &Client{Conn: conn, Send: make(chan []byte, 256)}

	Register <- client

	// Read pump (keep connection alive and handle disconnects)
	go func() {
		defer func() {
			Unregister <- client
			conn.Close()
		}()
		for {
			_, _, err := conn.ReadMessage()
			if err != nil {
				if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
					log.Printf("error: %v", err)
				}
				break
			}
		}
	}()

	// Write pump
	go func() {
		defer func() {
			conn.Close()
		}()
		for {
			select {
			case message, ok := <-client.Send:
				if !ok {
					conn.WriteMessage(websocket.CloseMessage, []byte{})
					return
				}

				w, err := conn.NextWriter(websocket.TextMessage)
				if err != nil {
					return
				}
				w.Write(message)

				if err := w.Close(); err != nil {
					return
				}
			}
		}
	}()
}

func RunHub() {
	for {
		select {
		case client := <-Register:
			mutex.Lock()
			Clients[client] = true
			mutex.Unlock()
			log.Println("New client connected")

		case client := <-Unregister:
			mutex.Lock()
			if _, ok := Clients[client]; ok {
				delete(Clients, client)
				close(client.Send)
				log.Println("Client disconnected")
			}
			mutex.Unlock()

		case message := <-Broadcast:
			mutex.Lock()
			for client := range Clients {
				select {
				case client.Send <- message:
				default:
					close(client.Send)
					delete(Clients, client)
				}
			}
			mutex.Unlock()
		}
	}
}
