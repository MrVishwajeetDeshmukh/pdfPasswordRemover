package routes

import (
	"pdfPassRemover/controllers"

	"github.com/gofiber/fiber/v2"
)

func SetupRoutes(app *fiber.App) {
	// API Routes
	app.Get("/api/health", controllers.HealthCheck)
	app.Post("/api/remove-password", controllers.RemovePDFPassword)

	// Serve Static Frontend Application
	app.Static("/", "./frontend")
}
