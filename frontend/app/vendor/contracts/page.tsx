'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function VendorContractsPage() {
  const router = useRouter();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    totalValue: 0,
  });

  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = async () => {
    try {
      const response = await api.getMyContracts();
      if (response.success && response.data) {
        const contractList = response.data.contracts || [];
        setContracts(contractList);

        // Calculate stats
        const total = contractList.length;
        const active = contractList.filter((c: any) => c.status === 'active').length;
        const completed = contractList.filter((c: any) => c.status === 'completed').length;
        const totalValue = contractList.reduce((sum: number, c: any) => sum + (c.amount || 0), 0);

        setStats({ total, active, completed, totalValue });
      }
    } catch (err) {
      console.error('Failed to load contracts:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Button variant="outline" onClick={() => router.push('/vendor/portal')}>← Back to Portal</Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Contract History</h1>
          <p className="mt-2 text-sm text-gray-600">View and manage your awarded contracts</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="p-6">
              <div className="text-sm text-gray-600">Total Contracts</div>
              <div className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</div>
            </div>
          </Card>
          <Card>
            <div className="p-6">
              <div className="text-sm text-gray-600">Active Contracts</div>
              <div className="text-3xl font-bold text-green-600 mt-2">{stats.active}</div>
            </div>
          </Card>
          <Card>
            <div className="p-6">
              <div className="text-sm text-gray-600">Completed</div>
              <div className="text-3xl font-bold text-blue-600 mt-2">{stats.completed}</div>
            </div>
          </Card>
          <Card>
            <div className="p-6">
              <div className="text-sm text-gray-600">Total Value</div>
              <div className="text-3xl font-bold text-gray-900 mt-2">{formatCurrency(stats.totalValue)}</div>
            </div>
          </Card>
        </div>

        {/* Contracts List */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">All Contracts</h2>

            {contracts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg mb-4">No contracts yet</p>
                <p className="text-gray-400 text-sm mb-6">Submit bids to procurements to get your first contract</p>
                <Button variant="primary" onClick={() => router.push('/procurements')}>Browse Procurements</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {contracts.map((contract: any, index: number) => (
                  <div key={index} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Contract #{index + 1}</h3>
                        <p className="text-sm text-gray-600 mt-1">Procurement ID: {contract.procurement_id}</p>
                      </div>
                      <Badge variant={
                        contract.status === 'completed' ? 'success' :
                        contract.status === 'active' ? 'info' :
                        contract.status === 'terminated' ? 'danger' :
                        'default'
                      }>
                        {contract.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <div className="text-sm text-gray-600">Contract Amount</div>
                        <div className="font-semibold text-gray-900">{formatCurrency(contract.amount)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Date Awarded</div>
                        <div className="font-medium text-gray-900">{formatDate(contract.date_awarded)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Completion Date</div>
                        <div className="font-medium text-gray-900">
                          {contract.completion_date ? formatDate(contract.completion_date) : 'In Progress'}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Rating</div>
                        <div className="font-medium text-gray-900">
                          {contract.rating ? `${contract.rating}/5` : 'Not Rated'}
                        </div>
                      </div>
                    </div>

                    {contract.notes && (
                      <div className="border-t pt-4 mt-4">
                        <div className="text-sm text-gray-600 mb-1">Notes:</div>
                        <p className="text-gray-900">{contract.notes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
