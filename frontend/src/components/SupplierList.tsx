import { useState } from 'react';
import { supplierService, Supplier } from '../services/supplierService';

interface SupplierListProps {
  suppliers: Supplier[];
  onRefresh: () => void;
}

export default function SupplierList({ suppliers, onRefresh }: SupplierListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'non_compliant':
        return 'bg-red-100 text-red-800';
      case 'suspended':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return 'text-green-600';
      case 'medium':
        return 'text-yellow-600';
      case 'high':
        return 'text-orange-600';
      case 'critical':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const handleDelete = async (supplierId: string) => {
    if (!confirm('Are you sure you want to remove this supplier?')) {
      return;
    }

    setDeletingId(supplierId);
    try {
      await supplierService.deleteSupplier(supplierId);
      onRefresh();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete supplier');
    } finally {
      setDeletingId(null);
    }
  };

  if (suppliers.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No suppliers yet. Add your first supplier to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Supplier
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Risk Level
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Risk Score
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Last Assessment
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {suppliers.map((supplier) => (
            <tr key={supplier.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{supplier.supplier_name}</div>
                {supplier.email_domain && (
                  <div className="text-sm text-gray-500">{supplier.email_domain}</div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(supplier.status)}`}>
                  {supplier.status}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`text-sm font-medium ${getRiskColor(supplier.risk_level)}`}>
                  {supplier.risk_level}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {supplier.risk_score}/100
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {supplier.last_assessment_date
                  ? new Date(supplier.last_assessment_date).toLocaleDateString()
                  : 'Never'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  onClick={() => handleDelete(supplier.supplier_id)}
                  disabled={deletingId === supplier.supplier_id}
                  className="text-red-600 hover:text-red-900 disabled:opacity-50"
                >
                  {deletingId === supplier.supplier_id ? 'Deleting...' : 'Remove'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

