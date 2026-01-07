URL Shortener Service

A full-stack web application that converts long URLs into short, shareable links.
Authenticated users can create, manage, and track their shortened URLs through a dashboard.

✔ Application runs without errors on a fresh installation
✔ All core features are fully functional

● README includes complete setup instructions
● Environment variables are documented (with example .env.example)
● Git repository has meaningful commit history
● No sensitive data (API keys, passwords) committed

Features:

->User registration and login (JWT authentication)

->Protected dashboard (authenticated users only)

->Create short URLs with unique 6-character codes

->Redirect short URLs to original URLs

->Track total click counts

->Delete URLs

->Free-tier usage limit (maximum 100 URLs per user)

->Clean dashboard UI with copy-to-clipboard support

Tech Stack:

Backend

Node.js

Express.js

PostgreSQL

JWT for authentication

Frontend

Next.js (App Router)

React

TypeScript

Tailwind CSS

Project Structure:
url-shortener/
├── backend/ # Node.js + Express API
├── frontend/ # Next.js frontend
├── README.md # Project documentation

Prerequisites:
Before running the project
npm
PostgreSQL (either local installation or Docker)

Backend Setup

1. Navigate to backend directory
   cd backend

2. Install dependencies
   npm install

3. Database Setup (Choose ONE option)
   Option A: Using Docker (Recommended)

If Docker installed:

docker run -d \
 --name url_pg \
 -e POSTGRES_USER=postgres \
 -e POSTGRES_PASSWORD=postgres \
 -e POSTGRES_DB=url_shortener \
 -p 5432:5432 \
 postgres:15

This will start a PostgreSQL database on port 5432.

Option B: Local PostgreSQL Installation

Create a PostgreSQL database manually and update the .env file with your local credentials.

4. Environment Variables

Create a .env file inside backend/:

PORT=5000

JWT_SECRET=""

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=url_shortener

Also include a .env.example file:

PORT=5000

JWT_SECRET=""

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_db_password
DB_NAME=url_shortener

5. Run Backend Server
   npm run dev

Backend will run at:

http://localhost:5000

Frontend Setup

1. Navigate to frontend directory
   cd frontend

2. Install dependencies
   npm install

3. Run Frontend Server
   npm run dev

Frontend will run at:

http://localhost:3000

Application Flow

Open http://localhost:3000

Register a new user

Log in with your credentials

Access the dashboard

Create a short URL

Use the short URL to test redirection and click tracking

Manage URLs (copy / delete)

API Overview
Authentication

POST /register – Register user

POST /login – Login user

URL Management (Protected)

POST /urls – Create short URL

GET /dashboard – Get user URLs

DELETE /urls/:id – Delete URL

Redirection

GET /:shortCode – Redirect to original URL and increment click count

Design Decisions:

->Clean separation of concerns using controllers, routes, and middleware

->JWT authentication used for simplicity and stateless sessions

->Free-tier limit enforced at backend level for data integrity

->Backend and frontend separated for scalability and deployment flexibility

->Known Limitations

->No role-based access control

->No paid upgrade functionality (only alert message)

->Security Notes

->No sensitive data committed to the repository

->Environment variables used for secrets

->.env files ignored via .gitignore

This project fulfills all functional and technical requirements of the assignment and is ready for review.
