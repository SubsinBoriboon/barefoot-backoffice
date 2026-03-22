'use client';

import { useState, useEffect, useCallback } from 'react';
import { withBasePath } from '@/utils/basePath';

interface ProductPromotion {
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
}

interface ProductItem {
  id: number;
  sku: string;
  basePrice: number;
  translations: { name: string }[];
  images: { imageUrl: string }[];
  category: { name: string };
  variants: { stockQuantity: number }[];
  productPromotion: ProductPromotion | null;
}

interface PromotionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProducts: number[]; // pre-selected product IDs from products list
  onSaved?: () => void;
}

export default function PromotionModal({ isOpen, onClose, selectedProducts, onSaved }: PromotionModalProps) {
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED_AMOUNT'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('');
  const [validFrom, setValidFrom] = useState(new Date().toISOString().split('T')[0]);
  const [validUntil, setValidUntil] = useState(
    new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0]
  );

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [search, setSearch] = useState('');
  const [checkedIds, setCheckedIds] = useState<Set<number>>(new Set(selectedProducts));
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Fetch products with their current promotions
  const fetchProducts = useCallback(async (q: string) => {
    setLoadingProducts(true);
    try {
      const url = withBasePath(`/api/products?limit=50&status=published${q ? `&search=${encodeURIComponent(q)}` : ''}`);
      const res = await fetch(url);
      const data = await res.json();
      setProducts(data.data?.items || []);
    } catch {
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    fetchProducts('');
    setCheckedIds(new Set(selectedProducts));
    setError(null);
    setSuccessMsg(null);
  }, [isOpen, selectedProducts, fetchProducts]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => fetchProducts(search), 300);
    return () => clearTimeout(timer);
  }, [search, fetchProducts]);

  const toggleCheck = (id: number) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (checkedIds.size === products.length) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(products.map((p) => p.id)));
    }
  };

  const handleSave = async () => {
    if (checkedIds.size === 0) {
      setError('กรุณาเลือกสินค้าอย่างน้อย 1 รายการ');
      return;
    }
    if (!discountValue || parseFloat(discountValue) <= 0) {
      setError('กรุณาระบุส่วนลด');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(withBasePath('/api/product-promotions'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productIds: Array.from(checkedIds),
          discountType,
          discountValue: parseFloat(discountValue),
          validFrom: new Date(validFrom).toISOString(),
          validUntil: new Date(validUntil).toISOString(),
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'เกิดข้อผิดพลาด');
      setSuccessMsg(data.message);
      fetchProducts(search);
      onSaved?.();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    if (checkedIds.size === 0) {
      setError('กรุณาเลือกสินค้าที่ต้องการลบโปรโมชั่น');
      return;
    }
    setError(null);
    setRemoving(true);
    try {
      const res = await fetch(withBasePath('/api/product-promotions'), {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIds: Array.from(checkedIds) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'เกิดข้อผิดพลาด');
      setSuccessMsg(data.message);
      fetchProducts(search);
      onSaved?.();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setRemoving(false);
    }
  };

  const formatPrice = (price: number) => `฿${price.toLocaleString()}`;

  const calcSalePrice = (basePrice: number, promo: ProductPromotion | null): number | null => {
    if (!promo || !promo.isActive) return null;
    const now = new Date();
    if (now < new Date(promo.validFrom) || now > new Date(promo.validUntil)) return null;
    if (promo.discountType === 'PERCENTAGE') return basePrice * (1 - promo.discountValue / 100);
    return Math.max(0, basePrice - promo.discountValue);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">ตั้งค่าโปรโมชั่น</h2>
            <p className="text-sm text-gray-500 mt-1">กำหนดส่วนลดราคาตรงให้กับสินค้า (ไม่ต้องใช้โค้ด)</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Discount Settings */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">ประเภทส่วนลด</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'PERCENTAGE' | 'FIXED_AMOUNT')}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option value="PERCENTAGE">เปอร์เซ็นต์ (%)</option>
                <option value="FIXED_AMOUNT">จำนวนเงิน (฿)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                ส่วนลด {discountType === 'PERCENTAGE' ? '(%)' : '(฿)'}
              </label>
              <input
                type="number"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder={discountType === 'PERCENTAGE' ? '10' : '100'}
                min="0"
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">วันที่เริ่ม</label>
              <input
                type="date"
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">วันที่สิ้นสุด</label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
          </div>

          {/* Feedback */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">{error}</div>
          )}
          {successMsg && (
            <div className="p-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg">{successMsg}</div>
          )}

          {/* Search */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาสินค้า หรือ SKU..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <span className="text-sm text-gray-500 shrink-0">{checkedIds.size} รายการที่เลือก</span>
          </div>

          {/* Products Table */}
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={products.length > 0 && checkedIds.size === products.length}
                      onChange={toggleAll}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">สินค้า</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">SKU</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">หมวดหมู่</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">ราคา</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">โปรโมชั่นปัจจุบัน</th>
                </tr>
              </thead>
              <tbody>
                {loadingProducts ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-400">กำลังโหลด...</td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-400">ไม่พบสินค้า</td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const name = product.translations[0]?.name || product.sku;
                    const image = product.images[0]?.imageUrl || '';
                    const totalStock = product.variants.reduce((s, v) => s + v.stockQuantity, 0);
                    const promo = product.productPromotion;
                    const salePrice = calcSalePrice(product.basePrice, promo);
                    const isChecked = checkedIds.has(product.id);

                    return (
                      <tr key={product.id} className={`border-b border-gray-100 hover:bg-gray-50 ${isChecked ? 'bg-yellow-50' : ''}`}>
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleCheck(product.id)}
                            className="rounded border-gray-300"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                              {image && <img src={image} alt={name} className="w-full h-full object-cover" />}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 line-clamp-1">{name}</p>
                              <p className="text-xs text-gray-400">{totalStock} ชิ้นคงเหลือ</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-gray-600">{product.sku}</td>
                        <td className="px-4 py-3 text-gray-600">{product.category.name}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{formatPrice(product.basePrice)}</td>
                        <td className="px-4 py-3">
                          {promo && salePrice !== null ? (
                            <div>
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                                {promo.discountType === 'PERCENTAGE'
                                  ? `-${promo.discountValue}%`
                                  : `-฿${Number(promo.discountValue).toLocaleString()}`}
                              </span>
                              <p className="text-xs text-gray-500 mt-0.5">{formatPrice(salePrice)}</p>
                            </div>
                          ) : promo ? (
                            <span className="text-xs text-gray-400">หมดอายุ / ปิดอยู่</span>
                          ) : (
                            <span className="text-xs text-gray-300">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 shrink-0">
          <button
            onClick={handleRemove}
            disabled={removing || checkedIds.size === 0}
            className="px-5 py-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {removing ? 'กำลังลบ...' : 'ลบโปรโมชั่นที่เลือก'}
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-500 text-black text-sm font-bold disabled:opacity-50 transition-colors"
            >
              {saving ? 'กำลังบันทึก...' : 'บันทึกโปรโมชั่น'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
