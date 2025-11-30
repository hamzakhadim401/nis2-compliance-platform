# NIS2 Compliance Platform

A dual-sided SaaS platform for managing NIS2 supply chain compliance. Helps large companies (Hubs) assess and monitor their suppliers' cybersecurity posture, while providing small suppliers (SMEs) with an easy way to demonstrate compliance.

## 🎯 Problem Solved

The NIS2 Directive (D.Lgs 138/2024) requires Essential Entities to ensure their suppliers are cybersecurity compliant. This platform automates the assessment process, making it easy for both hubs and suppliers.

## ✨ Features

### For Hubs (Large Companies)
- Dashboard with supplier overview and risk metrics
- Supplier management (add, bulk import, track status)
- Automated invitation system
- Real-time risk scoring
- Compliance reporting

### For Suppliers (SMEs)
- TurboTax-style assessment interface
- Plain language questions (no technical jargon)
- Auto-save functionality
- Policy generator (coming soon)
- Compliance passport (reusable across clients)

## 🚀 Tech Stack

### Backend
- Node.js + Express
- PostgreSQL
- JWT Authentication
- Zod Validation

### Frontend
- React + TypeScript
- Vite
- Tailwind CSS
- Zustand (State Management)
- React Query

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## 🛠️ Setup

### 1. Clone Repository
```bash
git clone https://github.com/hamzakhadim401/nis2-compliance-platform.git
cd nis2-compliance-platform
```

### 2. Database Setup
```bash
# Create database
createdb nis2_platform

# Run schema
psql -U postgres -d nis2_platform -f database/schema.sql

# Seed questions (optional)
psql -U postgres -d nis2_platform -f database/seed_questions.sql
```

### 3. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```

### 4. Frontend Setup
```bash
cd frontend
npm install
echo "VITE_API_URL=http://localhost:3000/api" > .env
npm run dev
```

## 📁 Project Structure

```
nis2-platform/
├── backend/          # Node.js/Express API
│   ├── src/
│   │   ├── config/       # Database, environment
│   │   ├── controllers/  # Request handlers
│   │   ├── middleware/   # Auth, validation
│   │   ├── routes/       # API routes
│   │   └── utils/        # Helpers
│   └── package.json
├── frontend/         # React TypeScript app
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   └── stores/       # State management
│   └── package.json
├── database/         # SQL schemas and seeds
└── docs/            # Documentation
```

## 🔒 Security

- JWT authentication with refresh tokens
- Password hashing (bcrypt)
- Input validation (Zod)
- SQL injection prevention
- Role-based access control
- Organization isolation

## 📊 Current Status

- ✅ Day 1: Foundation & Database
- ✅ Day 2: Authentication System
- ✅ Day 3: Hub Dashboard & Supplier Management
- ✅ Day 4: Supplier Assessment Interface
- ⏳ Day 5: Policy Generator
- ⏳ Day 6: Email System
- ⏳ Day 7: Testing & Deployment

## 📝 License

Proprietary - All rights reserved

## 👤 Author

hamzakhadim401

## 🔗 Links

- [NIS2 Directive](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022L2555)
- [Italian Implementation](https://www.gazzettaufficiale.it/)
