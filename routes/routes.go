package routes

import (
	"pdfPassRemover/controllers"

	"github.com/gofiber/fiber/v2"
)

func SetupRoutes(app *fiber.App) {
	app.Get("/", controllers.HealthCheck)
	app.Post("/api/remove-password", controllers.RemovePDFPassword)
}
