'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function VendorPortalPage() {
  const router = useRouter();
  const [vendor, setVendor] = useState<any>(null);
  const [contracts, setContracts] = useState<any[]>([]);
  const [bids, setBids] = useState<any[]>([]);
  const [procurements, setProcurements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkAuth();
    loadData();
  }, []);

  const checkAuth = () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      router.push('/vendor/login');
      return;
    }

    const userData = JSON.parse(userStr);
    if (userData.role !== 'vendor') {
      router.push('/login');
      return;
    }

    setUser(userData);
  };

  const loadData = async () => {
    try {
      const [vendorRes, contractsRes, bidsRes, procurementsRes] = await Promise.all([
        api.getMyVendorProfile(),
        api.getMyContracts(),
        api.getMyBids(),
        api.getPublicProcurements(1, 5)
      ]);

      if (vendorRes.success && vendorRes.data) {
        setVendor(vendorRes.data);
      }

      if (contractsRes.success && contractsRes.data) {
        setContracts(contractsRes.data.contracts || []);
      }

      if (bidsRes.success && bidsRes.data) {
        setBids(bidsRes.data || []);
      }

      if (procurementsRes.success && procurementsRes.data) {
        setProcurements(procurementsRes.data.items || []);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    router.push('/vendor/login');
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
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{vendor?.name || 'Vendor Portal'}</h1>
              <p className="mt-1 text-sm text-gray-600">Welcome, {user?.full_name}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => router.push('/')}>Home</Button>
              <Button variant="outline" onClick={handleLogout}>Logout</Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="p-6">
              <div className="text-sm text-gray-600">Total Contracts</div>
              <div className="text-3xl font-bold text-gray-900 mt-2">{vendor?.performance_metrics?.total_contracts || 0}</div>
            </div>
          </Card>
          <Card>
            <div className="p-6">
              <div className="text-sm text-gray-600">Contract Value</div>
              <div className="text-3xl font-bold text-gray-900 mt-2">{formatCurrency(vendor?.performance_metrics?.total_value || 0)}</div>
            </div>
          </Card>
          <Card>
            <div className="p-6">
              <div className="text-sm text-gray-600">Completion Rate</div>
              <div className="text-3xl font-bold text-gray-900 mt-2">{vendor?.performance_metrics?.completion_rate || 0}%</div>
            </div>
          </Card>
          <Card>
            <div className="p-6">
              <div className="text-sm text-gray-600">Active Bids</div>
              <div className="text-3xl font-bold text-gray-900 mt-2">{bids.filter(b => b.status === 'submitted').length}</div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Actions */}
            <Card>
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button variant="primary" onClick={() => router.push('/vendor/profile')}>Manage Profile</Button>
                  <Button variant="outline" onClick={() => router.push('/procurements')}>Browse Procurements</Button>
                  <Button variant="outline" onClick={() => router.push('/vendor/bids')}>View My Bids</Button>
                  <Button variant="outline" onClick={() => router.push('/vendor/contracts')}>View Contracts</Button>
                </div>
              </div>
            </Card>

            {/* Recent Contracts */}
            <Card>
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Recent Contracts</h2>
                  <Link href="/vendor/contracts" className="text-sm text-black hover:underline">View all</Link>
                </div>
                {contracts.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No contracts yet</p>
                ) : (
                  <div className="space-y-4">
                    {contracts.slice(0, 3).map((contract: any, index: number) => (
                      <div key={index} className="flex justify-between items-center border-b pb-3">
                        <div>
                          <div className="font-medium text-gray-900">Contract #{index + 1}</div>
                          <div className="text-sm text-gray-600">{formatDate(contract.date_awarded)}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-gray-900">{formatCurrency(contract.amount)}</div>
                          <Badge variant={contract.status === 'completed' ? 'success' : contract.status === 'active' ? 'info' : 'default'}>{contract.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Profile Card */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Profile</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <div className="text-gray-600">Registration Number</div>
                    <div className="font-medium text-gray-900">{vendor?.registration_number}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Tax Status</div>
                    <Badge variant={vendor?.tax_compliance_status === 'compliant' ? 'success' : 'warning'}>{vendor?.tax_compliance_status}</Badge>
                  </div>
                  <div>
                    <div className="text-gray-600">Email</div>
                    <div className="font-medium text-gray-900">{vendor?.contact?.email}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Phone</div>
                    <div className="font-medium text-gray-900">{vendor?.contact?.phone || 'Not provided'}</div>
                  </div>
                </div>
                <Button variant="outline" className="w-full mt-4" onClick={() => router.push('/vendor/profile')}>Edit Profile</Button>
              </div>
            </Card>

            {/* Open Procurements */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Open Procurements</h3>
                {procurements.length === 0 ? (
                  <p className="text-gray-500 text-sm">No open procurements</p>
                ) : (
                  <div className="space-y-3">
                    {procurements.slice(0, 3).map((procurement: any) => (
                      <Link key={procurement._id} href={`/procurements/${procurement._id}`} className="block hover:bg-gray-50 p-2 rounded -m-2">
                        <div className="text-sm font-medium text-gray-900">{procurement.title}</div>
                        <div className="text-xs text-gray-600 mt-1">{formatCurrency(procurement.estimated_value)}</div>
                      </Link>
                    ))}
                  </div>
                )}
                <Button variant="primary" className="w-full mt-4" onClick={() => router.push('/procurements')}>Browse All</Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
