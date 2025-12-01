'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency } from '@/lib/utils';

export default function SubmitBidPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [procurement, setProcurement] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    bid_amount: '',
    currency: 'KES',
    delivery_timeline: '',
    bid_validity_days: '90',
    remarks: '',
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'vendor') {
      router.push('/vendor/login');
      return;
    }
    loadProcurement();
  }, [params.id]);

  const loadProcurement = async () => {
    try {
      const response = await api.getProcurementById(params.id as string, true);
      if (response.success && response.data) {
        const procurementData = response.data;
        setProcurement(procurementData);
        setFormData(prev => ({
          ...prev,
          currency: procurementData.currency || 'KES'
        }));
      }
    } catch (err) {
      console.error('Failed to load procurement:', err);
      setError('Failed to load procurement details');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.bid_amount || parseFloat(formData.bid_amount) <= 0) {
      setError('Please enter a valid bid amount');
      return;
    }

    if (!formData.delivery_timeline) {
      setError('Please specify delivery timeline');
      return;
    }

    setSubmitting(true);

    try {
      const bidData = {
        bid_amount: parseFloat(formData.bid_amount),
        currency: formData.currency,
        delivery_timeline: formData.delivery_timeline,
        bid_validity_days: parseInt(formData.bid_validity_days) || 90,
        remarks: formData.remarks,
      };

      const response = await api.submitBid(params.id as string, bidData);

      if (response.success) {
        alert('Bid submitted successfully!');
        router.push('/vendor/bids');
      } else {
        setError(response.message || 'Failed to submit bid');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit bid. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!procurement) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <div className="p-6 text-center">
            <p className="text-gray-600 mb-4">Procurement not found</p>
            <Link href="/procurements">
              <Button>Back to Procurements</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (procurement.status !== 'published') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <div className="p-6 text-center">
            <p className="text-gray-600 mb-4">This procurement is not accepting bids</p>
            <Link href="/procurements">
              <Button>Back to Procurements</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link href={`/procurements/${params.id}`}>
            <Button variant="outline">← Back to Procurement</Button>
          </Link>
        </div>

        <Card>
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Submit Bid</h1>
            <p className="text-gray-600 mb-6">{procurement.title}</p>

            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Tender Number:</span>
                  <span className="ml-2 font-medium">{procurement.tender_number}</span>
                </div>
                <div>
                  <span className="text-gray-600">Estimated Value:</span>
                  <span className="ml-2 font-medium">{formatCurrency(procurement.estimated_value)}</span>
                </div>
                <div>
                  <span className="text-gray-600">Deadline:</span>
                  <span className="ml-2 font-medium">{new Date(procurement.deadline).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-gray-600">Category:</span>
                  <span className="ml-2 font-medium">{procurement.category}</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Bid Amount"
                  name="bid_amount"
                  type="number"
                  value={formData.bid_amount}
                  onChange={handleChange}
                  placeholder="Enter your bid amount"
                  required
                  min="1"
                  step="0.01"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                    required
                  >
                    <option value="KES">KES - Kenyan Shilling</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Delivery Timeline"
                  name="delivery_timeline"
                  type="text"
                  value={formData.delivery_timeline}
                  onChange={handleChange}
                  placeholder="e.g., 60 days, 3 months"
                  required
                />

                <Input
                  label="Bid Validity (days)"
                  name="bid_validity_days"
                  type="number"
                  value={formData.bid_validity_days}
                  onChange={handleChange}
                  placeholder="90"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Remarks / Additional Information</label>
                <textarea
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Provide any additional information about your bid..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  rows={5}
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                <h3 className="font-semibold text-yellow-900 mb-2">Important Notes:</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-yellow-800">
                  <li>Ensure all information is accurate before submitting</li>
                  <li>Your bid will be evaluated based on technical and financial criteria</li>
                  <li>Make sure your bid is within the validity period</li>
                  <li>You can view your bid status in the Vendor Portal</li>
                </ul>
              </div>

              <div className="flex gap-4">
                <Button type="submit" variant="primary" disabled={submitting} className="flex-1">
                  {submitting ? 'Submitting...' : 'Submit Bid'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(`/procurements/${params.id}`)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
