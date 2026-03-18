'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import Link from 'next/link';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';

interface Address {
  id: number;
  addressLine: string;
  province: string;
  district: string;
  subDistrict: string;
  postalCode: string;
  isDefault: boolean;
}

interface Customer {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  taxId: string | null;
  taxType: string | null;
  businessType: string | null;
  companyName: string | null;
  branch: string | null;
  addresses: Address[];
  _count?: {
    orders: number;
    reviews: number;
    favorites: number;
  };
}

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const customerId = params.id as string;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    taxId: '',
    taxType: 'INDIVIDUAL',
    businessType: '',
    companyName: '',
    branch: '',
  });

  const fetchCustomer = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${basePath}/api/users/${customerId}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        if (response.status === 404) {
          setError('ไม่พบข้อมูลลูกค้า');
          return;
        }
        throw new Error('Failed to fetch customer');
      }

      const result = await response.json();
      const data = result.data;
      setCustomer(data);
      setFormData({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        phone: data.phone || '',
        taxId: data.taxId || '',
        taxType: data.taxType || 'INDIVIDUAL',
        businessType: data.businessType || '',
        companyName: data.companyName || '',
        branch: data.branch || '',
      });
    } catch (err) {
      console.error('Error fetching customer:', err);
      setError('ไม่สามารถโหลดข้อมูลลูกค้าได้');
    } finally {
      setLoading(false);
    }
  }, [customerId, router]);

  useEffect(() => {
    if (customerId) {
      fetchCustomer();
    }
  }, [customerId, fetchCustomer]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`${basePath}/api/users/${customerId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to update customer');
      }

      alert('บันทึกข้อมูลสำเร็จ');
      fetchCustomer(); // Refresh data
    } catch (err) {
      console.error('Error updating customer:', err);
      setError('ไม่สามารถบันทึกข้อมูลได้');
    } finally {
      setSaving(false);
    }
  };

  const maskEmail = (email: string) => {
    const [local, domain] = email.split('@');
    if (local.length <= 2) return email;
    return `${local.charAt(0)}${'X'.repeat(local.length - 2)}${local.charAt(local.length - 1)}@${domain}`;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <div className="bg-white rounded-lg shadow border border-gray-200 p-8 text-center text-gray-500">
            กำลังโหลดข้อมูล...
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error && !customer) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
            {error}
            <Link href="/customers" className="ml-4 underline hover:no-underline">
              กลับหน้ารายการลูกค้า
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-lg shadow border border-gray-200 p-6 max-w-4xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-semibold text-gray-900">
                แก้ไขข้อมูลลูกค้า
              </h1>
              {customer?._count && (
                <div className="flex gap-4 text-sm text-gray-500">
                  <span>{customer._count.orders} ออเดอร์</span>
                  <span>{customer._count.reviews} รีวิว</span>
                  <span>{customer._count.favorites} รายการโปรด</span>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600 mb-6">
                {error}
              </div>
            )}

            {/* General Information */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">ข้อมูลทั่วไป</h2>
              
              <div className="space-y-6">
                {/* Email (read-only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    อีเมล
                  </label>
                  <input
                    type="email"
                    value={customer ? maskEmail(customer.email) : ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                  />
                  <p className="text-xs text-gray-500 mt-1">อีเมลไม่สามารถแก้ไขได้</p>
                </div>

                {/* Name */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ชื่อ<span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      นามสกุล<span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      required
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    หมายเลขโทรศัพท์
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                </div>

                {/* Tax ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เลขประจำตัวผู้เสียภาษี
                  </label>
                  <input
                    type="text"
                    name="taxId"
                    value={formData.taxId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                </div>
              </div>
            </div>

            {/* Shipping Addresses */}
            {customer?.addresses && customer.addresses.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">ที่อยู่จัดส่ง</h2>
                
                <div className="space-y-4">
                  {customer.addresses.map((address, index) => (
                    <div key={address.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium text-gray-700">
                          ที่อยู่ {index + 1}
                        </span>
                        {address.isDefault && (
                          <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded text-xs">
                            ค่าเริ่มต้น
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {address.addressLine}, {address.subDistrict}, {address.district}, {address.province} {address.postalCode}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Billing Information */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">ข้อมูลสำหรับใบกำกับภาษี</h2>
              
              <div className="space-y-6">
                {/* Tax Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    ประเภท
                  </label>
                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2">
                      <input 
                        type="radio" 
                        name="taxType" 
                        value="INDIVIDUAL"
                        checked={formData.taxType === 'INDIVIDUAL'}
                        onChange={handleInputChange}
                        className="text-yellow-500" 
                      />
                      <span className="text-sm text-gray-700">บุคคลธรรมดา</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input 
                        type="radio" 
                        name="taxType" 
                        value="JURISTIC"
                        checked={formData.taxType === 'JURISTIC'}
                        onChange={handleInputChange}
                        className="text-yellow-500" 
                      />
                      <span className="text-sm text-gray-700">นิติบุคคล</span>
                    </label>
                  </div>
                </div>

                {formData.taxType === 'JURISTIC' && (
                  <>
                    {/* Business Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ประเภทธุรกิจ
                      </label>
                      <select 
                        name="businessType"
                        value={formData.businessType}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      >
                        <option value="">เลือกประเภทธุรกิจ</option>
                        <option value="COMPANY_LIMITED">บริษัทจำกัด</option>
                        <option value="PARTNERSHIP">ห้างหุ้นส่วนจำกัด</option>
                        <option value="PUBLIC_COMPANY">บริษัทมหาชนจำกัด</option>
                      </select>
                    </div>

                    {/* Company Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ชื่อนิติบุคคล
                      </label>
                      <input
                        type="text"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                    </div>

                    {/* Branch */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        สาขา (สำนักงานใหญ่/หมายเลขสาขา)
                      </label>
                      <input
                        type="text"
                        name="branch"
                        value={formData.branch}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                        placeholder="เช่น สำนักงานใหญ่ หรือ 00001"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-4">
              <Link
                href="/customers"
                className="px-6 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50 font-medium"
              >
                ยกเลิก
              </Link>
              <button 
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-medium disabled:opacity-50"
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
