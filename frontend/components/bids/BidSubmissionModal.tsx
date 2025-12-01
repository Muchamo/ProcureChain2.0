'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatCurrency } from '@/lib/utils';

interface BidSubmissionModalProps {
  procurement: any;
  onClose: () => void;
  onSuccess: () => void;
}

export function BidSubmissionModal({ procurement, onClose, onSuccess }: BidSubmissionModalProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    bid_amount: '',
    currency: procurement.currency || 'KES',
    delivery_timeline: '',
    bid_validity_days: '90',
    remarks: '',
  });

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

      const response = await api.submitBid(procurement._id, bidData);

      if (response.success) {
        onSuccess();
        onClose();
      } else {
        setError(response.message || 'Failed to submit bid');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit bid. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Quick Bid Submission</h2>
              <p className="text-gray-600 mt-1">{procurement.title}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Estimated Value:</span>
                <span className="ml-2 font-medium">{formatCurrency(procurement.estimated_value)}</span>
              </div>
              <div>
                <span className="text-gray-600">Deadline:</span>
                <span className="ml-2 font-medium">{new Date(procurement.deadline).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <option value="KES">KES</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Delivery Timeline"
                name="delivery_timeline"
                type="text"
                value={formData.delivery_timeline}
                onChange={handleChange}
                placeholder="e.g., 60 days"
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
              <textarea
                name="remarks"
                value={formData.remarks}
                onChange={handleChange}
                placeholder="Additional information..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" variant="primary" disabled={submitting} className="flex-1">
                {submitting ? 'Submitting...' : 'Submit Bid'}
              </Button>
              <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
