import { verifyAccessToken, extractToken } from '../utils/auth.js';

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticate = async (req, res, next) => {
  try {
    const token = extractToken(req.headers.authorization);
    
    if (!token) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'No token provided'
      });
    }

    const decoded = verifyAccessToken(token);
    
    // Attach user info to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      organizationId: decoded.organizationId
    };
    
    next();
  } catch (error) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: error.message || 'Invalid token'
    });
  }
};

/**
 * Role-based authorization middleware
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

/**
 * Organization access check middleware
 * Ensures user can only access their organization's data
 */
export const checkOrganizationAccess = async (req, res, next) => {
  try {
    if (!req.user || !req.user.organizationId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Organization access required'
      });
    }

    // If organizationId is in params, verify it matches user's organization
    if (req.params.organizationId && req.params.organizationId !== req.user.organizationId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Cannot access other organization data'
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: error.message
    });
  }
};

