import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { query } from './config/database.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Test database connection
    await query('SELECT NOW()');
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected'
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: error.message
    });
  }
});

// API routes
import supplierRoutes from './routes/supplierRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';

app.use('/api/auth', authRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/assessments', assessmentRoutes);

app.get('/api', (req, res) => {
  res.json({
    message: 'NIS2 Compliance Platform API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: '/api',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        refresh: 'POST /api/auth/refresh'
      },
      suppliers: {
        list: 'GET /api/suppliers',
        get: 'GET /api/suppliers/:supplierId',
        add: 'POST /api/suppliers',
        bulkAdd: 'POST /api/suppliers/bulk',
        updateStatus: 'PATCH /api/suppliers/:supplierId/status',
        delete: 'DELETE /api/suppliers/:supplierId',
        dashboardStats: 'GET /api/suppliers/dashboard/stats'
      },
      assessments: {
        questions: 'GET /api/assessments/questions',
        pending: 'GET /api/assessments/pending',
        get: 'GET /api/assessments/:hubSupplierId',
        submitResponse: 'POST /api/assessments/response',
        submit: 'POST /api/assessments/:assessmentId/submit',
        progress: 'GET /api/assessments/:assessmentId/progress'
      }
    }
  });
});

// Error handler (must be before 404 handler)
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler (must be last)
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API URL: http://localhost:${PORT}`);
});

export default app;

