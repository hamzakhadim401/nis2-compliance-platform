# Setup Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## Installation

### 1. Database Setup

```bash
# Create database
createdb nis2_platform

# Or using psql
psql -U postgres
CREATE DATABASE nis2_platform;
\q

# Run schema
psql -U postgres -d nis2_platform -f database/schema.sql

# Seed questions (optional)
psql -U postgres -d nis2_platform -f database/seed_questions.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file
cat > .env << EOF
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nis2_platform
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_super_secret_jwt_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
FRONTEND_URL=http://localhost:5173
EOF

npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:3000/api" > .env

npm run dev
```

## Verify Installation

1. Backend: http://localhost:3000/health
2. Frontend: http://localhost:5173

## Troubleshooting

- **Database connection error**: Check PostgreSQL is running and credentials in `.env`
- **Port already in use**: Change PORT in backend `.env`
- **Module not found**: Delete `node_modules` and run `npm install` again
