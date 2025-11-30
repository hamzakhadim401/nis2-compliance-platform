import express from 'express';
import {
  getQuestions,
  getPendingAssessments,
  getAssessment,
  submitResponse,
  submitAssessment,
  getAssessmentProgress
} from '../controllers/assessmentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../utils/validation.js';
import { assessmentResponseSchema } from '../utils/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Public question list (for suppliers)
router.get('/questions', getQuestions);

// Supplier assessment routes (supplier_user only)
router.get('/pending', authorize('supplier_user', 'admin'), getPendingAssessments);
router.get('/:hubSupplierId', authorize('supplier_user', 'admin'), getAssessment);
router.post('/response', authorize('supplier_user', 'admin'), validate(assessmentResponseSchema), submitResponse);
router.post('/:assessmentId/submit', authorize('supplier_user', 'admin'), submitAssessment);
router.get('/:assessmentId/progress', authorize('supplier_user', 'admin'), getAssessmentProgress);

export default router;

