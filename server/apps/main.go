package main

import (
	"context"
	"log"
	features "server/apps/features/images"
	"server/apps/lib"

	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/cors"
	"github.com/gofiber/fiber/v3/middleware/static"
)

func init() {
	lib.Load()
	lib.ConnectRedis()
}

func main() {
	app := fiber.New()
	app.Use(cors.New(cors.Config{
		AllowOrigins: []string{
			"http://localhost:3000",
		},
		AllowMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders: []string{"Origin", "Content-Type", "Accept", "Authorization"},
	}))
	app.Use("/Uploads", static.New("./uploads"))

	app.Get("/health", func(c fiber.Ctx) error {
		return c.SendString("OK")
	})

	api := app.Group("/api")
	features.ImageRoutes(api)

	lib.TTLlistenser(context.Background(), 0)
	log.Fatal(app.Listen(lib.App.PORT))
}
