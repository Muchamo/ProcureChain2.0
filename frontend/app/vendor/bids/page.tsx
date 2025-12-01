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

export default function VendorBidsPage() {
  const router = useRouter();
  const [bids, setBids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBids();
  }, []);

  const loadBids = async () => {
    try {
      const response = await api.getMyBids();
      if (response.success && response.data) {
        setBids(response.data || []);
      }
    } catch (err) {
      console.error('Failed to load bids:', err);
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
          <h1 className="text-3xl font-bold text-gray-900">My Bids</h1>
          <p className="mt-2 text-sm text-gray-600">Track all your bid submissions</p>
        </div>

        <Card>
          <div className="p-6">
            {bids.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg mb-4">No bids submitted yet</p>
                <p className="text-gray-400 text-sm mb-6">Browse open procurements and submit your first bid</p>
                <Button variant="primary" onClick={() => router.push('/procurements')}>Browse Procurements</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {bids.map((bid: any) => (
                  <div key={bid._id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Bid #{bid._id.slice(-8)}</h3>
                        <p className="text-sm text-gray-600 mt-1">Submitted: {formatDate(bid.submitted_at)}</p>
                      </div>
                      <Badge variant={
                        bid.status === 'awarded' ? 'success' :
                        bid.status === 'submitted' ? 'info' :
                        bid.status === 'disqualified' ? 'danger' :
                        'default'
                      }>
                        {bid.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Bid Amount</div>
                        <div className="font-semibold text-gray-900">{formatCurrency(bid.bid_amount)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Delivery Timeline</div>
                        <div className="font-medium text-gray-900">{bid.delivery_timeline}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Technical Score</div>
                        <div className="font-medium text-gray-900">
                          {bid.technical_score ? `${bid.technical_score}/100` : 'Pending'}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Financial Score</div>
                        <div className="font-medium text-gray-900">
                          {bid.financial_score ? `${bid.financial_score}/100` : 'Pending'}
                        </div>
                      </div>
                    </div>

                    {bid.remarks && (
                      <div className="border-t pt-4 mt-4">
                        <div className="text-sm text-gray-600 mb-1">Remarks:</div>
                        <p className="text-gray-900">{bid.remarks}</p>
                      </div>
                    )}

                    {bid.disqualification_reason && (
                      <div className="border-t pt-4 mt-4">
                        <div className="text-sm text-red-600 mb-1">Disqualification Reason:</div>
                        <p className="text-gray-900">{bid.disqualification_reason}</p>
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
