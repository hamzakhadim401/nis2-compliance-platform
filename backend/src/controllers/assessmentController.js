import { query, getClient } from '../config/database.js';

/**
 * Get questions for assessment
 */
export const getQuestions = async (req, res) => {
  try {
    const { language = 'en' } = req.query;

    const result = await query(
      `SELECT 
        id,
        code,
        category,
        question_text,
        question_type,
        is_critical,
        risk_weight,
        nis2_requirement_reference,
        display_order
      FROM questions
      WHERE is_active = true
      ORDER BY display_order ASC, category ASC`
    );

    // Extract question text in requested language
    const questions = result.rows.map(q => ({
      ...q,
      questionText: q.question_text[language] || q.question_text['en'] || Object.values(q.question_text)[0]
    }));

    res.json({
      questions,
      count: questions.length
    });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch questions'
    });
  }
};

/**
 * Get pending assessments for supplier
 */
export const getPendingAssessments = async (req, res) => {
  try {
    const supplierId = req.user.organizationId;

    // Get hub-supplier relationships
    const hsResult = await query(
      `SELECT 
        hs.id as hub_supplier_id,
        o.name as hub_name,
        hs.status as relationship_status
      FROM hub_suppliers hs
      JOIN organizations o ON hs.hub_id = o.id
      WHERE hs.supplier_id = $1 
        AND hs.status IN ('pending', 'invited', 'active')`,
      [supplierId]
    );

    const assessments = [];

    for (const hs of hsResult.rows) {
      // Get or create assessment
      let assessment = await query(
        `SELECT * FROM assessments 
         WHERE hub_supplier_id = $1 
         ORDER BY created_at DESC 
         LIMIT 1`,
        [hs.hub_supplier_id]
      );

      let assessmentData = null;
      if (assessment.rows.length > 0) {
        assessmentData = assessment.rows[0];
      } else {
        // Create new assessment
        const newAssessment = await query(
          `INSERT INTO assessments (hub_supplier_id, status, started_at)
           VALUES ($1, $2, CURRENT_TIMESTAMP)
           RETURNING *`,
          [hs.hub_supplier_id, 'draft']
        );
        assessmentData = newAssessment.rows[0];
      }

      // Skip if already submitted or approved
      if (assessmentData.status === 'submitted' || assessmentData.status === 'approved') {
        continue;
      }

      // Get question counts
      const questionCounts = await query(
        `SELECT 
          COUNT(DISTINCT q.id) as total_questions,
          COUNT(DISTINCT ar.id) as answered_questions
        FROM questions q
        LEFT JOIN assessment_responses ar ON ar.assessment_id = $1 AND ar.question_id = q.id
        WHERE q.is_active = true`,
        [assessmentData.id]
      );

      assessments.push({
        id: assessmentData.id,
        hub_supplier_id: hs.hub_supplier_id,
        hub_name: hs.hub_name,
        status: assessmentData.status,
        total_questions: parseInt(questionCounts.rows[0].total_questions) || 0,
        answered_questions: parseInt(questionCounts.rows[0].answered_questions) || 0,
        started_at: assessmentData.started_at,
        risk_score: assessmentData.risk_score,
        risk_level: assessmentData.risk_level
      });
    }

    res.json({
      assessments,
      count: assessments.length
    });
  } catch (error) {
    console.error('Get pending assessments error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch assessments'
    });
  }
};

/**
 * Get or create assessment for supplier
 */
export const getAssessment = async (req, res) => {
  try {
    const supplierId = req.user.organizationId;
    const { hubSupplierId } = req.params;

    // Verify hub-supplier relationship
    const hsCheck = await query(
      'SELECT id FROM hub_suppliers WHERE id = $1 AND supplier_id = $2',
      [hubSupplierId, supplierId]
    );

    if (hsCheck.rows.length === 0) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have access to this assessment'
      });
    }

    // Get or create assessment
    let assessment = await query(
      `SELECT 
        a.*,
        COUNT(ar.id) as answered_count
      FROM assessments a
      LEFT JOIN assessment_responses ar ON a.id = ar.assessment_id
      WHERE a.hub_supplier_id = $1
      ORDER BY a.created_at DESC
      LIMIT 1`,
      [hubSupplierId]
    );

    if (assessment.rows.length === 0) {
      // Create new assessment
      const newAssessment = await query(
        `INSERT INTO assessments (hub_supplier_id, status, started_at)
         VALUES ($1, $2, CURRENT_TIMESTAMP)
         RETURNING *`,
        [hubSupplierId, 'in_progress']
      );
      assessment = { rows: [newAssessment.rows[0]] };
    }

    // Get responses
    const responses = await query(
      `SELECT 
        ar.question_id,
        ar.answer,
        ar.evidence_files,
        q.code,
        q.question_text,
        q.question_type,
        q.is_critical
      FROM assessment_responses ar
      JOIN questions q ON ar.question_id = q.id
      WHERE ar.assessment_id = $1`,
      [assessment.rows[0].id]
    );

    res.json({
      assessment: {
        ...assessment.rows[0],
        answeredCount: parseInt(assessment.rows[0].answered_count) || 0,
        responses: responses.rows
      }
    });
  } catch (error) {
    console.error('Get assessment error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch assessment'
    });
  }
};

/**
 * Submit assessment response
 */
export const submitResponse = async (req, res) => {
  try {
    const supplierId = req.user.organizationId;
    const { assessmentId, questionId, answer, evidenceFiles } = req.validated;

    // Verify assessment belongs to supplier
    const assessmentCheck = await query(
      `SELECT a.id, a.status, hs.supplier_id
       FROM assessments a
       JOIN hub_suppliers hs ON a.hub_supplier_id = hs.id
       WHERE a.id = $1 AND hs.supplier_id = $2`,
      [assessmentId, supplierId]
    );

    if (assessmentCheck.rows.length === 0) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have access to this assessment'
      });
    }

    if (assessmentCheck.rows[0].status === 'submitted' || assessmentCheck.rows[0].status === 'approved') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Assessment has already been submitted'
      });
    }

    // Upsert response
    await query(
      `INSERT INTO assessment_responses (assessment_id, question_id, answer, evidence_files)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (assessment_id, question_id)
       DO UPDATE SET answer = $3, evidence_files = $4, updated_at = CURRENT_TIMESTAMP`,
      [assessmentId, questionId, JSON.stringify(answer), evidenceFiles || []]
    );

    res.json({
      message: 'Response saved successfully'
    });
  } catch (error) {
    console.error('Submit response error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to save response'
    });
  }
};

/**
 * Submit complete assessment
 */
export const submitAssessment = async (req, res) => {
  try {
    const supplierId = req.user.organizationId;
    const { assessmentId } = req.params;

    // Verify assessment belongs to supplier
    const assessmentCheck = await query(
      `SELECT a.id, a.status, hs.supplier_id
       FROM assessments a
       JOIN hub_suppliers hs ON a.hub_supplier_id = hs.id
       WHERE a.id = $1 AND hs.supplier_id = $2`,
      [assessmentId, supplierId]
    );

    if (assessmentCheck.rows.length === 0) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have access to this assessment'
      });
    }

    // Calculate risk score
    const responses = await query(
      `SELECT 
        ar.answer,
        q.is_critical,
        q.risk_weight
      FROM assessment_responses ar
      JOIN questions q ON ar.question_id = q.id
      WHERE ar.assessment_id = $1`,
      [assessmentId]
    );

    let riskScore = 0;
    let totalWeight = 0;

    responses.rows.forEach(response => {
      const answer = typeof response.answer === 'string' ? JSON.parse(response.answer) : response.answer;
      const weight = response.risk_weight || 1;
      totalWeight += weight;

      // If critical question answered "no" or false, add to risk
      if (response.is_critical) {
        if (answer === false || answer === 'no' || answer === 'No') {
          riskScore += weight * 10; // Critical questions weighted more
        }
      } else {
        if (answer === false || answer === 'no' || answer === 'No') {
          riskScore += weight * 5;
        }
      }
    });

    // Normalize to 0-100 scale
    const normalizedScore = totalWeight > 0 ? Math.min(100, Math.round((riskScore / (totalWeight * 10)) * 100)) : 0;
    
    // Determine risk level
    let riskLevel = 'low';
    if (normalizedScore >= 70) riskLevel = 'critical';
    else if (normalizedScore >= 50) riskLevel = 'high';
    else if (normalizedScore >= 30) riskLevel = 'medium';

    // Update assessment
    await query(
      `UPDATE assessments 
       SET status = $1, 
           submitted_at = CURRENT_TIMESTAMP,
           risk_score = $2,
           risk_level = $3
       WHERE id = $4`,
      ['submitted', normalizedScore, riskLevel, assessmentId]
    );

    // Update hub_suppliers risk
    await query(
      `UPDATE hub_suppliers 
       SET risk_score = $1, 
           risk_level = $2,
           last_assessment_date = CURRENT_TIMESTAMP
       WHERE id = (SELECT hub_supplier_id FROM assessments WHERE id = $3)`,
      [normalizedScore, riskLevel, assessmentId]
    );

    res.json({
      message: 'Assessment submitted successfully',
      riskScore: normalizedScore,
      riskLevel
    });
  } catch (error) {
    console.error('Submit assessment error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to submit assessment'
    });
  }
};

/**
 * Get assessment progress
 */
export const getAssessmentProgress = async (req, res) => {
  try {
    const supplierId = req.user.organizationId;
    const { assessmentId } = req.params;

    const result = await query(
      `SELECT 
        a.id,
        a.status,
        a.risk_score,
        a.risk_level,
        COUNT(DISTINCT q.id) as total_questions,
        COUNT(DISTINCT ar.id) as answered_questions
      FROM assessments a
      JOIN hub_suppliers hs ON a.hub_supplier_id = hs.id
      CROSS JOIN questions q
      LEFT JOIN assessment_responses ar ON ar.assessment_id = a.id AND ar.question_id = q.id
      WHERE a.id = $1 AND hs.supplier_id = $2 AND q.is_active = true
      GROUP BY a.id, a.status, a.risk_score, a.risk_level`,
      [assessmentId, supplierId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Assessment not found'
      });
    }

    const progress = result.rows[0];
    const percentage = progress.total_questions > 0 
      ? Math.round((progress.answered_questions / progress.total_questions) * 100)
      : 0;

    res.json({
      ...progress,
      progressPercentage: percentage
    });
  } catch (error) {
    console.error('Get assessment progress error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch assessment progress'
    });
  }
};
