# LeadCRM – Client Lead Management System

A full-stack CRM application built with React, Node.js, Express, and MongoDB to manage leads, track status, add notes, and visualize sales pipelines.

## Features

* Secure JWT Authentication
* Lead Management (Create, Read, Update, Delete)
* Lead Status Tracking (New, Contacted, Converted, Lost)
* Search and Filter Leads
* Notes & Follow-ups
* Analytics Dashboard
* Kanban Pipeline View
* MongoDB Database Integration

## Tech Stack

* Frontend: React, CSS
* Backend: Node.js, Express
* Database: MongoDB, Mongoose
* Authentication: JWT, bcryptjs

## Installation

```bash
git clone <repository-url>
cd mini-crm
npm install
```

Create a `.env` file:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Run the project:

```bash
# Backend
cd server
npm run dev

# Frontend
cd client
npm start
```

## Demo Login

Email: [admin@leadcrm.io](mailto:admin@leadcrm.io)
Password: admin123

## License

MIT License
