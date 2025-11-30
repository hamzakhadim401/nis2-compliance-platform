import express from 'express';
import {
  getSuppliers,
  getSupplier,
  addSupplier,
  bulkAddSuppliers,
  updateSupplierStatus,
  deleteSupplier,
  getDashboardStats
} from '../controllers/supplierController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../utils/validation.js';
import { inviteSupplierSchema } from '../utils/validation.js';
import { z } from 'zod';

const router = express.Router();

// All routes require authentication and hub_user role
router.use(authenticate);
router.use(authorize('hub_user', 'admin'));

// Dashboard stats
router.get('/dashboard/stats', getDashboardStats);

// Supplier routes
router.get('/', getSuppliers);
router.get('/:supplierId', getSupplier);
router.post('/', validate(inviteSupplierSchema), addSupplier);

// Bulk add schema
const bulkAddSchema = z.object({
  suppliers: z.array(z.object({
    name: z.string().min(1),
    email: z.string().email(),
    country: z.string().length(2).optional(),
    language: z.string().length(2).optional()
  })).min(1)
});

router.post('/bulk', validate(bulkAddSchema), bulkAddSuppliers);

// Update supplier status schema
const updateStatusSchema = z.object({
  status: z.enum(['pending', 'invited', 'active', 'non_compliant', 'suspended']),
  notes: z.string().optional()
});

router.patch('/:supplierId/status', validate(updateStatusSchema), updateSupplierStatus);
router.delete('/:supplierId', deleteSupplier);

export default router;

