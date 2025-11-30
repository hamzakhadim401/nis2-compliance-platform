import { z } from 'zod';

/**
 * User registration validation schema
 */
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  organizationName: z.string().min(1, 'Organization name is required'),
  organizationType: z.enum(['hub', 'supplier'], {
    errorMap: () => ({ message: 'Organization type must be hub or supplier' })
  }),
  country: z.string().length(2, 'Country code must be 2 characters').optional().default('IT'),
  language: z.string().length(2, 'Language code must be 2 characters').optional().default('it')
});

/**
 * User login validation schema
 */
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

/**
 * Organization creation validation schema
 */
export const organizationSchema = z.object({
  name: z.string().min(1, 'Organization name is required'),
  emailDomain: z.string().email().optional(),
  organizationType: z.enum(['hub', 'supplier']),
  country: z.string().length(2).optional().default('IT'),
  language: z.string().length(2).optional().default('it')
});

/**
 * Supplier invitation validation schema
 */
export const inviteSupplierSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(1, 'Supplier name is required'),
  country: z.string().length(2).optional().default('IT'),
  language: z.string().length(2).optional().default('it'),
  contractStartDate: z.string().datetime().optional(),
  contractEndDate: z.string().datetime().optional()
});

/**
 * Assessment response validation schema
 */
export const assessmentResponseSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
  questionId: z.string().uuid('Invalid question ID'),
  answer: z.any(), // Flexible for different question types
  evidenceFiles: z.array(z.string().url()).optional()
});

/**
 * Validate request data against schema
 */
export const validate = (schema) => {
  return (req, res, next) => {
    try {
      const validated = schema.parse(req.body);
      req.validated = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Invalid request data',
          details: error.errors
        });
      }
      next(error);
    }
  };
};

