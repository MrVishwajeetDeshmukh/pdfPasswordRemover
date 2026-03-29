package controllers

import (
	"bytes"
	"fmt"
	"path/filepath"

	"github.com/gofiber/fiber/v2"

	"pdfPassRemover/services"
)

type ErrorResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
}

func RemovePDFPassword(c *fiber.Ctx) error {
	// Get uploaded file
	file, err := c.FormFile("file")
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Success: false,
			Message: "No file uploaded",
		})
	}

	// Validate file type
	if filepath.Ext(file.Filename) != ".pdf" {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Success: false,
			Message: "Only PDF files are allowed",
		})
	}

	// Get password from form
	password := c.FormValue("password")
	if password == "" {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Success: false,
			Message: "Password is required",
		})
	}

	// Open the uploaded file in memory
	f, err := file.Open()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Success: false,
			Message: "Failed to open uploaded file",
		})
	}
	defer f.Close()

	var outBuf bytes.Buffer

	// Remove password from PDF
	if err := services.DecryptPDFStream(f, &outBuf, password); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Success: false,
			Message: fmt.Sprintf("Failed to remove password: %v", err),
		})
	}

	downloadFilename := "processed_" + file.Filename
	c.Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", downloadFilename))
	c.Set("Content-Type", "application/pdf")

	return c.SendStream(bytes.NewReader(outBuf.Bytes()))
}
