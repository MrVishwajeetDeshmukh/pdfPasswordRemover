# PDF Password Remover API

A fast, lightweight Go-based API to remove passwords from PDF files. It leverages the Fiber web framework for performance and the `pdfcpu` library for reliable PDF processing.

## Features

- **In-Memory Processing**: Uploaded PDF files are processed entirely in memory, ensuring no files are temporarily stored or written to disk.
- **Direct Download**: The processed PDF without the password is automatically streamed back to the client in the API response.
- **Fast & Minimal**: Built with Fiber, making the API very lightweight and performant.

## Project Structure

- `main.go`: Application entry point and Fiber server initialization.
- `routes/`: API route definitions.
- `controllers/`: HTTP request handlers (validation, response formatting).
- `services/`: Core business logic for PDF processing entirely in memory.

## Requirements

- Go 1.20+ (or appropriately modern version of Go)

## Installation

1. Clone or download this repository.
2. Navigate to the project directory:
   ```bash
   cd pdfPassRemover
   ```
3. Install the dependencies:
   ```bash
   go mod download
   ```

## Usage

### 1. Start the Server

Run the application:
```bash
go run main.go
```
By default, the server will start on port `3000`. You can override this using the `PORT` environment variable (e.g., `PORT=8080 go run main.go`).

### 2. Endpoints

#### `POST /api/remove-password`

Removes the password from the uploaded PDF file and returns the decrypted file as a download. The downloaded filename will have a `processed_` prefix.

**Request Form Data:**
- `file`: The password-protected PDF file to process.
- `password`: The password needed to decrypt the PDF.

**Example Request (Using `curl`):**
```bash
curl -X POST http://localhost:3000/api/remove-password \
  -F "file=@/path/to/encrypted.pdf" \
  -F "password=your_pdf_password" \
  -o processed_encrypted.pdf
```

#### `GET /`

Health check endpoint to verify the server is running.
