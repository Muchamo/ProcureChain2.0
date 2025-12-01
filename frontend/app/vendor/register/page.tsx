'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';

export default function VendorRegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    company_name: '',
    registration_number: '',
    phone: '',
    address: '',
    website: '',
    business_category: '',
    num_employees: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);

    try {
      const vendorData = {
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
        company_name: formData.company_name,
        registration_number: formData.registration_number,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        website: formData.website || undefined,
        business_category: formData.business_category || undefined,
        num_employees: formData.num_employees ? parseInt(formData.num_employees) : undefined,
      };

      const response = await api.vendorRegister(vendorData);

      if (response.success) {
        router.push('/vendor/portal');
      } else {
        setError(response.message || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Vendor Registration</h2>
          <p className="mt-2 text-sm text-gray-600">Register your business to participate in public procurements</p>
        </div>
        <Card>
          <div className="p-6">
            <form className="space-y-6" onSubmit={handleSubmit}>
              {error && (<div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>)}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
                <div className="grid grid-cols-1 gap-4">
                  <Input label="Full Name" name="full_name" type="text" value={formData.full_name} onChange={handleChange} placeholder="John Doe" required />
                  <Input label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="vendor@company.com" required />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Password" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="Minimum 8 characters" required />
                    <Input label="Confirm Password" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} placeholder="Re-enter password" required />
                  </div>
                </div>
              </div>
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Information</h3>
                <div className="grid grid-cols-1 gap-4">
                  <Input label="Company Name" name="company_name" type="text" value={formData.company_name} onChange={handleChange} placeholder="ABC Construction Ltd" required />
                  <Input label="Business Registration Number" name="registration_number" type="text" value={formData.registration_number} onChange={handleChange} placeholder="BRN-123456" required />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="+254 700 000000" />
                    <Input label="Website" name="website" type="url" value={formData.website} onChange={handleChange} placeholder="https://company.com" />
                  </div>
                  <Input label="Business Address" name="address" type="text" value={formData.address} onChange={handleChange} placeholder="123 Business Street, Nairobi" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Business Category</label>
                      <select name="business_category" value={formData.business_category} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent">
                        <option value="">Select a category</option>
                        <option value="construction">Construction</option>
                        <option value="supplies">Supplies &amp; Equipment</option>
                        <option value="services">Professional Services</option>
                        <option value="consultancy">Consultancy</option>
                        <option value="technology">Technology &amp; IT</option>
                        <option value="manufacturing">Manufacturing</option>
                        <option value="transport">Transport &amp; Logistics</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <Input label="Number of Employees" name="num_employees" type="number" value={formData.num_employees} onChange={handleChange} placeholder="50" min="1" />
                  </div>
                </div>
              </div>
              <div className="flex gap-4">
                <Button type="submit" variant="primary" className="flex-1" disabled={loading}>{loading ? 'Registering...' : 'Register as Vendor'}</Button>
                <Button type="button" variant="outline" onClick={() => router.push('/vendor/login')} disabled={loading}>Cancel</Button>
              </div>
              <div className="text-center text-sm text-gray-600">Already have an account? <Link href="/vendor/login" className="font-medium text-black hover:underline">Login here</Link></div>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
