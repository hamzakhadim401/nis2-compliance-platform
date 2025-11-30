# NIS2 Compliance Platform - Setup Guide

## 🚀 Quick Start (1 Week MVP)

This guide will help you set up and run the NIS2 Compliance Platform.

## Prerequisites

### Required Software
- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 14+ ([Download](https://www.postgresql.org/download/))
- **npm** or **yarn** (comes with Node.js)

### Optional
- **Redis** (for caching, optional for MVP)
- **Git** (for version control)

## 📦 Installation Steps

### 1. Install Node.js and PostgreSQL

**Ubuntu/Debian:**
```bash
# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib
```

**macOS:**
```bash
# Using Homebrew
brew install node@18
brew install postgresql@14
```

**Windows:**
- Download Node.js from [nodejs.org](https://nodejs.org/)
- Download PostgreSQL from [postgresql.org](https://www.postgresql.org/download/windows/)

### 2. Set Up Database

```bash
# Create database
sudo -u postgres psql
CREATE DATABASE nis2_platform;
CREATE USER nis2_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE nis2_platform TO nis2_user;
\q
```

### 3. Run Database Schema

```bash
cd ~/nis2-platform
psql -U nis2_user -d nis2_platform -f database/schema.sql
```

### 4. Install Backend Dependencies

```bash
cd ~/nis2-platform/backend
npm install
```

### 5. Configure Backend Environment

```bash
cd ~/nis2-platform/backend
cp .env.example .env
# Edit .env with your database credentials
nano .env
```

**Required .env variables:**
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nis2_platform
DB_USER=nis2_user
DB_PASSWORD=your_secure_password
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this
```

### 6. Install Frontend Dependencies

```bash
cd ~/nis2-platform/frontend
npm install
```

### 7. Configure Frontend Environment

```bash
cd ~/nis2-platform/frontend
# Create .env file
echo "VITE_API_URL=http://localhost:3000/api" > .env
```

## 🏃 Running the Application

### Start Backend

```bash
cd ~/nis2-platform/backend
npm run dev
```

Backend will run on: `http://localhost:3000`

### Start Frontend (in a new terminal)

```bash
cd ~/nis2-platform/frontend
npm run dev
```

Frontend will run on: `http://localhost:5173`

## ✅ Verify Installation

1. **Check Backend Health:**
   ```bash
   curl http://localhost:3000/health
   ```
   Should return: `{"status":"healthy","database":"connected"}`

2. **Open Frontend:**
   - Navigate to `http://localhost:5173`
   - You should see the login page

3. **Test Registration:**
   - Click "Register"
   - Create a test account (Hub or Supplier)
   - You should be redirected to dashboard

## 🗄️ Database Seed Data (Optional)

To add sample questions for assessments, run:

```bash
psql -U nis2_user -d nis2_platform -f database/seed_questions.sql
```

(We'll create this file in the next phase)

## 🐛 Troubleshooting

### Database Connection Error
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Verify credentials in `.env`
- Check database exists: `psql -U nis2_user -d nis2_platform -c "SELECT 1;"`

### Port Already in Use
- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port in `frontend/vite.config.ts`

### Module Not Found
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

### CORS Errors
- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL
- Check backend is running

## 📁 Project Structure

```
nis2-platform/
├── backend/
│   ├── src/
│   │   ├── config/       # Database, environment config
│   │   ├── controllers/  # Request handlers
│   │   ├── middleware/   # Auth, validation middleware
│   │   ├── models/       # Database models (future)
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   ├── utils/        # Helper functions
│   │   └── server.js     # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   ├── stores/       # Zustand stores
│   │   ├── utils/        # Helper functions
│   │   └── types/        # TypeScript types
│   └── package.json
├── database/
│   └── schema.sql        # Database schema
└── docs/                # Documentation
```

## 🔒 Security Notes

- **Never commit `.env` files** (already in `.gitignore`)
- Change all default secrets in production
- Use strong passwords for database
- Enable HTTPS in production
- Set up proper CORS policies

## 📝 Next Steps

1. ✅ Backend API is running
2. ✅ Frontend is running
3. ✅ Authentication works
4. ⏭️ Add supplier management (Day 3)
5. ⏭️ Add assessment system (Day 4)
6. ⏭️ Add policy generator (Day 5)

## 🆘 Need Help?

Check the logs:
- Backend: Console output
- Frontend: Browser console (F12)
- Database: `sudo tail -f /var/log/postgresql/postgresql-*.log`

---

**Status:** Day 1 Complete ✅
- Database schema created
- Backend structure ready
- Frontend structure ready
- Authentication system ready

