# 🚀 WhatsApp AI Assistant Pro

> Production-grade WhatsApp AI Assistant built with Node.js, Baileys, OpenRouter, and Ollama.
> Designed with real-world system architecture principles: owner-controlled routing, smart memory compression, personality engine, safety layer, and automatic local LLM fallback.

---

## ✨ Features

### 🧠 Intelligent Conversation Engine
- Short-term memory (last N turns)
- Automatic memory compression
- Context-aware replies
- Per-user isolated memory
- `/reset` to clear memory

### 🎭 Personality & Tone Engine
- Modes:
  - `/mode assistant`
  - `/mode coder`
  - `/mode teacher`
- Tone control:
  - `/tone short` (default)
  - `/tone normal`
  - `/tone detailed`

### 🔒 Owner-Controlled Routing
- Default → Replies only to owner (self-chat)
- `/proxy on` → Replies to others
- `/proxy off` → Ignore others
- Never replies in groups
- No self-loop / no echo
- Duplicate protection

### 🛡 Safety Layer
- Emoji-only messages ignored
- Media messages ignored
- Per-user rate limiting (2s cooldown)
- Spam protection
- Command echo prevention

### ⚡ Human-Like Experience
- Typing indicator simulation
- Smart reply timing
- Smooth conversation flow

### ☁️ + 🤖 Dual AI Architecture
- Primary: OpenRouter (Cloud LLM)
- Fallback: Local LLM (Ollama)
- Automatic failover
- Zero downtime
- Works offline

---

## 🏗 Architecture Overview

### High-Level Flow

```mermaid
flowchart TD

User --> WA[WhatsApp Message]
WA --> Router[Message Router]

Router -->|Owner Only| OwnerCheck
Router -->|Proxy Mode| ProxyCheck
Router -->|Group| Ignore
Router -->|Spam/Emoji/Media| Ignore

OwnerCheck --> Memory
ProxyCheck --> Memory

Memory --> Personality
Personality --> LLM

LLM -->|Cloud Success| Reply
LLM -->|Cloud Fail| LocalLLM

LocalLLM --> Reply

Reply --> Typing
Typing --> SendMessage
SendMessage --> User
```
# 🧠 Memory System Design

Keeps last 6 turns

Compresses when >12 turns

Adds summary as system context

Prevents token overflow

# 🧩 Project Structure
```
whatsapp-ai-assistant-pro/
│
├── src/
│   ├── bot.js            # Routing + Message Handling
│   ├── llm.js            # Cloud + Fallback LLM Logic
│   ├── localLLM.js       # Ollama Local Model
│   ├── memory.js         # Smart Memory + Compression
│   ├── personality.js    # Tone & Mode Engine
│   ├── config.js         # Environment Config
│
├── auth_info/            # WhatsApp session (auto generated)
├── .env                  # Secrets (NOT committed)
├── .gitignore
├── package.json
└── README.md
```
# ⚙️ Installation
1️⃣ Clone Repo
```
git clone https://github.com/YOUR_USERNAME/whatsapp-ai-assistant-pro.git
cd whatsapp-ai-assistant-pro
```
2️⃣ Install Dependencies
```
npm install
```
3️⃣ Create .env
```
OPENROUTER_API_KEY=your_key_here
```
4️⃣ (Optional) Install Local LLM
Install Ollama:
```
https://ollama.com/download
```
Pull model:
```
ollama pull phi3
```
▶️ Run Bot
```
node src/bot.js
```
Scan QR → Your number becomes owner automatically.

# 🔐 Security

- No phone numbers hardcoded

- Owner auto-detected

- .env ignored

- WhatsApp session not pushed

- API key protected

No sensitive logs

# 🧪 Commands
Command	Description

/proxy on	Enable replies to others
/proxy off	Owner-only mode
/mode assistant	Helpful assistant
/mode coder	Technical style
/mode teacher	Step-by-step explanation
/tone short	Concise answers
/tone normal	Balanced answers
/tone detailed	Detailed responses
/reset	Clear conversation memory

# 🎯 System Design Highlights

Modular architecture

- Per-user isolated state

- Automatic fallback strategy

- Defensive message filtering

- Stateless routing with controlled state

- Production-safe design

# 📌 Future Enhancements

- Docker deployment

- Multi-user scaling

- Web dashboard

- Conversation analytics

- Role-based access control

# 👨‍💻 Built With

- Node.js

- Baileys (WhatsApp Web API)

- OpenRouter

- Ollama

- JavaScript (ES Modules / CommonJS)

# ⭐ Why This Project Stands Out

- Unlike typical WhatsApp bots, this system includes:

- Owner routing control

- Smart memory compression

- Personality engine

- Typing simulation

- Safety layer

- Offline AI fallback

- Production architecture

- Designed not just as a bot — but as a real system.

# 📄 License

MIT License
