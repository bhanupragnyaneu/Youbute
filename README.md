# VideoTube Backend API

A production-ready, scalable RESTful backend for a video-hosting and social streaming platform built with Node.js, Express, and MongoDB. Designed around modular MVC architecture, standardized API contracts, and minimal external dependencies.

---

## Key Highlights & Production Practices

* **Minimal & Purposeful Dependencies:** Built exclusively with core, battle-tested packages (`express`, `mongoose`, `jsonwebtoken`, `bcrypt`, `multer`, `cloudinary`, `cookie-parser`, `cors`, `dotenv`)—avoiding bloated third-party wrappers in favor of clean custom utilities.
* **Standardized API & Error Handling:** Custom `ApiResponse` and `ApiError` classes enforce uniform JSON response structures and HTTP status codes across every endpoint.
* **Zero Boilerplate Async Control:** A custom `asyncHandler` higher-order wrapper eliminates repetitive `try-catch` blocks and cleanly forwards unhandled promise rejections to Express middleware.
* **Dual-Token Authentication Flow:** Implements stateless JWT **Access Tokens** (short-lived) and **Refresh Tokens** (long-lived, stored in HTTP-only secure cookies and persisted in MongoDB) with automated token rotation.
* **Two-Stage Media Upload Pipeline:** Uses `Multer` for temporary local disk buffering (`./public/temp`) before streaming assets to **Cloudinary**, ensuring automatic cleanup of local temp files on both success and failure.
* **Database-Level Performance:** Leverages MongoDB Aggregation Pipelines (`$lookup`, `$addFields`, `$project`) and pagination (`mongoose-aggregate-paginate-v2`) to compute watch history, subscriber counts, and channel profiles directly inside the database layer.
* **Pre-Save Security Hooks:** Mongoose `pre("save")` middleware automatically hashes passwords with `bcrypt` only when the password field is modified (`this.isModified("password")`).

---

## Project Architecture

```text
src/
├── controllers/      # Request handling, business logic, and response formatting
├── db/               # MongoDB connection setup with fail-fast process exit on error
├── middlewares/      # Custom Express middlewares (JWT verification, Multer config)
├── models/           # Mongoose schemas, instance methods, and pre-save hooks
├── routes/           # Modular API route definitions (v1 versioning)
├── utils/            # Reusable core utilities (ApiError, ApiResponse, asyncHandler, Cloudinary)
├── app.js            # Express app configuration, CORS, cookie/body parsers, and route mounting
├── constants.js      # Centralized application constants (DB name, limits)
└── index.js          # Entry point: environment loading, DB connection, and server initialization
```

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Runtime & Framework** | Node.js, Express.js |
| **Database & ODM** | MongoDB Atlas, Mongoose |
| **Authentication** | JSON Web Tokens (JWT), Bcrypt, Cookie-Parser |
| **File & Media Handling** | Multer, Cloudinary SDK |
| **Code Quality** | Prettier, Nodemon |

---

## Core Features & API Modules

* **Users & Auth (`/api/v1/users`):** Registration with avatar/cover image upload, login/logout, refresh token rotation, password updates, and channel profile/watch history aggregation.
* **Videos (`/api/v1/videos`):** Video & thumbnail publishing, paginated search/filtering, view tracking, and publish status toggling.
* **Subscriptions (`/api/v1/subscriptions`):** Channel subscribe/unsubscribe toggles, subscriber lists, and subscribed channel feeds.
* **Engagement (`/api/v1/likes`, `/api/v1/comments`, `/api/v1/tweets`):** Polymorphic likes (videos, comments, tweets), paginated comments, and community micro-posts.
* **Playlists & Dashboard (`/api/v1/playlists`, `/api/v1/dashboard`):** Custom user playlists and creator analytics (total views, likes, subscribers, and video stats).

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com
cd your-repo-name
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the root directory and add the following:

```env
PORT=8000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net
CORS_ORIGIN=*

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 4. Run the development server
```bash
npm run dev
```

---

## Acknowledgments

* Inspired by **Chai aur Code** (Hitesh Choudhary)

## License

This project is licensed under the MIT License.
