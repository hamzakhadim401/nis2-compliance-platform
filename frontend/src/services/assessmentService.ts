import api from './api';

export interface Question {
  id: string;
  code: string;
  category: string;
  questionText: string;
  question_type: 'yes_no' | 'multiple_choice' | 'text' | 'file_upload' | 'number';
  is_critical: boolean;
  risk_weight: number;
  nis2_requirement_reference?: string;
  display_order: number;
}

export interface AssessmentResponse {
  question_id: string;
  answer: any;
  evidence_files?: string[];
}

export interface Assessment {
  id: string;
  hub_supplier_id: string;
  status: string;
  risk_score?: number;
  risk_level?: string;
  started_at?: string;
  submitted_at?: string;
  answeredCount: number;
  responses: AssessmentResponse[];
}

export interface PendingAssessment {
  id?: string;
  hub_supplier_id: string;
  hub_name: string;
  status: string;
  total_questions: number;
  answered_questions: number;
  started_at?: string;
}

export const assessmentService = {
  getQuestions: async (language: string = 'en'): Promise<{ questions: Question[]; count: number }> => {
    const response = await api.get('/assessments/questions', { params: { language } });
    return response.data;
  },

  getPendingAssessments: async (): Promise<{ assessments: PendingAssessment[]; count: number }> => {
    const response = await api.get('/assessments/pending');
    return response.data;
  },

  getAssessment: async (hubSupplierId: string): Promise<{ assessment: Assessment }> => {
    const response = await api.get(`/assessments/${hubSupplierId}`);
    return response.data;
  },

  submitResponse: async (assessmentId: string, questionId: string, answer: any, evidenceFiles?: string[]) => {
    const response = await api.post('/assessments/response', {
      assessmentId,
      questionId,
      answer,
      evidenceFiles
    });
    return response.data;
  },

  submitAssessment: async (assessmentId: string) => {
    const response = await api.post(`/assessments/${assessmentId}/submit`);
    return response.data;
  },

  getAssessmentProgress: async (assessmentId: string) => {
    const response = await api.get(`/assessments/${assessmentId}/progress`);
    return response.data;
  },
};

