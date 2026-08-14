package middleware

import (
	"mime/multipart"
	"net/http"
	"path/filepath"
	"slices"
	"strings"

	"github.com/gofiber/fiber/v3"
)

type FileValidationType struct {
	FieldName  string
	Extensions []string
	MIMETypes  []string
	MaxSize    int64
}

var DefaultFileValidation = FileValidationType{
	FieldName:  "image",
	Extensions: []string{".jpg", ".png", ".jpeg", ".webp", ".gif"},
	MIMETypes:  []string{"image/jpeg", "image/png", "image/webp", "image/gif"},
	MaxSize:    10 << 20,
}

func ValidateFile(cfg FileValidationType) fiber.Handler {
	return func(c fiber.Ctx) error {
		file, err := c.FormFile(cfg.FieldName)
		if err != nil {
			return fiber.NewError(fiber.StatusBadRequest, cfg.FieldName+" is required")
		}

		if file.Size <= 0 {
			return fiber.NewError(fiber.StatusBadRequest, "empty file")
		}
		if file.Size > cfg.MaxSize {
			return fiber.NewError(fiber.StatusRequestEntityTooLarge, "file exceeds max size")
		}

		ext := strings.ToLower(filepath.Ext(file.Filename))
		if !slices.Contains(cfg.Extensions, ext) {
			return fiber.NewError(fiber.StatusUnsupportedMediaType, "unsupported file extension")
		}

		if err := validateContentType(file, cfg.MIMETypes); err != nil {
			return err
		}

		c.Locals("validatedFile", file)
		return c.Next()
	}
}

func validateContentType(fh *multipart.FileHeader, allowed []string) error {
	f, err := fh.Open()
	if err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "could not read file")
	}
	defer f.Close()

	buf := make([]byte, 512)
	n, err := f.Read(buf)
	if err != nil && n == 0 {
		return fiber.NewError(fiber.StatusInternalServerError, "could not read file")
	}

	contentType := http.DetectContentType(buf[:n])
	if idx := strings.Index(contentType, ";"); idx != -1 {
		contentType = contentType[:idx]
	}

	if !slices.Contains(allowed, contentType) {
		return fiber.NewError(fiber.StatusUnsupportedMediaType, "detected content type not allowed: "+contentType)
	}
	return nil
}
