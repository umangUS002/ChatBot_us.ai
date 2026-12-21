<div align="center">

<img src="frontend/public/favicon.svg" alt="us.ai logo" width="84" height="84" />

# us.ai

**A sleek, floating AI chat workspace powered by FastAPI, LangGraph, Groq, and React.**

Live token streaming · Persistent conversation sidebar · Custom Markdown rendering · Animated glassmorphic UI

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=000" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=fff" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=000" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=fff" alt="FastAPI" />
  <img src="https://img.shields.io/badge/LangGraph-Memory-8B5CF6?style=for-the-badge" alt="LangGraph" />
  <img src="https://img.shields.io/badge/Groq-Inference-F55036?style=for-the-badge" alt="Groq" />
</p>

</div>

---

## ✨ Features

- **Floating Glassmorphic UI** — Centered frosted-glass chat window hovering over an animated aurora mesh gradient, moving grid overlay, and rising ambient particles.
- **Live Token Streaming (SSE)** — Responses stream in real time over Server-Sent Events with JSON-encoded chunks so newlines, indentation, and code blocks are never lost.
- **Rich Markdown Rendering** — Zero-dependency renderer supporting headings, bold/italic text, inline code pills, fenced code blocks with a **Copy** button, lists, blockquotes, horizontal rules, and clickable links.
- **Smart Chat Sidebar** — ChatGPT/Gemini-style responsive sidebar:
  - Collapsible docked panel on **desktop**
  - Smooth slide-over drawer on **mobile**
  - **Pin to top**, **inline rename**, and **delete** actions
  - Automatic chat titling from the first message
  - Saved locally in `localStorage` so chats persist across refreshes
- **Thread-Scoped Memory** — Every chat uses its own `thread_id` mapped to LangGraph's `InMemorySaver` checkpointer so context stays isolated per conversation.
- **Modern UX Touches** — Clickable starter prompts, bouncing 3-dot typing indicator, blinking streaming cursor, smooth entrance animations, custom scrollbars, and `prefers-reduced-motion` support.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    A["React + Vite Frontend\n(us.ai UI)"] -- "POST /chat/stream\n{ message, thread_id }" --> B["FastAPI Backend\n(main.py)"]
    B -- "graph.astream(stream_mode='messages')" --> C["LangGraph StateGraph\n(InMemorySaver)"]
    C -- "ChatGroq" --> D["Groq LLM API"]
    D -- "Token chunks" --> C
    C -- "SSE data: { token }" --> B
    B -- "Live stream" --> A
```

---

## 📁 Project Structure

```text
ChatBot/
├── backend/
│   ├── main.py              # FastAPI app, CORS, /chat & /chat/stream SSE endpoints
│   ├── graph.py             # LangGraph StateGraph + ChatGroq + InMemorySaver
│   ├── schemas.py           # Pydantic request/response models
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # GROQ_API_KEY, GROQ_MODEL (not committed)
│
├── frontend/
│   ├── public/
│   │   └── favicon.svg      # Custom us.ai gradient sparkle icon
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx          # Collapsible chat history (pin, rename, delete)
│   │   │   └── MarkdownMessage.jsx  # Rich Markdown + code block copy renderer
│   │   ├── App.jsx                  # Main floating chat app & SSE stream client
│   │   ├── index.css                # Tailwind v4 + aurora, particle & UI animations
│   │   └── main.jsx                 # React entry point
│   ├── index.html           # App title & Inter font
│   ├── package.json
│   ├── vite.config.js
│   └── .env                 # VITE_API_URL (not committed)
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Python** 3.10+
- **Node.js** 18+
- A **Groq API key** from [console.groq.com](https://console.groq.com)

### 1. Start the Backend

```bash
cd backend

# Create & activate a virtual environment
python -m venv .venv
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

Create `backend/.env`:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

Run the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend runs at **`http://127.0.0.1:8000`**.

---

### 2. Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Run the dev server:

```bash
npm run dev
```

Open the local URL shown by Vite (usually **`http://localhost:5173`**) and start chatting!

---

## 🔌 API Reference

### `POST /chat`
Returns a complete non-streaming response.

**Request**
```json
{
  "message": "Explain Docker in one sentence",
  "thread_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response**
```json
{
  "reply": "Docker packages an application and its dependencies into a lightweight, portable container.",
  "thread_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### `POST /chat/stream`
Streams tokens in real time as Server-Sent Events (`text/event-stream`). Each event carries a JSON payload so newlines and formatting characters stay intact:

```text
data: {"token": "Hello"}

data: {"token": " world!\n\n"}
```

---

## ⚙️ Notes

- **Chat History Storage:** The sidebar stores conversations in your browser's `localStorage` (`us_ai_chats_v1`). Clearing site data removes the saved list.
- **Backend Memory:** LangGraph uses `InMemorySaver`, so server-side conversation memory resets when the FastAPI process restarts.
- **Favicon Caching:** After changing `favicon.svg`, press `Ctrl + Shift + R` (or `Cmd + Shift + R`) if your browser still shows the cached icon.

---

<div align="center">
  Built with ⚡ <strong>Groq</strong>, 🧠 <strong>LangGraph</strong>, and ✨ <strong>React</strong>
</div>
