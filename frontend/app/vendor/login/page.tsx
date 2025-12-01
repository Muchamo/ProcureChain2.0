'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';

export default function VendorLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.vendorLogin(email, password);

      if (response.success) {
        router.push('/vendor/portal');
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Vendor Portal Login
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Access your vendor dashboard and manage your business
          </p>
        </div>

        <Card>
          <div className="p-6">
            <form className="space-y-6" onSubmit={handleSubmit}>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vendor@company.com"
                required
              />

              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />

              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <Link
                    href="/vendor/register"
                    className="font-medium text-black hover:underline"
                  >
                    New vendor? Register here
                  </Link>
                </div>
                <div className="text-sm">
                  <Link
                    href="/login"
                    className="font-medium text-gray-600 hover:text-gray-900"
                  >
                    Regular user login
                  </Link>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login to Portal'}
              </Button>
            </form>
          </div>
        </Card>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Looking for public procurements?{' '}
            <Link href="/procurements" className="font-medium text-black hover:underline">
              Browse here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
