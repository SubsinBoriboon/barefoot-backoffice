'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDownIcon, TrashIcon } from './icons';
import Link from 'next/link';
import { withBasePath } from '@/utils/basePath';

interface Category {
  id: number;
  name: string;
}

interface Activity {
  id: number;
  name: string;
}

interface VariantSize {
  id: string;
  size: string;
  stock: string;
  sku: string;
  barcode: string;
}

interface ColorGroup {
  id: string;
  colorName: string;
  images: (File | string)[];
  imagePreviews: string[];
  sizes: VariantSize[];
}

interface ProductFormProps {
  mode: 'create' | 'edit' | 'view';
  productId?: number;
  initialData?: any;
  hideStatusSelector?: boolean;
  onDataLoaded?: (data: any) => void;
}

export default function ProductForm({ mode, productId, initialData, hideStatusSelector = false, onDataLoaded }: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(mode !== 'create' && !initialData);
  const [error, setError] = useState<string | null>(null);

  // Master data
  const [categories, setCategories] = useState<Category[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    name_th: '',
    name_en: '',
    descriptionFeel_th: '',
    descriptionFeel_en: '',
    descriptionSpecs_th: '',
    descriptionSpecs_en: '',
    descriptionBenefits_th: '',
    descriptionBenefits_en: '',
    descriptionCare_th: '',
    descriptionCare_en: '',

    categoryId: '',
    activityIds: [] as number[],
    insoleThickness: 'MEDIUM',
    status: 'DRAFT',

    basePrice: '',
    discountType: '',
    discountAmount: '',
    promotionDateRange: '',
  });

  const [colorGroups, setColorGroups] = useState<ColorGroup[]>([{
    id: '1',
    colorName: '',
    images: [],
    imagePreviews: [],
    sizes: [{
      id: Date.now().toString() + 's',
      size: '',
      stock: '',
      sku: '',
      barcode: '',
    }]
  }]);

  const [sizeChartImage, setSizeChartImage] = useState<File | string | null>(null);
  const [sizeChartPreview, setSizeChartPreview] = useState<string | null>(null);

  // Load master data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, actRes] = await Promise.all([
          fetch(withBasePath('/api/categories'), { credentials: 'include' }),
          fetch(withBasePath('/api/activities'), { credentials: 'include' }),
        ]);

        if (catRes.ok) {
          const data = await catRes.json();
          setCategories(data.data || []);
        }

        if (actRes.ok) {
          const data = await actRes.json();
          setActivities(data.data || []);
        }
      } catch (err) {
        console.error('Error fetching master data:', err);
      }
    };
    fetchData();
  }, []);

  // Populate data if editing or viewing or if initialData is provided
  useEffect(() => {
    if (initialData) {
      populateFormData(initialData);
    }

    if ((mode === 'edit' || mode === 'view') && productId) {
      fetchProduct(productId);
    }
  }, [mode, initialData, productId]);

  const populateFormData = (data: any) => {
    setFormData(prev => ({
      ...prev,
      ...data
    }));
    if (onDataLoaded) onDataLoaded(data);
  };

  const fetchProduct = async (id: number) => {
    setFetching(true);
    try {
      const res = await fetch(withBasePath(`/api/products/${id}`), { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        populateForm(data.data);
        if (onDataLoaded) onDataLoaded(data.data);
      } else {
        setError('ไม่สามารถโหลดข้อมูลสินค้าได้');
      }
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setFetching(false);
    }
  };

  const populateForm = (product: any) => {
    const thRes = product.translations?.find((t: any) => t.locale === 'th') || {};
    const enRes = product.translations?.find((t: any) => t.locale === 'en') || {};

    setFormData({
      name_th: thRes.name || '',
      name_en: enRes.name || '',
      descriptionFeel_th: thRes.descriptionFeel || '',
      descriptionFeel_en: enRes.descriptionFeel || '',
      descriptionSpecs_th: thRes.descriptionSpecs || '',
      descriptionSpecs_en: enRes.descriptionSpecs || '',
      descriptionBenefits_th: thRes.descriptionBenefits || '',
      descriptionBenefits_en: enRes.descriptionBenefits || '',
      descriptionCare_th: thRes.descriptionCare || '',
      descriptionCare_en: enRes.descriptionCare || '',
      categoryId: product.categoryId?.toString() || '',
      activityIds: product.activities?.map((a: any) => a.activityId) || [],
      insoleThickness: product.insoleThickness || 'MEDIUM',
      status: product.status || 'DRAFT',
      basePrice: product.basePrice?.toString() || '',
      discountType: '', // Handle if exists in schema/api
      discountAmount: '',
      promotionDateRange: '',
    });

    // Group variants by color
    if (product.variants && product.variants.length > 0) {
      const groups: Record<string, ColorGroup> = {};

      product.variants.forEach((v: any) => {
        if (!groups[v.color]) {
          groups[v.color] = {
            id: v.color,
            colorName: v.color,
            images: [],
            imagePreviews: [],
            sizes: []
          };
        }
        groups[v.color].sizes.push({
          id: v.id.toString(),
          size: v.size,
          stock: v.stockQuantity.toString(),
          sku: v.variantSku || '',
          barcode: v.barcode || '',
        });
      });

      // Add images to groups
      if (product.images) {
        product.images.forEach((img: any) => {
          if (img.color && groups[img.color]) {
            groups[img.color].images.push(img.imageUrl);
            groups[img.color].imagePreviews.push(img.imageUrl);
          }
        });
      }

      setColorGroups(Object.values(groups));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (mode === 'view') return;
    let { name, value } = e.target;

    if (name === 'basePrice') {
      value = value.replace(/,/g, '');
      if (value !== '' && value !== '.' && isNaN(Number(value))) return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- Variants Handlers ---
  const addColorGroup = () => {
    if (mode === 'view') return;
    setColorGroups(prev => [...prev, {
      id: Date.now().toString(),
      colorName: '',
      images: [],
      imagePreviews: [],
      sizes: [{
        id: Date.now().toString() + 's',
        size: '',
        stock: '',
        sku: '',
        barcode: '',
      }]
    }]);
  };

  const removeColorGroup = (groupId: string) => {
    if (mode === 'view') return;
    setColorGroups(prev => prev.filter(g => g.id !== groupId));
  };

  const updateColorGroupName = (groupId: string, value: string) => {
    if (mode === 'view') return;
    setColorGroups(prev => prev.map(g => g.id === groupId ? { ...g, colorName: value } : g));
  };

  const handleColorImageChange = (groupId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (mode === 'view') return;
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setColorGroups(prev => prev.map(g => g.id === groupId ? {
        ...g,
        images: [...g.images, ...newFiles],
        imagePreviews: [...g.imagePreviews, ...newPreviews]
      } : g));
    }
  };

  const removeColorImage = (groupId: string, imageIndex: number) => {
    if (mode === 'view') return;
    setColorGroups(prev => prev.map(g => g.id === groupId ? {
      ...g,
      images: g.images.filter((_, i) => i !== imageIndex),
      imagePreviews: g.imagePreviews.filter((_, i) => i !== imageIndex)
    } : g));
  };

  const addSizeToGroup = (groupId: string) => {
    if (mode === 'view') return;
    setColorGroups(prev => prev.map(g => g.id === groupId ? {
      ...g,
      sizes: [...g.sizes, {
        id: Date.now().toString() + 's',
        size: '',
        stock: '',
        sku: '',
        barcode: '',
      }]
    } : g));
  };

  const updateSizeInGroup = (groupId: string, sizeId: string, field: keyof VariantSize, value: string) => {
    if (mode === 'view') return;
    setColorGroups(prev => prev.map(g => g.id === groupId ? {
      ...g,
      sizes: g.sizes.map(s => s.id === sizeId ? { ...s, [field]: value } : s)
    } : g));
  };

  const removeSizeFromGroup = (groupId: string, sizeId: string) => {
    if (mode === 'view') return;
    setColorGroups(prev => prev.map(g => g.id === groupId ? {
      ...g,
      sizes: g.sizes.filter(s => s.id !== sizeId)
    } : g));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'view') return;
    setLoading(true);
    setError(null);

    try {
      // Validation
      if (!formData.categoryId) throw new Error('กรุณาเลือกหมวดหมู่สินค้า');
      if (!formData.basePrice || Number(formData.basePrice) <= 0) throw new Error('กรุณาระบุราคาสินค้าให้ถูกต้อง');
      if (colorGroups.length === 0) throw new Error('กรุณาเพิ่มตัวเลือกสินค้าอย่างน้อย 1 รายการ');

      for (const [gIdx, group] of colorGroups.entries()) {
        if (!group.colorName.trim()) throw new Error(`กรุณาระบุชื่อสีสำหรับตัวเลือกที่ ${gIdx + 1}`);
        if (group.images.length === 0) throw new Error(`กรุณาเพิ่มรูปภาพสำหรับสี ${group.colorName || (gIdx + 1)} อย่างน้อย 1 รูป`);
        if (group.sizes.length === 0) throw new Error(`กรุณาเพิ่มขนาดสำหรับสี ${group.colorName || (gIdx + 1)} อย่างน้อย 1 ขนาด`);
      }

      // Upload Images
      const uploadedImages: { imageUrl: string; color: string; sortOrder: number }[] = [];
      for (const group of colorGroups) {
        for (const [index, file] of group.images.entries()) {
          if (typeof file === 'string') {
            uploadedImages.push({ imageUrl: file, color: group.colorName, sortOrder: index });
            continue;
          }
          const uploadFormData = new FormData();
          uploadFormData.append('file', file);
          const res = await fetch(withBasePath('/api/upload'), {
            method: 'POST',
            body: uploadFormData,
            credentials: 'include',
          });
          if (!res.ok) throw new Error(`อัปโหลดรูปภาพ ${file.name} ไม่สำเร็จ`);
          const data = await res.json();
          uploadedImages.push({ imageUrl: data.url, color: group.colorName, sortOrder: index });
        }
      }

      const payload = {
        categoryId: Number(formData.categoryId),
        activityIds: formData.activityIds,
        slug: (formData.name_en || formData.name_th).trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') || 'product-' + Date.now(),
        sku: colorGroups[0]?.sizes[0]?.sku || 'SKU-' + Date.now(),
        basePrice: Number(formData.basePrice) || 0,
        isActive: formData.status === 'PUBLISHED',
        status: formData.status,
        insoleThickness: formData.insoleThickness.toUpperCase(),
        translations: [
          { locale: 'th', name: formData.name_th, descriptionFeel: formData.descriptionFeel_th, descriptionSpecs: formData.descriptionSpecs_th, descriptionBenefits: formData.descriptionBenefits_th, descriptionCare: formData.descriptionCare_th },
          { locale: 'en', name: formData.name_en, descriptionFeel: formData.descriptionFeel_en, descriptionSpecs: formData.descriptionSpecs_en, descriptionBenefits: formData.descriptionBenefits_en, descriptionCare: formData.descriptionCare_en }
        ],
        variants: colorGroups.flatMap(group =>
          group.sizes.map(size => ({
            color: group.colorName,
            size: size.size,
            stockQuantity: Number(size.stock) || 0,
            variantSku: size.sku,
          }))
        ),
        images: uploadedImages
      };

      const url = mode === 'create' ? withBasePath('/api/products') : withBasePath(`/api/products/${productId}`);
      const method = mode === 'create' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || data.message || 'เกิดข้อผิดพลาดในการบันทึกสินค้า');
      }

      router.push('/products');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-8 text-center text-gray-500">กำลังโหลดข้อมูลสินค้า...</div>;

  const isView = mode === 'view';
  const title = isView ? 'ดูรายละเอียดสินค้า' : (mode === 'edit' ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่');

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full font-['Anuphan',sans-serif] bg-[#f9fafb] min-h-screen">
      <div className="flex-1 p-[16px] overflow-y-auto w-full">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-[24px]">

          <div className="flex items-center justify-between">
            <h1 className="text-[24px] font-bold text-[#1a1c21]">{title}</h1>
          </div>

          <div className="w-full flex flex-col md:flex-row gap-[24px]">
            {/* Left Column */}
            <div className="flex-1 flex flex-col gap-[24px]">

              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-sm">
                <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-[12px]">ข้อมูลทั่วไป</h2>
                <div className="flex flex-col gap-[20px]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium flex items-center gap-2">
                        <span>ชื่อสินค้า (ภาษาไทย)</span>
                        {!isView && <span className="text-red-500 font-bold">*</span>}
                      </label>
                      <input
                        type="text"
                        name="name_th"
                        value={formData.name_th}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                        required={!isView}
                      />
                    </div>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium flex items-center gap-2">
                        <span>Product Name (English)</span>
                        {!isView && <span className="text-red-500 font-bold">*</span>}
                      </label>
                      <input
                        type="text"
                        name="name_en"
                        value={formData.name_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                        required={!isView}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">รายละเอียดสินค้า (ภาษาไทย)</label>
                      <textarea
                        name="descriptionFeel_th"
                        placeholder="ความรู้สึกเมื่อสวมใส่..."
                        value={formData.descriptionFeel_th}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[100px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                      />
                    </div>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">Product Description (English)</label>
                      <textarea
                        name="descriptionFeel_en"
                        placeholder="Feel when wearing..."
                        value={formData.descriptionFeel_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[100px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">คุณสมบัติเฉพาะ (ภาษาไทย)</label>
                      <textarea
                        name="descriptionSpecs_th"
                        placeholder="วัสดุ, นวัตกรรม..."
                        value={formData.descriptionSpecs_th}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[100px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                      />
                    </div>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">Technical Specs (English)</label>
                      <textarea
                        name="descriptionSpecs_en"
                        placeholder="Materials, Innovation..."
                        value={formData.descriptionSpecs_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[100px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">ประโยชน์ที่ได้รับ (ภาษาไทย)</label>
                      <textarea
                        name="descriptionBenefits_th"
                        placeholder="ทำไมควรเลือกคู่นี้..."
                        value={formData.descriptionBenefits_th}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[100px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                      />
                    </div>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">Key Benefits (English)</label>
                      <textarea
                        name="descriptionBenefits_en"
                        placeholder="Why choose this pair..."
                        value={formData.descriptionBenefits_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[100px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">การดูแลรักษา (ภาษาไทย)</label>
                      <textarea
                        name="descriptionCare_th"
                        placeholder="วิธีทำความสะอาด..."
                        value={formData.descriptionCare_th}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[100px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                      />
                    </div>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">Care Instructions (English)</label>
                      <textarea
                        name="descriptionCare_en"
                        placeholder="How to clean..."
                        value={formData.descriptionCare_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[100px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627] disabled:bg-gray-50"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-sm">
                <div className="flex justify-between items-center mb-[16px]">
                  <h2 className="text-[20px] font-semibold text-[#1a1c21]">ตัวเลือกสินค้า จำแนกตามสี</h2>
                  {!isView && (
                    <button type="button" onClick={addColorGroup} className="text-[#ffc627] font-semibold flex items-center gap-1">
                      + เพิ่มสีใหม่
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-[24px]">
                  {colorGroups.map((group, groupIndex) => (
                    <div key={group.id} className="border border-[#e0e2e7] rounded-[8px] p-[20px] relative">
                      {!isView && (
                        <button type="button" onClick={() => removeColorGroup(group.id)} className="absolute top-4 right-4 text-red-400 hover:text-red-600">
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      )}

                      <div className="flex flex-col gap-[16px]">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium">ชื่อสี *</label>
                            <input
                              type="text"
                              value={group.colorName}
                              onChange={(e) => updateColorGroupName(group.id, e.target.value)}
                              disabled={isView}
                              className="w-full h-[36px] px-3 border border-gray-200 rounded-lg disabled:bg-gray-50"
                              required={!isView}
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <label className="text-sm font-medium">ขนาดและสต็อก</label>
                          {group.sizes.map((size) => (
                            <div key={size.id} className="flex flex-wrap gap-3 items-end">
                              <div className="flex-1 min-w-[80px]">
                                <label className="text-xs text-gray-500">ขนาด *</label>

                                <input
                                  type="text"
                                  value={size.size}
                                  onChange={(e) => updateSizeInGroup(group.id, size.id, 'size', e.target.value)}
                                  disabled={isView}
                                  className="w-full h-[36px] px-3 border border-gray-200 rounded-lg disabled:bg-gray-50"
                                  required={!isView}
                                />
                              </div>
                              <div className="flex-1 min-w-[80px]">
                                <label className="text-xs text-gray-500">สต็อก *</label>
                                <input
                                  type="number"
                                  value={size.stock}
                                  onChange={(e) => updateSizeInGroup(group.id, size.id, 'stock', e.target.value)}
                                  disabled={isView}
                                  className="w-full h-[36px] px-3 border border-gray-200 rounded-lg disabled:bg-gray-50"
                                  required={!isView}
                                />
                              </div>
                              <div className="flex-[2] min-w-[150px]">
                                <label className="text-xs text-gray-500">SKU</label>
                                <input
                                  type="text"
                                  value={size.sku}
                                  onChange={(e) => updateSizeInGroup(group.id, size.id, 'sku', e.target.value)}
                                  disabled={isView}
                                  className="w-full h-[36px] px-3 border border-gray-200 rounded-lg disabled:bg-gray-50"
                                />
                              </div>
                              {!isView && group.sizes.length > 1 && (
                                <button type="button" onClick={() => removeSizeFromGroup(group.id, size.id)} className="p-2 text-red-400">✕</button>
                              )}
                            </div>
                          ))}
                          {!isView && (
                            <button type="button" onClick={() => addSizeToGroup(group.id)} className="text-sm text-yellow-600 font-medium">+ เพิ่มขนาด</button>
                          )}
                        </div>

                        <div className="mt-4">
                          <label className="text-sm font-medium">รูปภาพสินค้า *</label>
                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 mt-2">
                            {group.imagePreviews.map((preview, i) => (
                              <div key={i} className="relative aspect-square border border-gray-100 rounded-lg overflow-hidden group">
                                <img src={preview} className="w-full h-full object-cover" alt="" />
                                {!isView && (
                                  <button type="button" onClick={() => removeColorImage(group.id, i)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
                                )}
                              </div>
                            ))}
                            {!isView && (
                              <label className="aspect-square border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition">
                                <span className="text-2xl text-gray-400">+</span>
                                <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleColorImageChange(group.id, e)} />
                              </label>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="w-full md:w-[320px] flex flex-col gap-[24px]">
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-sm">
                <h2 className="text-[18px] font-semibold text-[#1a1c21] mb-[16px]">ประเภทและสถานะ</h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">หมวดหมู่สินค้า
                      {!isView && <span className="text-red-500 font-bold">*</span>}
                    </label>
                    <div className="relative mt-1">
                      <select
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleInputChange}
                        disabled={isView}
                        className="w-full h-[36px] pl-3 pr-8 border border-gray-200 rounded-lg appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-50 text-sm"
                        required={!isView}
                      >
                        <option value="">เลือกหมวดหมู่</option>
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                      <ChevronDownIcon className="absolute right-2 top-2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">ราคา
                      {!isView && <span className="text-red-500 font-bold">*</span>}
                    </label>
                    <input
                      type="text"
                      name="basePrice"
                      value={formData.basePrice ? Number(formData.basePrice).toLocaleString() : ''}
                      onChange={handleInputChange}
                      disabled={isView}
                      className="w-full h-[36px] px-3 mt-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-50 text-sm"
                      required={!isView}
                    />
                  </div>

                  {!hideStatusSelector && (
                    <div>
                      <label className="text-sm font-medium">สถานะสินค้า</label>
                      <div className="relative mt-1">
                        <select
                          name="status"
                          value={formData.status}
                          onChange={handleInputChange}
                          disabled={isView}
                          className="w-full h-[36px] pl-3 pr-8 border border-gray-200 rounded-lg appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-50 text-sm"
                        >
                          <option value="DRAFT">ฉบับร่าง</option>
                          <option value="PUBLISHED">เผยแพร่แล้ว</option>
                          <option value="OFFLINE">สินค้าออฟไลน์</option>
                        </select>
                        <ChevronDownIcon className="absolute right-2 top-2 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-[#e0e2e7] p-[16px] flex justify-end items-center sticky bottom-0 z-10 w-full mt-auto">
        {error && <span className="text-red-500 text-sm my-auto mr-4">{error}</span>}
        <div className="flex gap-[12px]">
          <Link
            href="/products"
            className="px-[20px] h-[40px] flex items-center justify-center bg-white border border-gray-300 rounded-[8px] text-[15px] font-medium text-gray-700 hover:bg-gray-50"
          >
            {isView ? 'กลับ' : 'ยกเลิก'}
          </Link>
          {!isView && (
            <button
              type="submit"
              disabled={loading}
              className="px-[24px] h-[40px] bg-[#ffc627] rounded-[8px] text-[15px] font-semibold text-[#0a0a0a] hover:bg-yellow-500 transition-colors disabled:opacity-50"
            >
              {loading ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

