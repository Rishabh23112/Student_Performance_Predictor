# Adaptive AI Learning System

A full-stack AI-powered educational platform that personalizes learning. It analyzes student answer sheets, provides detailed feedback, generates remedial syllabi, and creates custom practice quizzes using Google's Gemini models.

## ✨ Features

-   **📄 Smart Analysis**: Upload PDF or Image answer sheets for instant, detailed grading and feedback.
-   **� Deep Concept Analysis**: Identifies weak concepts and provides detailed explanations for *why* they are gaps.
-   **�🛤️ Personalized Syllabus**: Automatically generates a 3-step remedial study plan based on your specific weaknesses.
-   **📝 Adaptive Quizzes**: Creates custom MCQ quizzes with explanations to reinforce learning.
-   **🎨 Premium UI**: Features a modern, responsive React interface with "Neo-Brutalism" design elements, built with Tailwind CSS and Framer Motion.
-   **🔑 Secure Access**: Enter your Google API Key directly in the UI—no backend configuration required for keys.

## 🛠️ Tech Stack

-   **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Lucide React
-   **Backend**: FastAPI, Python
-   **AI Model**: Google Gemini 2.5 Flash (via `google-genai` SDK)

## 🚀 Project Setup

### Prerequisites
- Node.js & npm
- Python 3.9+

### 1. Backend Setup

The backend handles the AI processing and logic using FastAPI.

1.  Navigate to the project root directory.
2.  Create and activate a virtual environment (optional but recommended):
    ```bash
    python -m venv venv
    # Windows:
    venv\Scripts\activate
    # Mac/Linux:
    source venv/bin/activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Run the server:
    ```bash
    uvicorn backend.main:app --reload
    ```
    The API will be live at `http://127.0.0.1:8000`.

### 2. Frontend Setup

The frontend provides the interactive user interface.

1.  Open a new terminal and navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
4.  The app will typically open at `http://localhost:5173`.

## 💡 Usage

1.  **Get API Key**: Obtain a Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/app/apikey).
2.  **Launch**: Open the frontend (`http://localhost:5173`) and click "Student Login".
3.  **Authenticate**: Enter your API Key in the input field on the landing page.
4.  **Upload**: Drag and drop your answer sheet (PDF, PNG, JPG) into the scanner area.
5.  **Analyze**: View your score, critique, and clickable "Detected Gaps" with detailed explanations.
6.  **Plan**: Follow the generated dynamic syllabus checklist.
7.  **Practice**: Click "Start Remedial Quiz" to take a test generated specifically for your weak areas.

## 📂 Project Structure

```
├── backend/
│   ├── main.py              # FastAPI application & AI logic
│   └── ...
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main React Application
│   │   ├── index.css        # Tailwind Global Styles
│   │   └── ...
│   ├── package.json         # Frontend dependencies
│   └── ...
├── requirements.txt         # Backend Python dependencies
└── README.md                # Project Documentation
```
