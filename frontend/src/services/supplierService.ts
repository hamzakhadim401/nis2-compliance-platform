import api from './api';

export interface Supplier {
  id: string;
  supplier_id: string;
  supplier_name: string;
  email_domain?: string;
  status: 'pending' | 'invited' | 'active' | 'non_compliant' | 'suspended';
  risk_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical' | 'unknown';
  last_assessment_date?: string;
  next_assessment_due?: string;
  country?: string;
  language?: string;
  created_at: string;
}

export interface DashboardStats {
  total_suppliers: number;
  active_suppliers: number;
  pending_suppliers: number;
  non_compliant_suppliers: number;
  high_risk_suppliers: number;
  avg_risk_score: string | null;
  recentSuppliers: Array<{
    name: string;
    status: string;
    risk_level: string;
    created_at: string;
  }>;
}

export interface AddSupplierData {
  name: string;
  email: string;
  country?: string;
  language?: string;
  contractStartDate?: string;
  contractEndDate?: string;
}

export interface BulkSupplierData {
  name: string;
  email: string;
  country?: string;
  language?: string;
}

export const supplierService = {
  getSuppliers: async (): Promise<{ suppliers: Supplier[]; count: number }> => {
    const response = await api.get('/suppliers');
    return response.data;
  },

  getSupplier: async (supplierId: string): Promise<{ supplier: Supplier }> => {
    const response = await api.get(`/suppliers/${supplierId}`);
    return response.data;
  },

  addSupplier: async (data: AddSupplierData) => {
    const response = await api.post('/suppliers', data);
    return response.data;
  },

  bulkAddSuppliers: async (suppliers: BulkSupplierData[]) => {
    const response = await api.post('/suppliers/bulk', { suppliers });
    return response.data;
  },

  updateSupplierStatus: async (supplierId: string, status: string, notes?: string) => {
    const response = await api.patch(`/suppliers/${supplierId}/status`, { status, notes });
    return response.data;
  },

  deleteSupplier: async (supplierId: string) => {
    const response = await api.delete(`/suppliers/${supplierId}`);
    return response.data;
  },

  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/suppliers/dashboard/stats');
    return response.data;
  },
};

