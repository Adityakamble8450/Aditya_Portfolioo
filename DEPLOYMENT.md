# Deployment Guide

This project is split into:

- `frontend` -> deploy to Vercel
- `backend` -> deploy to Render

## 1. Prepare your environment values

### Backend values for Render

Use [`backend/.env.example`](backend/.env.example) as the template.

You will need:

- `MONGO_URI`
- `JWT_SECRET`
- `ADMIN_SETUP_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_USERNAME`
- `CORS_ORIGIN`

For production, set:

- `NODE_ENV=production`
- `CORS_ORIGIN=https://your-frontend-domain.vercel.app`

If you use a custom Vercel domain, put that domain in `CORS_ORIGIN` instead.

### Frontend values for Vercel

Use [`frontend/.env.example`](frontend/.env.example) as the template.

Set:

- `VITE_API_URL=https://your-render-backend.onrender.com/api`

## 2. Deploy backend to Render

### Option A: deploy from the Render dashboard

1. Push this project to GitHub.
2. Open Render.
3. Click `New +` -> `Web Service`.
4. Connect your GitHub repository.
5. Set these values:

- `Root Directory`: `backend`
- `Runtime`: `Node`
- `Build Command`: `npm install`
- `Start Command`: `npm start`

6. Add the environment variables from the backend section above.
7. Click `Create Web Service`.

After deploy finishes, test:

- `https://your-render-backend.onrender.com/`

It should return a JSON response saying the backend is running.

### Option B: deploy using `render.yaml`

This repo already includes [`render.yaml`](render.yaml).

1. Push the repo to GitHub.
2. In Render, create a new `Blueprint`.
3. Select this repository.
4. Render will read `render.yaml`.
5. Fill in the missing secret env vars when Render asks.

## 3. Deploy frontend to Vercel

1. Push this project to GitHub.
2. Open Vercel.
3. Click `Add New...` -> `Project`.
4. Import the same GitHub repository.
5. Important: set `Root Directory` to `frontend`.
6. Add this environment variable:

- `VITE_API_URL=https://your-render-backend.onrender.com/api`

7. Deploy.

This repo already includes [`frontend/vercel.json`](frontend/vercel.json), which makes React Router routes like `/projects`, `/about`, and `/dashboard` work correctly on Vercel.

## 4. Connect frontend and backend

After both are deployed:

1. Copy your Vercel frontend URL.
2. Open Render service settings.
3. Update `CORS_ORIGIN` to that Vercel URL.
4. Redeploy the backend if needed.

Example:

```env
CORS_ORIGIN=https://aditya-portfolio.vercel.app
VITE_API_URL=https://aditya-portfolio-backend.onrender.com/api
```

## 5. Important note about uploads

Your backend currently stores uploaded files in `backend/uploads`.

That works locally, but on Render the filesystem is not permanent. This means files uploaded from the dashboard can disappear after a restart or redeploy.

For a stable production setup, move uploads to cloud storage such as:

- ImageKit
- Cloudinary
- AWS S3
- Supabase Storage

This repo now supports ImageKit when these backend environment variables are set:

- `IMAGEKIT_PUBLIC_KEY`
- `IMAGEKIT_PRIVATE_KEY`
- `IMAGEKIT_URL_ENDPOINT`

When those values are present, uploads go to ImageKit and MongoDB stores the returned CDN URL plus `publicId`.
When those values are missing, the backend falls back to `backend/uploads` for local development.

## 6. Recommended deployment order

1. Deploy backend to Render
2. Copy the Render backend URL
3. Deploy frontend to Vercel with `VITE_API_URL`
4. Copy the Vercel frontend URL
5. Update Render `CORS_ORIGIN`
6. Test contact form, dashboard login, and project uploads
