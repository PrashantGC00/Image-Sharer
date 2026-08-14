package features

import (
	"context"
	"log"
	"mime/multipart"
	"os"
	"path/filepath"
	"server/apps/lib"
	"server/apps/middleware"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
)

func ImageRoutes(r fiber.Router) {
	images := r.Group("/images")

	images.Post("/", middleware.ValidateFile(middleware.DefaultFileValidation), func(c fiber.Ctx) error {
		file := c.Locals("validatedFile").(*multipart.FileHeader)

		if err := os.MkdirAll("uploads", 0755); err != nil {
			return fiber.NewError(fiber.StatusInternalServerError, "Internal Server Error")
		}

		id := uuid.NewString()
		ext := filepath.Ext(file.Filename)
		destination := filepath.Join("uploads", id+ext)

		if err := c.SaveFile(file, destination); err != nil {
			log.Printf("error saving file: %v", err)
			return fiber.NewError(fiber.StatusInternalServerError, "Internal Server Error")
		}

		ctx := context.Background()
		if err := lib.Redis.HSet(ctx, "image_paths", id, destination).Err(); err != nil {
			log.Printf("error saving path hash: %v", err)
			return fiber.NewError(fiber.StatusInternalServerError, "Internal server error")
		}
		if err := lib.Redis.Set(ctx, "ttl:"+id, "1", time.Duration(lib.App.TTL)*time.Minute).Err(); err != nil {
			log.Printf("error saving ttl key: %v", err)
			return fiber.NewError(fiber.StatusInternalServerError, "Internal server error")
		}

		return c.JSON(fiber.Map{
			"message": "uploaded successfully",
			"file":    id,
		})
	})

	images.Get("/:id", func(c fiber.Ctx) error {
		id := c.Params("id")
		path, err := lib.Redis.HGet(c.Context(), "image_paths", id).Result()
		if err == redis.Nil {
			return fiber.NewError(fiber.StatusNotFound, "Image not found")
		}
		if err != nil {
			return fiber.NewError(fiber.StatusInternalServerError, "Internal server error")
		}
		return c.JSON(fiber.Map{
			"id":   id,
			"path": path,
		})
	})

	images.Delete("/:id", func(c fiber.Ctx) error {
		id := c.Params("id")
		if id == "" {
			return fiber.NewError(fiber.StatusBadRequest, "id is required")
		}

		ctx := c.Context()

		path, err := lib.Redis.HGet(ctx, "image_paths", id).Result()
		if err == redis.Nil {
			return fiber.NewError(fiber.StatusNotFound, "Image not found")
		}
		if err != nil {
			log.Printf("error fetching path for %s: %v", id, err)
			return fiber.NewError(fiber.StatusInternalServerError, "Internal server error")
		}

		if err := os.Remove(path); err != nil && !os.IsNotExist(err) {
			log.Printf("error deleting file %s: %v", path, err)
			return fiber.NewError(fiber.StatusInternalServerError, "Internal server error")
		}

		if err := lib.Redis.HDel(ctx, "image_paths", id).Err(); err != nil {
			log.Printf("error deleting hash entry for %s: %v", id, err)
			return fiber.NewError(fiber.StatusInternalServerError, "Internal server error")
		}

		if err := lib.Redis.Del(ctx, "image:ttl:"+id).Err(); err != nil {
			log.Printf("warning: failed to delete ttl key for %s: %v", id, err)
		}

		return c.JSON(fiber.Map{
			"message": "deleted successfully",
		})
	})
}
