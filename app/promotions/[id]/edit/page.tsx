'use client';

import { withBasePath } from '@/utils/basePath';

import DashboardLayout from '../../../components/DashboardLayout';
import Link from 'next/link';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import PromotionProductPicker, { SelectedProduct } from '../../../components/PromotionProductPicker';

interface Promotion {
  id: number;
  name: string;
  description: string | null;
  code: string;
  promotionType: 'ORDER' | 'PRODUCT';
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  minPurchaseAmount: number;
  usageLimit: number | null;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
}

export default function EditPromotionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    code: '',
    promotionType: 'ORDER' as 'ORDER' | 'PRODUCT',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED_AMOUNT',
    discountValue: '',
    minPurchaseAmount: '0',
    usageLimit: '',
    validFrom: '',
    validUntil: '',
    isActive: true,
  });

  useEffect(() => {
    const fetchPromotion = async () => {
      try {
        const response = await fetch(withBasePath(`/api/promotions/${id}`));
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch promotion');
        }

        const promo = data.data;
        setFormData({
          name: promo.name,
          description: promo.description || '',
          code: promo.code,
          promotionType: promo.promotionType || 'ORDER',
          discountType: promo.discountType,
          discountValue: promo.discountValue.toString(),
          minPurchaseAmount: promo.minPurchaseAmount.toString(),
          usageLimit: promo.usageLimit?.toString() || '',
          validFrom: new Date(promo.validFrom).toISOString().split('T')[0],
          validUntil: new Date(promo.validUntil).toISOString().split('T')[0],
          isActive: promo.isActive,
        });

        // Pre-fill selected products if PRODUCT type
        if (promo.promotionProducts?.length > 0) {
          setSelectedProducts(
            promo.promotionProducts.map((pp: any) => ({
              productId: pp.productId,
              minQuantity: pp.minQuantity,
              name: pp.product?.translations?.[0]?.name || `Product #${pp.productId}`,
              sku: pp.product?.sku || '',
              image: pp.product?.images?.[0]?.imageUrl || '',
            }))
          );
        }
      } catch (err: any) {
        console.error('Error fetching promotion:', err);
        setError(err.message || 'ไม่สามารถโหลดข้อมูลโปรโมชั่นได้');
      } finally {
        setLoading(false);
      }
    };

    fetchPromotion();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: val
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = {
        name: formData.name,
        code: formData.code,
        promotionType: formData.promotionType,
        discountType: formData.discountType,
        discountValue: parseFloat(formData.discountValue),
        minPurchaseAmount: parseFloat(formData.minPurchaseAmount) || 0,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
        validFrom: new Date(formData.validFrom).toISOString(),
        validUntil: new Date(formData.validUntil).toISOString(),
        isActive: formData.isActive,
        description: formData.description,
        promotionProducts: formData.promotionType === 'PRODUCT'
          ? selectedProducts.map((p) => ({ productId: p.productId, minQuantity: p.minQuantity }))
          : [],
      };

      const response = await fetch(withBasePath(`/api/promotions/${id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to update promotion');
      }

      router.push(`/promotions/${id}`);
    } catch (err: any) {
      console.error('Error updating promotion:', err);
      setError(err.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">แก้ไขโปรโมชั่น</h1>
            <p className="text-gray-500 mt-1">ปรับปรุงรายละเอียดและเงื่อนไขของโปรโมชั่น</p>
          </div>
          <Link
            href={`/promotions/${id}`}
            className="text-gray-500 hover:text-gray-700 transition-colors flex items-center gap-2 group px-4 py-2 rounded-lg hover:bg-gray-100"
          >
            <svg 
              className="w-5 h-5 transition-transform group-hover:-translate-x-1" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            ยกเลิก
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* General Information Section */}
          <div className="bg-white border border-[#e0e2e7] rounded-xl p-8 shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.05)] transition-all hover:shadow-md">
            <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-6 uppercase tracking-wide border-b border-gray-100 pb-4">
              ข้อมูลทั่วไป
            </h2>
            
            <div className="grid grid-cols-1 gap-8">
              {/* Promotion Name */}
              <div className="space-y-2">
                <label className="block text-[16px] font-normal text-[#0a0a0a]">
                  ชื่อโปรโมชั่น <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all placeholder:text-gray-400 bg-[#fafafa] focus:bg-white text-gray-700"
                  placeholder="เช่น ส่วนลดฉลองปีใหม่"
                />
              </div>

              {/* Details */}
              <div className="space-y-2">
                <label className="block text-[16px] font-normal text-[#0a0a0a]">
                  รายละเอียด
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-2.5 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all placeholder:text-gray-400 bg-[#fafafa] focus:bg-white text-gray-700 resize-none"
                  placeholder="รายละเอียดเพิ่มเติมของโปรโมชั่น"
                />
              </div>
            </div>
          </div>

          {/* Promotion Type Section */}
          <div className="bg-white border border-[#e0e2e7] rounded-xl p-8 shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.05)] transition-all hover:shadow-md">
            <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-6 uppercase tracking-wide border-b border-gray-100 pb-4">
              ประเภทโปรโมชั่น
            </h2>
            <div className="flex gap-4">
              <label className={`flex-1 flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${formData.promotionType === 'ORDER' ? 'border-yellow-400 bg-yellow-50' : 'border-[#e5e5e5] hover:border-gray-300'}`}>
                <input
                  type="radio"
                  name="promotionType"
                  value="ORDER"
                  checked={formData.promotionType === 'ORDER'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div>
                  <p className="font-semibold text-[#1a1c21]">ส่วนลดตามยอดสั่งซื้อ (Order)</p>
                  <p className="text-sm text-gray-500">ลดท้ายบิล เมื่อยอดรวมสินค้าครบตามกำหนด</p>
                </div>
              </label>
              <label className={`flex-1 flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${formData.promotionType === 'PRODUCT' ? 'border-yellow-400 bg-yellow-50' : 'border-[#e5e5e5] hover:border-gray-300'}`}>
                <input
                  type="radio"
                  name="promotionType"
                  value="PRODUCT"
                  checked={formData.promotionType === 'PRODUCT'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div>
                  <p className="font-semibold text-[#1a1c21]">ส่วนลดตามสินค้า (Product)</p>
                  <p className="text-sm text-gray-500">ลดท้ายบิล เมื่อมีสินค้าที่กำหนดในตะกร้า</p>
                </div>
              </label>
            </div>
          </div>

          {/* Product Conditions (only for PRODUCT type) */}
          {formData.promotionType === 'PRODUCT' && (
            <div className="bg-white border border-[#e0e2e7] rounded-xl p-8 shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.05)] transition-all hover:shadow-md">
              <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-2 uppercase tracking-wide border-b border-gray-100 pb-4">
                เงื่อนไขสินค้า
              </h2>
              <p className="text-sm text-gray-500 mb-6">ลูกค้าต้องมีสินค้าเหล่านี้ในตะกร้า (ครบทุกรายการ) จึงจะใช้โปรโมชั่นได้</p>
              <PromotionProductPicker
                value={selectedProducts}
                onChange={setSelectedProducts}
              />
            </div>
          )}

          {/* Discount Section */}
          <div className="bg-white border border-[#e0e2e7] rounded-xl p-8 shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.05)] transition-all hover:shadow-md">
            <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-6 uppercase tracking-wide border-b border-gray-100 pb-4">
              ส่วนลด
            </h2>
            
            <div className="space-y-6">
              {/* Row 1: Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-[14px]">
                <div className="space-y-2">
                  <label className="block text-[16px] font-normal text-[#0a0a0a]">
                    วันที่เริ่ม
                  </label>
                  <div className="relative group">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-yellow-500 transition-colors pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </span>
                    <input
                      type="date"
                      name="validFrom"
                      value={formData.validFrom}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-2.5 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all bg-[#fafafa] focus:bg-white text-gray-700"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[16px] font-normal text-[#0a0a0a]">
                    วันที่สิ้นสุด
                  </label>
                  <div className="relative group">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-yellow-500 transition-colors pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </span>
                    <input
                      type="date"
                      name="validUntil"
                      value={formData.validUntil}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-2.5 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all bg-[#fafafa] focus:bg-white text-gray-700"
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: Code, Percent, Amount, Quantity */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-[14px]">
                <div className="space-y-2">
                  <label className="block text-[16px] font-normal text-[#0a0a0a]">รหัส</label>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all font-mono uppercase bg-[#fafafa] focus:bg-white text-gray-700 font-bold"
                    placeholder="CODE"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[16px] font-normal text-[#0a0a0a]">เปอร์เซ็นต์ส่วนลด (%)</label>
                  <input
                    type="number"
                    value={formData.discountType === 'PERCENTAGE' ? formData.discountValue : ''}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        discountType: 'PERCENTAGE',
                        discountValue: e.target.value
                      }));
                    }}
                    required={formData.discountType === 'PERCENTAGE'}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all bg-[#fafafa] focus:bg-white text-gray-700 ${formData.discountType === 'PERCENTAGE' ? 'border-yellow-400 bg-white shadow-sm ring-1 ring-yellow-400' : 'border-[#e5e5e5]'}`}
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[16px] font-normal text-[#0a0a0a]">ส่วนลด (บาท)</label>
                  <input
                    type="number"
                    value={formData.discountType === 'FIXED_AMOUNT' ? formData.discountValue : ''}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        discountType: 'FIXED_AMOUNT',
                        discountValue: e.target.value
                      }));
                    }}
                    required={formData.discountType === 'FIXED_AMOUNT'}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all bg-[#fafafa] focus:bg-white text-gray-700 ${formData.discountType === 'FIXED_AMOUNT' ? 'border-yellow-400 bg-white shadow-sm ring-1 ring-yellow-400' : 'border-[#e5e5e5]'}`}
                    placeholder="0.00"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[16px] font-normal text-[#0a0a0a]">จำนวนจำกัด</label>
                  <input
                    type="number"
                    name="usageLimit"
                    value={formData.usageLimit}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all bg-[#fafafa] focus:bg-white text-gray-700"
                    placeholder="ไม่จำกัด"
                  />
                </div>
              </div>

              {/* Extra Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-4">
                <div className="space-y-2">
                  <label className="block text-[16px] font-normal text-[#0a0a0a]">ยอดซื้อขั้นต่ำ (บาท)</label>
                  <input
                    type="number"
                    name="minPurchaseAmount"
                    value={formData.minPurchaseAmount}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all bg-[#fafafa] focus:bg-white text-gray-700"
                    placeholder="0.00"
                  />
                </div>

                <div className="flex items-center space-x-3 h-full pt-8">
                  <label className="relative inline-flex items-center cursor-pointer group">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-400 transition-all shadow-inner"></div>
                    <span className="ml-3 text-[16px] font-medium text-gray-700 group-hover:text-[#1a1c21] transition-colors">เปิดใช้งาน</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-4 pb-12">
            <Link
              href={`/promotions/${id}`}
              className="px-8 py-3 bg-white border border-[#e0e2e7] text-[#1a1c21] rounded-lg hover:bg-gray-50 font-semibold transition-all shadow-sm active:scale-95"
            >
              ยกเลิก
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="relative px-10 py-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-bold rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition-all shadow-[0px_4px_14px_rgba(251,191,36,0.3)] hover:shadow-[0px_6px_20px_rgba(251,191,36,0.45)] disabled:opacity-50 flex items-center gap-2 overflow-hidden active:scale-95 group min-w-[180px] justify-center"
            >
              {saving ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-black" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <span>อัปเดตโปรโมชั่น</span>
                  <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
