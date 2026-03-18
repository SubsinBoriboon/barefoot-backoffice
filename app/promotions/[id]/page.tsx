'use client';

import DashboardLayout from '../../components/DashboardLayout';
import Link from 'next/link';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';

interface Promotion {
  id: number;
  name: string;
  description: string | null;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  minPurchaseAmount: number;
  usageLimit: number | null;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function PromotionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [promotion, setPromotion] = useState<Promotion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPromotion = async () => {
      try {
        const response = await fetch(`${basePath}/api/promotions/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch promotion');
        }

        setPromotion(data.data);
      } catch (err: any) {
        console.error('Error fetching promotion:', err);
        setError(err.message || 'ไม่สามารถโหลดข้อมูลโปรโมชั่นได้');
      } finally {
        setLoading(false);
      }
    };

    fetchPromotion();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !promotion) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-2">เกิดข้อผิดพลาด</h2>
            <p className="mb-6">{error || 'ไม่พบข้อมูลโปรโมชั่น'}</p>
            <Link 
              href="/promotions"
              className="px-6 py-2 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
            >
              กลับหน้ารวม
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{promotion.name}</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                promotion.isActive 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-gray-100 text-gray-500'
              }`}>
                {promotion.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-gray-500">ID: {promotion.id} • สร้างเมื่อ {new Date(promotion.createdAt).toLocaleDateString('th-TH')}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/promotions"
              className="px-4 py-2 text-gray-500 hover:text-gray-700 transition-colors flex items-center gap-2 group"
            >
              <svg className="w-5 h-5 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              กลับ
            </Link>
            <Link
              href={`/promotions/${id}/edit`}
              className="px-6 py-2 bg-white border border-[#e0e2e7] text-[#1a1c21] rounded-lg hover:bg-gray-50 font-semibold transition-all shadow-sm active:scale-95 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              แก้ไขโปรโมชั่น
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          {/* General Information Card */}
          <div className="bg-white border border-[#e0e2e7] rounded-xl p-8 shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.05)]">
            <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-6 uppercase tracking-wide border-b border-gray-100 pb-4">
              ข้อมูลทั่วไป
            </h2>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1 uppercase tracking-tight">รายละเอียด</label>
                <p className="text-[17px] text-[#1a1c21] leading-relaxed">
                  {promotion.description || 'ไม่มีรายละเอียด'}
                </p>
              </div>
            </div>
          </div>

          {/* Discount details Card */}
          <div className="bg-white border border-[#e0e2e7] rounded-xl p-8 shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.05)]">
            <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-6 uppercase tracking-wide border-b border-gray-100 pb-4">
              ส่วนลดและเงื่อนไข
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">รหัสโปรโมชั่น</label>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-mono font-bold text-yellow-600 bg-yellow-50 px-2 py-1 rounded">
                    {promotion.code}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">มูลค่าส่วนลด</label>
                <p className="text-xl font-bold text-[#1a1c21]">
                  {promotion.discountType === 'PERCENTAGE' 
                    ? `${promotion.discountValue}%` 
                    : `${promotion.discountValue.toLocaleString()} บาท`}
                </p>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">ยอดใช้ไปแล้ว</label>
                <p className="text-xl font-bold text-[#1a1c21]">
                  {promotion.usedCount.toLocaleString()} / {promotion.usageLimit ? promotion.usageLimit.toLocaleString() : '∞'}
                </p>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">ยอดซื้อขั้นต่ำ</label>
                <p className="text-xl font-bold text-[#1a1c21]">
                  {promotion.minPurchaseAmount.toLocaleString()} บาท
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10 pt-8 border-t border-gray-50">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">วันที่เริ่มใช้งาน</label>
                  <p className="text-lg font-semibold text-[#1a1c21]">
                    {new Date(promotion.validFrom).toLocaleDateString('th-TH', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-50 rounded-lg text-orange-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">วันที่สิ้นสุด</label>
                  <p className="text-lg font-semibold text-[#1a1c21]">
                    {new Date(promotion.validUntil).toLocaleDateString('th-TH', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
