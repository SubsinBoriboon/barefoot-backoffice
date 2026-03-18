'use client';

import { useState, useEffect } from 'react';
import Input from './ui/Input';
import Button from './ui/Button';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface Translation {
  locale: string;
  name: string;
  descriptionFeel: string;
  descriptionSpecs: string;
  descriptionBenefits: string;
}

export default function AddProductModal({ isOpen, onClose, onSuccess }: AddProductModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [slug, setSlug] = useState('');
  const [sku, setSku] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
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

  // Fetch categories
  useEffect(() => {
    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen]);

  const fetchCategories = async () => {
    try {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
      const response = await fetch(`${basePath}/api/categories`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setCategories(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleNameChange = (name: string, locale: 'th' | 'en') => {
    if (locale === 'th') {
      setNameTh(name);
    } else {
      setNameEn(name);
      // Auto-generate slug from English name
      if (!slug || slug === generateSlug(nameEn)) {
        setSlug(generateSlug(name));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const translations: Translation[] = [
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

      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
      const response = await fetch(`${basePath}/api/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          categoryId: Number(categoryId),
          slug,
          sku,
          basePrice: Number(basePrice),
          isFeatured,
          isBestseller,
          isNewArrival,
          isActive,
          translations,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || data.message || 'เกิดข้อผิดพลาด');
        setLoading(false);
        return;
      }

      // Success - reset form and close
      resetForm();
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error('Error creating product:', err);
      setError('เกิดข้อผิดพลาดในการสร้างสินค้า');
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCategoryId('');
    setSlug('');
    setSku('');
    setBasePrice('');
    setIsFeatured(false);
    setIsBestseller(false);
    setIsNewArrival(false);
    setIsActive(true);
    setNameTh('');
    setDescFeelTh('');
    setDescSpecsTh('');
    setDescBenefitsTh('');
    setNameEn('');
    setDescFeelEn('');
    setDescSpecsEn('');
    setDescBenefitsEn('');
    setError(null);
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">เพิ่มสินค้าใหม่</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
                {error}
              </div>
            )}

            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  หมวดหมู่ <span className="text-red-500">*</span>
                </label>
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

              <Input
                label="SKU"
                id="sku"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="เช่น VT2-BLK-42"
                required
              />

              <Input
                label="Slug (URL)"
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="v-train-2-mens"
                required
              />

              <Input
                label="ราคา (บาท)"
                id="basePrice"
                type="number"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="6200"
                required
              />
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-400"
                />
                <span className="text-sm">เผยแพร่</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-400"
                />
                <span className="text-sm">สินค้าแนะนำ</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBestseller}
                  onChange={(e) => setIsBestseller(e.target.checked)}
                  className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-400"
                />
                <span className="text-sm">ขายดี</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-400"
                />
                <span className="text-sm">สินค้าใหม่</span>
              </label>
            </div>

            {/* Thai Translation */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">🇹🇭 ข้อมูลภาษาไทย</h3>
              <div className="space-y-4">
                <Input
                  label="ชื่อสินค้า (ไทย)"
                  id="nameTh"
                  value={nameTh}
                  onChange={(e) => handleNameChange(e.target.value, 'th')}
                  placeholder="V-Train 2.0 Men's"
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    รายละเอียด Feel <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={descFeelTh}
                    onChange={(e) => setDescFeelTh(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    rows={3}
                    placeholder="รายละเอียดความรู้สึกเมื่อใส่..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    รายละเอียด Specs <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={descSpecsTh}
                    onChange={(e) => setDescSpecsTh(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    rows={3}
                    placeholder="สเปคและคุณสมบัติ..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    รายละเอียด Benefits <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={descBenefitsTh}
                    onChange={(e) => setDescBenefitsTh(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    rows={3}
                    placeholder="ประโยชน์ที่ได้รับ..."
                    required
                  />
                </div>
              </div>
            </div>

            {/* English Translation */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">🇺🇸 English Information</h3>
              <div className="space-y-4">
                <Input
                  label="Product Name (EN)"
                  id="nameEn"
                  value={nameEn}
                  onChange={(e) => handleNameChange(e.target.value, 'en')}
                  placeholder="V-Train 2.0 Men's"
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description Feel <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={descFeelEn}
                    onChange={(e) => setDescFeelEn(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    rows={3}
                    placeholder="How it feels when wearing..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description Specs <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={descSpecsEn}
                    onChange={(e) => setDescSpecsEn(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    rows={3}
                    placeholder="Specifications and features..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description Benefits <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={descBenefitsEn}
                    onChange={(e) => setDescBenefitsEn(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    rows={3}
                    placeholder="Benefits you get..."
                    required
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  onClose();
                }}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
              >
                ยกเลิก
              </button>
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? 'กำลังบันทึก...' : 'บันทึกสินค้า'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
