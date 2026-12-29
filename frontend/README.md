# Portfolio Frontend

React + Vite frontend for the public portfolio and JWT-protected admin dashboard.

## Features

- Public portfolio project listing, search, category and technology filters
- Public project gallery with image lightbox
- Admin login through the Express `/auth/login` endpoint
- Admin dashboard with project statistics
- Create, edit and delete projects through the Express API
- Multi-select categories and technology tags
- Cloudinary image upload through the backend
- Responsive admin sidebar, grid/list views and pagination

## Requirements

- Node.js 20.19+ or 22.12+
- The Express/MongoDB backend running separately

## Setup

1. Extract the frontend folder and open it in a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env` in the frontend root (or copy `.env.example`) and set the backend URL:

   ```env
   VITE_API_URL=http://localhost:5000
   ```

4. Start the backend first, then run:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite.

## API contract

The frontend expects these backend endpoints:

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/auth/login` | Public |
| GET | `/websites` | Public |
| POST | `/websites` | Admin JWT |
| PUT | `/websites/:id` | Admin JWT |
| DELETE | `/websites/:id` | Admin JWT |

The login endpoint should return a JWT token and an admin user object:

```json
{
  "token": "JWT_TOKEN",
  "data": {
    "id": "USER_ID",
    "name": "Administrator",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

Protected requests send `Authorization: Bearer <token>`.

Project create/update requests use `multipart/form-data` with `categories` and `tags` as JSON strings, plus an optional `image` file. The browser sets the multipart boundary automatically; do not manually set the `Content-Type` header.

## Security

- Do not put admin usernames, passwords, JWT secrets, MongoDB credentials or Cloudinary secrets in frontend `.env` files.
- Only `VITE_API_URL` belongs in the frontend environment. Vite exposes `VITE_` variables to the browser.
- Create the admin account on the backend using the backend's admin creation script.
- The backend must verify JWTs and enforce the admin role for create, update and delete endpoints. Frontend route guards are only a user-interface convenience.
- Use HTTPS when deploying.

## Build

```bash
npm run build
npm run preview
```

The generated production files are written to `dist/`.
