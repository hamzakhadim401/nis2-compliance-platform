import { query, getClient } from '../config/database.js';
import crypto from 'crypto';

/**
 * Get all suppliers for a hub
 */
export const getSuppliers = async (req, res) => {
  try {
    const hubId = req.user.organizationId;

    const result = await query(
      `SELECT 
        hs.id,
        hs.status,
        hs.risk_score,
        hs.risk_level,
        hs.last_assessment_date,
        hs.next_assessment_due,
        hs.created_at,
        o.id as supplier_id,
        o.name as supplier_name,
        o.email_domain,
        o.country,
        o.language
      FROM hub_suppliers hs
      JOIN organizations o ON hs.supplier_id = o.id
      WHERE hs.hub_id = $1
      ORDER BY hs.created_at DESC`,
      [hubId]
    );

    res.json({
      suppliers: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Get suppliers error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch suppliers'
    });
  }
};

/**
 * Get single supplier details
 */
export const getSupplier = async (req, res) => {
  try {
    const hubId = req.user.organizationId;
    const { supplierId } = req.params;

    const result = await query(
      `SELECT 
        hs.*,
        o.id as supplier_id,
        o.name as supplier_name,
        o.email_domain,
        o.country,
        o.language,
        o.created_at as supplier_created_at
      FROM hub_suppliers hs
      JOIN organizations o ON hs.supplier_id = o.id
      WHERE hs.hub_id = $1 AND hs.supplier_id = $2`,
      [hubId, supplierId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Supplier not found'
      });
    }

    res.json({
      supplier: result.rows[0]
    });
  } catch (error) {
    console.error('Get supplier error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch supplier'
    });
  }
};

/**
 * Add supplier manually
 */
export const addSupplier = async (req, res) => {
  try {
    const hubId = req.user.organizationId;
    const { name, email, country, language, contractStartDate, contractEndDate } = req.validated;

    const client = await getClient();
    
    try {
      await client.query('BEGIN');

      // Check if supplier organization exists by email domain
      const emailDomain = email.split('@')[1];
      let supplierOrg = await client.query(
        'SELECT id FROM organizations WHERE email_domain = $1 AND organization_type = $2',
        [emailDomain, 'supplier']
      );

      let supplierId;

      if (supplierOrg.rows.length === 0) {
        // Create new supplier organization
        const orgResult = await client.query(
          `INSERT INTO organizations (name, email_domain, organization_type, country, language)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id`,
          [name, emailDomain, 'supplier', country || 'IT', language || 'it']
        );
        supplierId = orgResult.rows[0].id;
      } else {
        supplierId = supplierOrg.rows[0].id;
      }

      // Check if relationship already exists
      const existing = await client.query(
        'SELECT id FROM hub_suppliers WHERE hub_id = $1 AND supplier_id = $2',
        [hubId, supplierId]
      );

      if (existing.rows.length > 0) {
        await client.query('ROLLBACK');
        return res.status(409).json({
          error: 'Conflict',
          message: 'Supplier already exists'
        });
      }

      // Create hub-supplier relationship
      const hsResult = await client.query(
        `INSERT INTO hub_suppliers (hub_id, supplier_id, status, contract_start_date, contract_end_date)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, status, created_at`,
        [
          hubId,
          supplierId,
          'pending',
          contractStartDate || null,
          contractEndDate || null
        ]
      );

      // Create invitation
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

      await client.query(
        `INSERT INTO email_invitations (hub_id, supplier_email, token, expires_at, status)
         VALUES ($1, $2, $3, $4, $5)`,
        [hubId, email, token, expiresAt, 'pending']
      );

      await client.query('COMMIT');

      // TODO: Send invitation email (Day 6)

      res.status(201).json({
        message: 'Supplier added and invitation sent',
        supplier: {
          id: hsResult.rows[0].id,
          supplierId,
          name,
          email,
          status: hsResult.rows[0].status,
          invitationToken: token // For testing, remove in production
        }
      });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Add supplier error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'Failed to add supplier'
    });
  }
};

/**
 * Bulk add suppliers from CSV
 */
export const bulkAddSuppliers = async (req, res) => {
  try {
    const hubId = req.user.organizationId;
    const { suppliers } = req.validated; // Array of {name, email, country?, language?}

    if (!Array.isArray(suppliers) || suppliers.length === 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Suppliers array is required'
      });
    }

    const client = await getClient();
    const results = [];
    const errors = [];

    try {
      await client.query('BEGIN');

      for (const supplier of suppliers) {
        try {
          const { name, email, country, language } = supplier;
          const emailDomain = email.split('@')[1];

          // Check/create supplier organization
          let supplierOrg = await client.query(
            'SELECT id FROM organizations WHERE email_domain = $1 AND organization_type = $2',
            [emailDomain, 'supplier']
          );

          let supplierId;
          if (supplierOrg.rows.length === 0) {
            const orgResult = await client.query(
              `INSERT INTO organizations (name, email_domain, organization_type, country, language)
               VALUES ($1, $2, $3, $4, $5)
               RETURNING id`,
              [name, emailDomain, 'supplier', country || 'IT', language || 'it']
            );
            supplierId = orgResult.rows[0].id;
          } else {
            supplierId = supplierOrg.rows[0].id;
          }

          // Check if relationship exists
          const existing = await client.query(
            'SELECT id FROM hub_suppliers WHERE hub_id = $1 AND supplier_id = $2',
            [hubId, supplierId]
          );

          if (existing.rows.length === 0) {
            // Create relationship
            await client.query(
              `INSERT INTO hub_suppliers (hub_id, supplier_id, status)
               VALUES ($1, $2, $3)`,
              [hubId, supplierId, 'pending']
            );

            // Create invitation
            const token = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);

            await client.query(
              `INSERT INTO email_invitations (hub_id, supplier_email, token, expires_at, status)
               VALUES ($1, $2, $3, $4, $5)`,
              [hubId, email, token, expiresAt, 'pending']
            );

            results.push({ name, email, status: 'added' });
          } else {
            results.push({ name, email, status: 'skipped', reason: 'Already exists' });
          }
        } catch (error) {
          errors.push({ name: supplier.name, email: supplier.email, error: error.message });
        }
      }

      await client.query('COMMIT');

      res.status(201).json({
        message: 'Bulk import completed',
        added: results.filter(r => r.status === 'added').length,
        skipped: results.filter(r => r.status === 'skipped').length,
        errors: errors.length,
        results,
        errors: errors.length > 0 ? errors : undefined
      });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Bulk add suppliers error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'Failed to bulk add suppliers'
    });
  }
};

/**
 * Update supplier status
 */
export const updateSupplierStatus = async (req, res) => {
  try {
    const hubId = req.user.organizationId;
    const { supplierId } = req.params;
    const { status, notes } = req.validated;

    const result = await query(
      `UPDATE hub_suppliers 
       SET status = $1, notes = $2, updated_at = CURRENT_TIMESTAMP
       WHERE hub_id = $3 AND supplier_id = $4
       RETURNING id, status, notes`,
      [status, notes || null, hubId, supplierId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Supplier not found'
      });
    }

    res.json({
      message: 'Supplier status updated',
      supplier: result.rows[0]
    });
  } catch (error) {
    console.error('Update supplier status error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update supplier status'
    });
  }
};

/**
 * Delete supplier relationship
 */
export const deleteSupplier = async (req, res) => {
  try {
    const hubId = req.user.organizationId;
    const { supplierId } = req.params;

    const result = await query(
      'DELETE FROM hub_suppliers WHERE hub_id = $1 AND supplier_id = $2 RETURNING id',
      [hubId, supplierId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Supplier not found'
      });
    }

    res.json({
      message: 'Supplier removed successfully'
    });
  } catch (error) {
    console.error('Delete supplier error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to delete supplier'
    });
  }
};

/**
 * Get hub dashboard statistics
 */
export const getDashboardStats = async (req, res) => {
  try {
    const hubId = req.user.organizationId;

    const stats = await query(
      `SELECT 
        COUNT(*) as total_suppliers,
        COUNT(*) FILTER (WHERE status = 'active') as active_suppliers,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_suppliers,
        COUNT(*) FILTER (WHERE status = 'non_compliant') as non_compliant_suppliers,
        COUNT(*) FILTER (WHERE risk_level = 'high' OR risk_level = 'critical') as high_risk_suppliers,
        AVG(risk_score) as avg_risk_score
      FROM hub_suppliers
      WHERE hub_id = $1`,
      [hubId]
    );

    const recentSuppliers = await query(
      `SELECT 
        o.name,
        hs.status,
        hs.risk_level,
        hs.created_at
      FROM hub_suppliers hs
      JOIN organizations o ON hs.supplier_id = o.id
      WHERE hs.hub_id = $1
      ORDER BY hs.created_at DESC
      LIMIT 5`,
      [hubId]
    );

    res.json({
      stats: {
        ...stats.rows[0],
        avg_risk_score: stats.rows[0].avg_risk_score ? parseFloat(stats.rows[0].avg_risk_score).toFixed(1) : null
      },
      recentSuppliers: recentSuppliers.rows
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch dashboard statistics'
    });
  }
};

