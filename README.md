# 📋 LeadCRM — Client Lead Management System

A full-stack Mini CRM built with **React + Node.js/Express + MongoDB**.  
Manage leads from website contact forms, track status, add notes, and visualise your pipeline.

---

## 🗂️ Project Structure

```
mini-crm/
├── client/                   ← React frontend
│   ├── public/
│   │   └── index.html        ← HTML entry point
│   ├── src/
│   │   ├── index.css         ← Global stylesheet (no framework)
│   │   ├── index.js          ← React entry
│   │   ├── App.js            ← App shell + Auth context
│   │   ├── api.js            ← All API calls (fetch)
│   │   ├── components/
│   │   │   ├── Sidebar.js
│   │   │   ├── Topbar.js
│   │   │   └── StatusBadge.js
│   │   └── pages/
│   │       ├── LoginPage.js
│   │       ├── LeadsPage.js
│   │       ├── PipelinePage.js
│   │       └── AnalyticsPage.js
│   └── package.json
│
├── server/                   ← Node.js / Express backend
│   ├── index.js              ← Express entry point
│   ├── config/
│   │   └── db.js             ← MongoDB connection
│   ├── models/
│   │   ├── Lead.js           ← Mongoose schema
│   │   ├── Note.js           ← Notes schema
│   │   └── User.js           ← User + bcrypt
│   ├── middleware/
│   │   └── auth.js           ← JWT guard middleware
│   ├── routes/
│   │   ├── auth.js           ← POST /api/auth/login
│   │   ├── leads.js          ← CRUD /api/leads
│   │   ├── notes.js          ← /api/leads/:id/notes
│   │   └── analytics.js      ← /api/analytics/summary
│   ├── scripts/
│   │   └── seedAdmin.js      ← Create first admin user
│   ├── .env.example          ← Copy → .env and fill in
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ✨ Features

| Feature | Details |
|---|---|
| **Lead listing** | Name, email, company, source, status, value |
| **Search & filter** | Real-time search + filter by status/source |
| **Status pipeline** | New → Contacted → Converted → Lost |
| **Notes & follow-ups** | Per-lead notes with timestamps |
| **Kanban view** | Visual pipeline board by status column |
| **Analytics** | Bar charts by status & source, pipeline value |
| **AI Assist** | Claude-powered follow-up recommendations |
| **Secure login** | JWT-based admin authentication |

---

## 🚀 Quick Start

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/mini-crm.git
cd mini-crm
```

### 2. Install dependencies
```bash
# Backend
cd server
npm install

# Frontend (new terminal)
cd ../client
npm install
```

### 3. Configure environment
```bash
cd server
cp .env.example .env
# Edit .env — fill in MONGO_URI and JWT_SECRET
```

### 4. Create the admin user
```bash
cd server
node scripts/seedAdmin.js
```

### 5. Start the servers
```bash
# Terminal 1 — Backend (port 5000)
cd server
npm run dev

# Terminal 2 — Frontend (port 3000)
cd client
npm start
```

Open **http://localhost:3000**  
Login: `admin@leadcrm.io` / `admin123`

---

## 🍃 MongoDB Setup Guide

### Option A: MongoDB Atlas (Free Cloud — Recommended)

MongoDB Atlas gives you a free 512 MB cluster — no installation needed.

#### Step 1 — Create a free account
1. Go to https://www.mongodb.com/cloud/atlas
2. Click **"Try Free"** and sign up
3. Select the **Free (M0)** cluster tier
4. Choose a region close to you (e.g. Mumbai `ap-south-1`)
5. Click **"Create Cluster"** — takes ~2 minutes

#### Step 2 — Create a database user
1. In the left sidebar → **Database Access**
2. Click **"+ Add New Database User"**
3. Set username: `crmadmin` and a strong password
4. Role: **"Read and write to any database"**
5. Click **"Add User"**

#### Step 3 — Whitelist your IP
1. Left sidebar → **Network Access**
2. Click **"+ Add IP Address"**
3. For development: click **"Allow Access from Anywhere"** (0.0.0.0/0)
4. For production: enter only your server's IP
5. Click **"Confirm"**

#### Step 4 — Get your connection string
1. Left sidebar → **Database** → Click **"Connect"** on your cluster
2. Choose **"Connect your application"**
3. Driver: Node.js, Version: 5.5 or later
4. Copy the URI, it looks like:
   ```
   mongodb+srv://crmadmin:<password>@cluster0.abc12.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual password

#### Step 5 — Update your .env
```env
MONGO_URI=mongodb+srv://crmadmin:YOUR_PASSWORD@cluster0.abc12.mongodb.net/leadcrm?retryWrites=true&w=majority
```
> The `/leadcrm` at the end is the **database name** — MongoDB creates it automatically on first write.

#### Step 6 — Verify connection
```bash
cd server && npm run dev
# You should see: ✅ MongoDB connected: cluster0-shard-00-00.abc12.mongodb.net
```

---

### Option B: Local MongoDB

#### Install MongoDB Community Edition

**macOS (Homebrew)**
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

**Ubuntu / Debian**
```bash
# Import MongoDB GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# Add MongoDB repo
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] \
  https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Windows**
1. Download from https://www.mongodb.com/try/download/community
2. Run the installer (MSI)
3. MongoDB starts automatically as a Windows service

#### Set local URI in .env
```env
MONGO_URI=mongodb://localhost:27017/leadcrm
```

---

## 🔌 API Reference

All endpoints require `Authorization: Bearer <token>` header except `/api/auth/login`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login → returns JWT token |
| GET | `/api/leads` | List leads (supports `?search=&status=&source=`) |
| POST | `/api/leads` | Create a new lead |
| GET | `/api/leads/:id` | Get single lead |
| PUT | `/api/leads/:id` | Update lead |
| PATCH | `/api/leads/:id/status` | Quick status update |
| DELETE | `/api/leads/:id` | Delete lead (also deletes notes) |
| GET | `/api/leads/:id/notes` | Get notes for a lead |
| POST | `/api/leads/:id/notes` | Add a note |
| DELETE | `/api/leads/:id/notes/:noteId` | Delete a note |
| GET | `/api/analytics/summary` | Dashboard metrics |

### Example: Create a lead
```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Priya Sharma",
    "email": "priya@webcraft.in",
    "company": "WebCraft Studio",
    "source": "Contact Form",
    "status": "new",
    "value": 45000
  }'
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, plain CSS (no UI library) |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| AI | Anthropic Claude API (optional) |

---

## 🚢 Deploying to Production

### Frontend → Vercel or Netlify
```bash
cd client
npm run build
# Upload the build/ folder to Vercel/Netlify
```

### Backend → Railway, Render, or Heroku
1. Push the `server/` folder to GitHub
2. Create a new service on Railway/Render and connect your repo
3. Set environment variables:  
   `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL=https://your-frontend.vercel.app`
4. Set start command: `node index.js`

---

## 📝 License

MIT — free to use for personal and commercial projects.
