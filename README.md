# share_images

Upload an image, get a link. It's automatically deleted after 30 minutes.

## Structure

- `server/` — Go (Fiber) API: upload, fetch, delete
- `client/` — Next.js frontend
- Redis stores image metadata and handles expiry

## Setup

1. Run:
   ```bash
   docker compose up --build
   ```
2. Open the client at the port set in `docker-compose.yml`

## API

| Method | Route             | Description       |
|--------|-------------------|--------------------|
| POST   | `/api/images`     | Upload an image (`image` field) |
| GET    | `/api/images/:id` | Get an image's path |
| DELETE | `/api/images/:id` | Delete an image early |
