# Portfolio Website Management API

Express, MongoDB Atlas, JWT authentication, Multer and Cloudinary API.

## Local setup

1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in your own credentials.
4. Run `npm run dev`.
5. Open `http://localhost:5000/`.

## Vercel deployment

1. Push this backend folder to a GitHub repository. Do not commit `.env` or `node_modules`.
2. Import the repository into Vercel.
3. Set the project Root Directory to the backend repository root.
4. Add these Environment Variables in Vercel:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN`
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
   - `FRONTEND_URL` (set this to the deployed frontend origin)
   - `FRONTEND_URLS` (optional comma-separated additional origins)
5. Deploy. Vercel detects the Express app exported by `server.js`.
6. Test the deployment root URL; it should return a JSON status response.

## API routes

- `POST /auth/register`
- `POST /auth/login`
- `GET /websites`
- `GET /websites/:id`
- `POST /websites` (admin token required)
- `PUT /websites/:id` (admin token required)
- `DELETE /websites/:id` (admin token required)

## Notes

- The MongoDB environment variable name is `MONGO_URI`.
- Admin creation is a one-time local script: `node createAdmin.js`. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in a local, uncommitted `.env` before running it.
- Keep all secrets out of GitHub and frontend environment variables.
