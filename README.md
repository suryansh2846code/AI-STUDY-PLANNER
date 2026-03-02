📚 AI Study Planner

An AI-powered study planner that helps students generate personalized study schedules, track progress, and stay consistent with their learning goals.

Built as a modern frontend application to explore real-world AI integration in productivity tools.

🚀 Features

🤖 AI-powered study plan generation (Google Gemini integration)

📅 Personalized schedule creation based on user input

🔥 Daily study streak tracking (localStorage-based)

📊 Progress tracking dashboard

🎯 Daily study goal management

💾 Local data persistence (no backend required)

🌙 Responsive and clean modern UI

⚡ Smooth animations and interactive components

🛠 Tech Stack

Frontend

React (with Vite)

TypeScript

Tailwind CSS

Lucide React (Icons)

Framer Motion (Animations)

AI Integration

Google Gemini API (client-side integration)

⚠️ Note: This version is currently frontend-only. All data persistence is handled using browser localStorage.

📂 Project Structure
AI-STUDY-PLANNER/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── utils/
│   └── App.tsx
│
├── index.html
├── package.json
└── vite.config.ts
⚙️ Setup Instructions
1️⃣ Clone the Repository
git clone https://github.com/suryansh2846code/AI-STUDY-PLANNER.git
cd AI-STUDY-PLANNER
2️⃣ Install Dependencies
npm install
3️⃣ Add Environment Variables

Create a .env file in the root directory:

VITE_GEMINI_API_KEY=your_google_gemini_api_key
4️⃣ Run Development Server
npm run dev

The app will run at:

http://localhost:5173
🧠 How It Works

User enters study details (subjects, timeline, goals).

The app sends a prompt to the Gemini API.

AI generates a structured study plan.

Plan is formatted and displayed in the dashboard.

Progress and streak data are stored locally in the browser.

📈 Learning Outcomes

Integrating AI APIs into frontend applications

Managing async API calls and loading states

State management in React

LocalStorage-based persistence

Building responsive UI with Tailwind

Implementing smooth UI animations

🔮 Future Improvements

Backend integration for user authentication

Cloud database support

Study plan export (PDF/Markdown)

Advanced analytics dashboard

Multi-user support

Smart time estimation logic

📄 License

This project is open-source and available under the MIT License.