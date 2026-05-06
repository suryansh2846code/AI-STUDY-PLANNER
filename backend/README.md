````md
# 🚀 AI Study Planner — Backend API

A scalable and production-ready REST API built with **Express.js**, **TypeScript**, **MongoDB**, and **Google Gemini AI** to generate personalized AI-powered study plans.

---

# ✨ Features

- 🔐 JWT Authentication
- 🤖 AI-generated study plans using Google Gemini
- 📚 Personalized study scheduling
- 🗂 CRUD operations for study plans
- 📄 Pagination support
- 🛡 Protected routes & middleware
- ⚡ TypeScript for type safety
- 🌍 RESTful API architecture
- ☁ MongoDB Atlas support

---

# 🛠 Tech Stack

| Technology | Usage |
|------------|------|
| Express.js | Backend framework |
| TypeScript | Type safety |
| MongoDB + Mongoose | Database |
| JWT | Authentication |
| Google Gemini AI | AI study plan generation |
| dotenv | Environment variables |
| bcryptjs | Password hashing |

---

# 📦 Prerequisites

Before running the project, make sure you have:

- Node.js 20+
- MongoDB (Local or Atlas)
- Google Gemini API Key

👉 Get Gemini API Key:  
https://aistudio.google.com

---

# ⚙️ Installation & Setup

## 1️⃣ Clone Repository

```bash
git clone <your-repository-url>
cd backend
````

## 2️⃣ Install Dependencies

```bash
npm install
```

## 3️⃣ Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_super_secret_key

GEMINI_API_KEY=your_gemini_api_key
```

## 4️⃣ Start Development Server

```bash
npm run dev
```

Server will start at:

```bash
http://localhost:5000
```

---

# 🌐 API Base URL

```bash
http://localhost:5000/api/v1
```

---

# 📌 API Endpoints

# 🌍 Public Routes

| Method | Endpoint         | Description         |
| ------ | ---------------- | ------------------- |
| GET    | `/api/v1/health` | Server health check |

---

# 🔐 Authentication Routes

| Method | Endpoint                | Description              | Auth |
| ------ | ----------------------- | ------------------------ | ---- |
| POST   | `/api/v1/auth/register` | Register user            | ❌    |
| POST   | `/api/v1/auth/login`    | Login user & get JWT     | ❌    |
| GET    | `/api/v1/auth/me`       | Get current user profile | ✅    |

---

# 📚 Study Plan Routes

| Method | Endpoint                 | Description            | Auth |
| ------ | ------------------------ | ---------------------- | ---- |
| POST   | `/api/v1/plans/generate` | Generate AI study plan | ✅    |
| GET    | `/api/v1/plans`          | Get all user plans     | ✅    |
| GET    | `/api/v1/plans/:id`      | Get plan by ID         | ✅    |
| DELETE | `/api/v1/plans/:id`      | Delete study plan      | ✅    |

---

# 🧪 API Testing with Postman

## Setup

Set environment variable:

```bash
base_url = http://localhost:5000/api/v1
```

After login/register:

* Copy the returned JWT token
* Add it to protected routes:

```bash
Authorization: Bearer <your_token>
```

---

# 📥 Request Examples

## 🔐 Register User

```json
POST /api/v1/auth/register

{
  "name": "Suryansh Singh",
  "email": "suryansh@example.com",
  "password": "SecurePass123"
}
```

---

## 🔑 Login User

```json
POST /api/v1/auth/login

{
  "email": "suryansh@example.com",
  "password": "SecurePass123"
}
```

---

## 🤖 Generate AI Study Plan

```json
POST /api/v1/plans/generate

Authorization: Bearer <token>

{
  "subjects": "Calculus, Organic Chemistry, Physics",
  "examDate": "2026-05-01",
  "dailyHours": "3-4 hours",
  "difficulty": "Intermediate",
  "notes": "Focus more on integration and thermodynamics."
}
```

---

## 📄 Get All Plans

```http
GET /api/v1/plans?page=1&limit=10
Authorization: Bearer <token>
```

---

# 📂 Suggested Project Structure

```bash
src/
│
├── controllers/
├── routes/
├── middleware/
├── models/
├── services/
├── utils/
├── config/
└── app.ts
```

---

# 🔒 Security Features

* Password hashing with bcrypt
* JWT authentication
* Protected API routes
* Environment variable protection
* Input validation

---

# 🚀 Future Improvements

* ✅ Swagger API Documentation
* ✅ Refresh Tokens
* ✅ Email Verification
* ✅ AI Progress Tracking
* ✅ Study Analytics Dashboard
* ✅ Reminder Notifications

---

# 👨‍💻 Author

Developed by **Suryansh Singh**Taranjeet kaur**

---

# 📜 License

This project is licensed under the MIT License.

```
```
