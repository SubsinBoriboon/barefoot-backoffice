'use client';

import { withBasePath } from '@/utils/basePath';

import { useState, useEffect } from 'react';
import Input from './ui/Input';
import Button from './ui/Button';

interface Category {
  id: number;
  name: string;
}

interface Translation {
  locale: string;
  name: string;
  descriptionFeel: string;
  descriptionSpecs: string;
  descriptionBenefits: string;
}

interface Product {
  id: number;
  sku: string;
  slug: string;
  basePrice: number;
  isActive: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'OFFLINE';
  isFeatured: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  categoryId: number;
  translations: Translation[];
}

interface ProductEditModalProps {
  isOpen: boolean;
  productId: number | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ProductEditModal({ isOpen, productId, onClose, onSuccess }: ProductEditModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [slug, setSlug] = useState('');
  const [sku, setSku] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'OFFLINE'>('DRAFT');
  const [isActive, setIsActive] = useState(true);

  // Thai translation
  const [nameTh, setNameTh] = useState('');
  const [descFeelTh, setDescFeelTh] = useState('');
  const [descSpecsTh, setDescSpecsTh] = useState('');
  const [descBenefitsTh, setDescBenefitsTh] = useState('');

  // English translation
  const [nameEn, setNameEn] = useState('');
  const [descFeelEn, setDescFeelEn] = useState('');
  const [descSpecsEn, setDescSpecsEn] = useState('');
  const [descBenefitsEn, setDescBenefitsEn] = useState('');

  useEffect(() => {
    if (isOpen && productId) {
      fetchCategories();
      fetchProduct(productId);
    }
  }, [isOpen, productId]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setCategories(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchProduct = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(withBasePath(`/api/products/${id}`), { credentials: 'include' });

      if (!response.ok) {
        throw new Error('Failed to fetch product');
      }

      const data = await response.json();
      const product: Product = data.data;

      // Populate form
      setCategoryId(product.categoryId);
      setSlug(product.slug);
      setSku(product.sku);
      setBasePrice(String(product.basePrice));
      setIsFeatured(product.isFeatured);
      setIsBestseller(product.isBestseller);
      setIsNewArrival(product.isNewArrival);
      setIsActive(product.isActive);
      setStatus(product.status || 'DRAFT');

      // Thai translation
      const thTrans = product.translations.find(t => t.locale === 'th');
      if (thTrans) {
        setNameTh(thTrans.name);
        setDescFeelTh(thTrans.descriptionFeel);
        setDescSpecsTh(thTrans.descriptionSpecs);
        setDescBenefitsTh(thTrans.descriptionBenefits);
      }

      // English translation
      const enTrans = product.translations.find(t => t.locale === 'en');
      if (enTrans) {
        setNameEn(enTrans.name);
        setDescFeelEn(enTrans.descriptionFeel);
        setDescSpecsEn(enTrans.descriptionSpecs);
        setDescBenefitsEn(enTrans.descriptionBenefits);
      }
    } catch (err) {
      console.error('Error fetching product:', err);
      setError('ไม่สามารถโหลดข้อมูลสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const translations = [
        {
          locale: 'th',
          name: nameTh,
          descriptionFeel: descFeelTh,
          descriptionSpecs: descSpecsTh,
          descriptionBenefits: descBenefitsTh,
        },
        {
          locale: 'en',
          name: nameEn,
          descriptionFeel: descFeelEn,
          descriptionSpecs: descSpecsEn,
          descriptionBenefits: descBenefitsEn,
        },
      ];

      const response = await fetch(withBasePath(`/api/products/${productId}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          categoryId: Number(categoryId),
          slug,
          sku,
          basePrice: Number(basePrice),
          isFeatured,
          isBestseller,
          isNewArrival,
          isActive: status === 'PUBLISHED',
          status,
          translations,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || data.message || 'เกิดข้อผิดพลาด');
        setSaving(false);
        return;
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      console.error('Error updating product:', err);
      setError('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">แก้ไขสินค้า</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="p-6 text-center text-gray-500">กำลังโหลดข้อมูล...</div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">{error}</div>
              )}

              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">หมวดหมู่ *</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    required
                  >
                    <option value="">เลือกหมวดหมู่</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <Input label="SKU" id="sku" value={sku} onChange={(e) => setSku(e.target.value)} required />
                <Input label="Slug (URL)" id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
                <Input label="ราคา (บาท)" id="basePrice" type="number" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} required />
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-sm font-medium">สถานะ:</span>
                  <select 
                    value={status} 
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="text-sm border border-gray-300 rounded px-2 py-1"
                  >
                    <option value="DRAFT">ฉบับร่าง</option>
                    <option value="PUBLISHED">เผยแพร่แล้ว</option>
                    <option value="OFFLINE">สินค้าออฟไลน์</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="rounded border-gray-300" />
                  <span className="text-sm">สินค้าแนะนำ</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isBestseller} onChange={(e) => setIsBestseller(e.target.checked)} className="rounded border-gray-300" />
                  <span className="text-sm">ขายดี</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} className="rounded border-gray-300" />
                  <span className="text-sm">สินค้าใหม่</span>
                </label>
              </div>

              {/* Thai Translation */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">🇹🇭 ข้อมูลภาษาไทย</h3>
                <div className="space-y-4">
                  <Input label="ชื่อสินค้า (ไทย)" id="nameTh" value={nameTh} onChange={(e) => setNameTh(e.target.value)} required />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">รายละเอียด Feel *</label>
                    <textarea value={descFeelTh} onChange={(e) => setDescFeelTh(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400" rows={3} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">รายละเอียด Specs *</label>
                    <textarea value={descSpecsTh} onChange={(e) => setDescSpecsTh(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400" rows={3} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">รายละเอียด Benefits *</label>
                    <textarea value={descBenefitsTh} onChange={(e) => setDescBenefitsTh(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400" rows={3} required />
                  </div>
                </div>
              </div>

              {/* English Translation */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">🇺🇸 English Information</h3>
                <div className="space-y-4">
                  <Input label="Product Name (EN)" id="nameEn" value={nameEn} onChange={(e) => setNameEn(e.target.value)} required />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description Feel *</label>
                    <textarea value={descFeelEn} onChange={(e) => setDescFeelEn(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400" rows={3} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description Specs *</label>
                    <textarea value={descSpecsEn} onChange={(e) => setDescSpecsEn(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400" rows={3} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description Benefits *</label>
                    <textarea value={descBenefitsEn} onChange={(e) => setDescBenefitsEn(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400" rows={3} required />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 pt-4 border-t border-gray-200">
                <button type="button" onClick={onClose} className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">
                  ยกเลิก
                </button>
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
