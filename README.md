# MyPhotos — Full Stack Photo Storage Application (MERN + Cloudinary)

A beginner-friendly, interview-ready cloud photo and video storage web application built with **MongoDB, Express.js, React.js (Vite), Node.js**, and **Cloudinary**.

## Features

- **User Authentication**: Register, login, and persistent JWT sessions with `bcryptjs` password hashing.
- **Cloud Photo & Video Storage**: Upload images (`JPEG`, `PNG`, `WEBP`, `GIF`) and videos (`MP4`, `WEBM`, `MOV`) up to 50 MB to Cloudinary via Express + Multer `upload_stream`.
- **Private Media Dashboard**: Responsive gallery displaying only the logged-in user's media, with search filtering, favorites, albums, Trash & Restore, and full-screen lightbox preview.
- **Cloudinary Sync**: Moving items to Trash keeps the cloud asset; permanent deletion removes both the file from Cloudinary and its metadata record from MongoDB.
- **Protected Routes**: Unauthenticated users are redirected to `/login`, and expired/invalid tokens are handled automatically.

## Folder Structure

```text
MY PHOTOS/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── PhotoModal.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── UploadPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── server/
│   ├── config/
│   │   ├── db.js
│   │   └── imagekit.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── photoController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Photo.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── photoRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
├── package.json
└── README.md
```

## Setup & Running Locally

### 1. Configure Backend (`server/.env`)

Copy `server/.env.example` to `server/.env` and fill in your credentials:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/myphotos
JWT_SECRET=your_super_secret_jwt_key_change_this
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 2. Install Dependencies & Start Backend

```bash
cd server
npm install
npm run dev
```

### 3. Configure & Start Frontend (`frontend/`)

Optionally copy `frontend/.env.example` to `frontend/.env` (defaults to `http://localhost:5000/api`):

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user & return JWT |
| `POST` | `/api/auth/login` | Public | Login user & return JWT |
| `GET` | `/api/auth/me` | Private | Get currently authenticated user |
| `POST` | `/api/photos/upload` | Private | Upload image to ImageKit & save metadata |
| `GET` | `/api/photos` | Private | List logged-in user's photos (`?search=`) |
| `DELETE` | `/api/photos/:id` | Private | Delete photo from ImageKit & MongoDB |
| `GET` | `/api/photos/imagekit-auth` | Private | Generate ImageKit auth parameters |
