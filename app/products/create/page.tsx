'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import { ChevronDownIcon, TrashIcon } from '../../components/icons';
import Link from 'next/link';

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
  images: File[];
  imagePreviews: string[];
  sizes: VariantSize[];
}

export default function CreateProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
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

  // State grouping sizes by color, with specific images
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

  const [sizeChartImage, setSizeChartImage] = useState<File | null>(null);
  const [sizeChartPreview, setSizeChartPreview] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, actRes] = await Promise.all([
          fetch('/api/categories', { credentials: 'include' }),
          fetch('/api/activities', { credentials: 'include' }),
        ]); 

        if (catRes.ok) {
          const data = await catRes.json();
          setCategories(data.data || []);
        }

        if (actRes.ok) {
          const data = await actRes.json();
          setActivities(data.data || []);
        } else {
          setActivities([
            { id: 1, name: 'Running' },
            { id: 2, name: 'Training' },
            { id: 3, name: 'Casual' },
            { id: 4, name: 'Outdoor' }
          ]);
        }
      } catch (err) {
        console.error('Error fetching master data:', err);
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- Variants Handlers ---

  const addColorGroup = () => {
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
    setColorGroups(prev => prev.filter(g => g.id !== groupId));
  };

  const updateColorGroupName = (groupId: string, value: string) => {
    setColorGroups(prev => prev.map(g => g.id === groupId ? { ...g, colorName: value } : g));
  };

  const handleColorImageChange = (groupId: string, e: React.ChangeEvent<HTMLInputElement>) => {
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
    setColorGroups(prev => prev.map(g => g.id === groupId ? {
      ...g,
      images: g.images.filter((_, i) => i !== imageIndex),
      imagePreviews: g.imagePreviews.filter((_, i) => i !== imageIndex)
    } : g));
  };

  const addSizeToGroup = (groupId: string) => {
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
    setColorGroups(prev => prev.map(g => g.id === groupId ? {
      ...g,
      sizes: g.sizes.map(s => s.id === sizeId ? { ...s, [field]: value } : s)
    } : g));
  };

  const removeSizeFromGroup = (groupId: string, sizeId: string) => {
    setColorGroups(prev => prev.map(g => g.id === groupId ? {
      ...g,
      sizes: g.sizes.filter(s => s.id !== sizeId)
    } : g));
  };

  // --- Submit Handler ---

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // --- 1. Validation Before Any Process ---
      if (!formData.categoryId) {
        throw new Error('กรุณาเลือกหมวดหมู่สินค้า');
      }
      if (!formData.basePrice || Number(formData.basePrice) <= 0) {
        throw new Error('กรุณาระบุราคาสินค้าให้ถูกต้อง');
      }
      if (colorGroups.length === 0) {
        throw new Error('กรุณาเพิ่มตัวเลือกสินค้าอย่างน้อย 1 รายการ');
      }

      for (const [gIdx, group] of colorGroups.entries()) {
        const groupLabel = `ตัวเลือกที่ ${gIdx + 1}`;
        if (!group.colorName.trim()) {
          throw new Error(`กรุณาระบุชื่อสีสำหรับ ${groupLabel}`);
        }
        if (group.images.length === 0) {
          throw new Error(`กรุณาเพิ่มรูปภาพสำหรับสี ${group.colorName || (gIdx + 1)} อย่างน้อย 1 รูป`);
        }
        if (group.sizes.length === 0) {
          throw new Error(`กรุณาเพิ่มขนาดสำหรับสี ${group.colorName || (gIdx + 1)} อย่างน้อย 1 ขนาด`);
        }
        for (const [sIdx, size] of group.sizes.entries()) {
          if (!size.size.trim()) {
            throw new Error(`กรุณาระบุขนาดสำหรับสี ${group.colorName || (gIdx + 1)} รายการที่ ${sIdx + 1}`);
          }
          if (size.stock === '' || Number(size.stock) < 0) {
            throw new Error(`กรุณาระบุจำนวนสต็อกให้ถูกต้องสำหรับสี ${group.colorName || (gIdx + 1)} ขนาด ${size.size || (sIdx + 1)}`);
          }
        }
      }

      // --- 2. Upload Images to R2 (Moved after validation) ---
      const uploadedImages: { imageUrl: string; color: string; sortOrder: number }[] = [];
      
      for (const group of colorGroups) {
        if (group.images && group.images.length > 0) {
          // Upload sequentially or in parallel? Parallel is faster.
          const uploadPromises = group.images.map(async (file, index) => {
            if (typeof file === 'string') return null; // Already a URL if edited (though not applicable here yet)
            
            const uploadFormData = new FormData();
            uploadFormData.append('file', file);
            
            const res = await fetch('/api/upload', {
              method: 'POST',
              body: uploadFormData,
              credentials: 'include',
            });
            
            if (!res.ok) {
              const errorData = await res.json().catch(() => ({}));
              throw new Error(`อัปโหลดรูปภาพ ${file.name} ไม่สำเร็จ: ${errorData.message || res.statusText}`);
            }
            const data = await res.json();
            return {
              imageUrl: data.url,
              color: group.colorName,
              sortOrder: index
            };
          });
          
          const results = await Promise.all(uploadPromises);
          results.forEach(res => {
            if (res) uploadedImages.push(res);
          });
        }
      }

      // --- 3. Prepare Payload ---
      const thData = {
        locale: 'th',
        name: formData.name_th,
        descriptionFeel: formData.descriptionFeel_th || '',
        descriptionSpecs: formData.descriptionSpecs_th || '',
        descriptionBenefits: formData.descriptionBenefits_th || '',
        descriptionCare: formData.descriptionCare_th || '',
      };

      const enData = {
        locale: 'en',
        name: formData.name_en,
        descriptionFeel: formData.descriptionFeel_en || '',
        descriptionSpecs: formData.descriptionSpecs_en || '',
        descriptionBenefits: formData.descriptionBenefits_en || '',
        descriptionCare: formData.descriptionCare_en || '',
      };

      const slug = (formData.name_en || formData.name_th).trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') || 'new-product-' + Date.now();

      const payload = {
        categoryId: Number(formData.categoryId),
        activityIds: formData.activityIds,
        slug,
        sku: colorGroups[0]?.sizes[0]?.sku || 'SKU-' + Date.now(),
        basePrice: Number(formData.basePrice) || 0,
        isActive: formData.status === 'PUBLISHED',
        status: formData.status,
        insoleThickness: formData.insoleThickness.toUpperCase(),
        translations: [thData, enData],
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

      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || data.error || 'เกิดข้อผิดพลาดในการบันทึกสินค้า');
      }

      router.push('/products');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <form onSubmit={handleSubmit} className="flex flex-col h-full font-['Anuphan',sans-serif] bg-[#f9fafb] min-h-screen">

        {/* Header */}
        {/* <div className="bg-white border-b border-[#e0e2e7] px-8 py-3 flex items-center justify-between sticky top-0 z-10 w-full">
          <div className="flex items-center gap-2">
            <h1 className="text-[20px] font-semibold text-[#070707]"></h1>
          </div>
          <div className="relative w-[209px]">
            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </div>
            <input 
              type="text" 
              placeholder="Search for something..." 
              className="w-full h-[32px] pl-[32px] pr-3 text-[14px] bg-white border border-[#e5e5e5] rounded-[8px] focus:outline-none focus:border-[#ffc627]"
            />
          </div>
        </div> */}

        {/* Content */}
        <div className="flex-1 p-[16px] overflow-y-auto w-full">
          <div className="w-full flex flex-col md:flex-row gap-[24px]">

            {/* Left Column */}
            <div className="flex-1 flex flex-col gap-[24px]">

              {/* ข้อมูลทั่วไป */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-[12px]">ข้อมูลทั่วไป</h2>
                <div className="flex flex-col gap-[20px]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium flex items-center gap-2">
                        <span>ชื่อสินค้า (ภาษาไทย)</span>
                        <span className="text-red-500 font-bold">*</span>
                      </label>
                      <input
                        type="text"
                        name="name_th"
                        value={formData.name_th}
                        onChange={handleInputChange}
                        placeholder="ชื่อภาษาไทย"
                        className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627]"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium flex items-center gap-2">
                        <span>Product Name (English)</span>
                        <span className="text-red-500 font-bold">*</span>
                      </label>
                      <input
                        type="text"
                        name="name_en"
                        value={formData.name_en}
                        onChange={handleInputChange}
                        placeholder="English Name"
                        className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627]"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">รายละเอียดสินค้า (ภาษาไทย)</label>
                      <textarea
                        name="descriptionFeel_th"
                        value={formData.descriptionFeel_th}
                        onChange={handleInputChange}
                        placeholder="รายละเอียดภาษาไทย..."
                        className="w-full h-[200px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627]"
                      />
                    </div>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a] font-medium">Product Description (English)</label>
                      <textarea
                        name="descriptionFeel_en"
                        value={formData.descriptionFeel_en}
                        onChange={handleInputChange}
                        placeholder="English description..."
                        className="w-full h-[200px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* สต็อกสินค้า และตัวเลือก แบบแบ่งตามสี */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <div className="flex justify-between items-center mb-[16px]">
                  <h2 className="text-[20px] font-semibold text-[#1a1c21]">ตัวเลือกสินค้า จำแนกตามสี</h2>
                  <button
                    type="button"
                    onClick={addColorGroup}
                    className="h-[36px] px-[12px] bg-white border border-[#ffc627] rounded-[8px] text-[16px] text-[#ffc627] font-semibold hover:bg-[#ffc627]/10 flex items-center gap-[6px] shadow-sm transition-colors"
                  >
                    + เพิ่มสีใหม่
                  </button>
                </div>

                <div className="flex flex-col gap-[24px]">
                  {colorGroups.map((group, groupIndex) => (
                    <div key={group.id} className="bg-white border border-[#e0e2e7] border-solid flex flex-col p-[24px] relative rounded-[8px] shadow-sm">
                      
                      <div className="flex items-center justify-between mb-[24px]">
                        <h3 className="font-['Anuphan',sans-serif] font-semibold text-[20px] text-[#1a1c21] uppercase">
                          สต็อกสินค้า {colorGroups.length > 1 && `(${groupIndex + 1})`}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeColorGroup(group.id)}
                          className="text-red-400 hover:text-red-600 transition p-1"
                          title="ลบสีนี้"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                        </button>
                      </div>

                      <div className="flex flex-col gap-[16px]">
                        {/* Color Name */}
                        <div className="flex flex-col md:flex-row gap-[24px] w-full">
                          <div className="flex flex-col gap-[4px] flex-1">
                            <label className="text-[16px] text-[#0a0a0a] font-normal flex items-center gap-1">
                              <span>ชื่อตัวเลือกสินค้า</span>
                              <span className="text-red-500 font-bold">*</span>
                            </label>
                            <input
                              type="text"
                              placeholder="ตั้งชื่อสี (เช่น Black, Cosmic Red)"
                              value={group.colorName}
                              onChange={(e) => updateColorGroupName(group.id, e.target.value)}
                              className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] transition-colors"
                              required
                            />
                          </div>
                          {/* If single size, rendering size next to color looks better to match Figma, but we handle dynamic sizes. 
                              So we map the first size here to keep the Figma grid, and other sizes below. Or keep it simple. */}
                          {group.sizes.length > 0 && (
                            <div className="flex flex-col gap-[4px] flex-1 relative">
                              <label className="text-[16px] text-[#0a0a0a] font-normal flex items-center gap-1">
                                <span>ขนาด</span>
                                <span className="text-red-500 font-bold">*</span>
                              </label>
                              <div className="relative">
                                <input
                                  type="text"
                                  placeholder="เช่น 42"
                                  value={group.sizes[0].size}
                                  onChange={(e) => updateSizeInGroup(group.id, group.sizes[0].id, 'size', e.target.value)}
                                  className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] transition-colors"
                                  required
                                />
                                {group.sizes.length > 1 && (
                                   <button type="button" onClick={() => removeSizeFromGroup(group.id, group.sizes[0].id)} className="absolute right-3 top-2 text-gray-400 hover:text-red-500">✕</button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Rest of the first size fields */}
                        {group.sizes.length > 0 && (
                          <div className="flex flex-col md:flex-row gap-[24px] w-full mt-2">
                            <div className="flex flex-col gap-[4px] flex-1">
                              <label className="text-[16px] text-[#0a0a0a] font-normal flex items-center gap-1">
                                <span>จำนวนสต็อก</span>
                                <span className="text-red-500 font-bold">*</span>
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={group.sizes[0].stock}
                                onChange={(e) => updateSizeInGroup(group.id, group.sizes[0].id, 'stock', e.target.value)}
                                className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] transition-colors"
                                required
                              />
                            </div>
                            <div className="flex flex-col gap-[4px] flex-1">
                              <label className="text-[16px] text-[#0a0a0a] font-normal">SKU</label>
                              <input
                                type="text"
                                placeholder="SKU-COLOR-SIZE"
                                value={group.sizes[0].sku}
                                onChange={(e) => updateSizeInGroup(group.id, group.sizes[0].id, 'sku', e.target.value)}
                                className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] transition-colors"
                              />
                            </div>
                            <div className="flex flex-col gap-[4px] flex-1">
                              <label className="text-[16px] text-[#0a0a0a] font-normal">Barcode</label>
                              <input
                                type="text"
                                value={group.sizes[0].barcode}
                                onChange={(e) => updateSizeInGroup(group.id, group.sizes[0].id, 'barcode', e.target.value)}
                                className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] transition-colors"
                              />
                            </div>
                          </div>
                        )}

                        {/* Subsequent sizes in the same color group if any */}
                        {group.sizes.slice(1).map((s) => (
                          <div key={s.id} className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-[16px]">
                            <div className="flex flex-col md:flex-row gap-[24px] w-full">
                              <div className="flex flex-col gap-[4px] flex-1 relative">
                                <label className="text-[16px] text-[#0a0a0a] font-normal flex items-center gap-1">
                                  <span>ขนาด</span>
                                  <span className="text-red-500 font-bold">*</span>
                                </label>
                                <div className="relative">
                                  <input
                                    type="text"
                                    placeholder="เช่น 42"
                                    value={s.size}
                                    onChange={(e) => updateSizeInGroup(group.id, s.id, 'size', e.target.value)}
                                    className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] transition-colors"
                                    required
                                  />
                                  <button type="button" onClick={() => removeSizeFromGroup(group.id, s.id)} className="absolute right-3 top-2 text-gray-400 hover:text-red-500">✕</button>
                                </div>
                              </div>
                              {/* Empty divs to maintain grid alignment visually if wanted, but simpler to just wrap tightly */}
                              <div className="hidden md:block flex-1"></div>
                            </div>
                            <div className="flex flex-col md:flex-row gap-[24px] w-full mt-2">
                              <div className="flex flex-col gap-[4px] flex-1">
                                <label className="text-[16px] text-[#0a0a0a] font-normal flex items-center gap-1">
                                  <span>จำนวนสต็อก</span>
                                  <span className="text-red-500 font-bold">*</span>
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  value={s.stock}
                                  onChange={(e) => updateSizeInGroup(group.id, s.id, 'stock', e.target.value)}
                                  className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] transition-colors"
                                  required
                                />
                              </div>
                              <div className="flex flex-col gap-[4px] flex-1">
                                <label className="text-[16px] text-[#0a0a0a] font-normal">SKU</label>
                                <input
                                  type="text"
                                  placeholder="SKU-COLOR-SIZE"
                                  value={s.sku}
                                  onChange={(e) => updateSizeInGroup(group.id, s.id, 'sku', e.target.value)}
                                  className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] transition-colors"
                                />
                              </div>
                              <div className="flex flex-col gap-[4px] flex-1">
                                <label className="text-[16px] text-[#0a0a0a] font-normal">Barcode</label>
                                <input
                                  type="text"
                                  value={s.barcode}
                                  onChange={(e) => updateSizeInGroup(group.id, s.id, 'barcode', e.target.value)}
                                  className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627] transition-colors"
                                />
                              </div>
                            </div>
                          </div>
                        ))}

                        <div className="flex justify-center md:justify-start w-full mt-2">
                           <button
                             type="button"
                             onClick={() => addSizeToGroup(group.id)}
                             className="bg-yellow-100/50 text-yellow-600 px-[16px] py-[8px] rounded-[8px] font-medium text-[14px] hover:bg-yellow-100 transition flex items-center gap-2"
                           >
                             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14m-7-7h14"/></svg> เพิ่มขนาดในสีนี้
                           </button>
                        </div>
                      </div>

                      <hr className="my-[32px] border-t border-[#e0e2e7]" />

                      {/* Media Area */}
                      <div className="flex flex-col mb-[16px]">
                        <h3 className="font-semibold text-[#1a1c21] text-[20px] uppercase mb-[4px]">สื่อ</h3>
                        <p className="font-medium text-[#4d5464] text-[14px] flex items-center gap-1">
                          <span>รูปภาพสินค้า</span>
                          <span className="text-red-500 font-bold">*</span>
                        </p>
                      </div>

                      <div 
                        className="bg-[#fafafa] border border-[#e0e2e7] border-dashed flex flex-col items-center justify-center py-[32px] px-[16px] rounded-[8px] w-full cursor-pointer hover:bg-gray-50 transition min-h-[160px]"
                        onClick={() => document.getElementById(`image-upload-${group.id}`)?.click()}
                      >
                        <div className="bg-[#fff9e9] rounded-full p-[12px] mb-[16px] border-[4px] border-[#fff9e9]">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffc627" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                        </div>
                        <div className="text-center text-[#0a0a0a] text-[14px] mb-[20px]">
                          <p className="font-medium text-[#1a1c21]">ลากไฟล์รูปภาพมาวาง หรือคลิกเพื่ออัปโหลด</p>
                          <p className="text-[#6b7280] text-[12px] mt-1">ขนาดไม่เกิน 2 MB สูงสุด 10 รายการ</p>
                        </div>
                        <div className="bg-[#ffc627] text-[#0a0a0a] rounded-[8px] px-[16px] py-[8px] flex items-center justify-center gap-[6px] text-[16px] hover:bg-yellow-500 transition font-medium">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14m-7-7h14"/></svg> 
                          เพิ่มรูปภาพ
                        </div>
                        <input
                          id={`image-upload-${group.id}`}
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleColorImageChange(group.id, e)}
                        />
                      </div>

                      {/* Image Thumbnails Previews */}
                      {group.imagePreviews.length > 0 && (
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4 mt-[24px]">
                          {group.imagePreviews.map((preview, iIndex) => (
                            <div key={iIndex} className="relative aspect-square border border-gray-200 rounded-lg overflow-hidden group/img">
                              <img src={preview} alt="preview" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); removeColorImage(group.id, iIndex); }}
                                className="absolute -top-2 -right-2 bg-black/60 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-500 opacity-0 group-hover/img:opacity-100 transition-opacity"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      
                    </div>
                  ))}

                  <div className="flex justify-start">
                    <button
                      type="button"
                      onClick={addColorGroup}
                      className="bg-[#ffc627] flex items-center justify-center px-[24px] h-[44px] rounded-[8px] text-[#0a0a0a] text-[16px] font-medium hover:bg-yellow-500 transition-colors w-min whitespace-nowrap gap-[8px]"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14m-7-7h14"/></svg>
                      เพิ่มตัวเลือกสินค้า
                    </button>
                  </div>
                </div>

              </div>

              {/* Accordion */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-[12px] uppercase">Accordion</h2>

                <div className="flex flex-col gap-[12px]">
                  {/* ตารางเทียบขนาด */}
                  <div className="flex flex-col gap-[4px]">
                    <p className="text-[16px] font-bold text-[#0a0a0a]">ตารางเทียบขนาด</p>
                    <div className="flex flex-col gap-[4px]">
                      <div className="flex flex-col gap-[4px]">
                        <label className="text-[16px] text-[#0a0a0a]">รูปภาพ</label>
                        <div className="h-[36px] px-[8px] flex items-center gap-[8px] border border-[#e5e5e5] rounded-[8px]">
                          <button type="button" className="h-[24px] px-[8px] border border-[#d4d4d4] rounded-full text-[14px]">
                            เลือกไฟล์
                          </button>
                          <span className="text-[16px] text-[#0a0a0a]">ยังไม่ได้เลือก</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-[4px]">
                        <label className="text-[16px] text-[#0a0a0a]">คำบรรยาย</label>
                        <textarea className="w-full h-[101px] p-[7px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627]" />
                      </div>
                    </div>
                  </div>

                  {/* ข้อมูลพื้นรองเท้า (Specs) */}
                  <div className="flex flex-col gap-[12px] py-[16px] border-b border-gray-100">
                    <p className="text-[16px] font-bold text-[#0a0a0a] flex items-center gap-2">
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
                       ข้อมูลพื้นรองเท้า (Specs)
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                      <div className="flex flex-col gap-[4px]">
                        <label className="text-[14px] text-[#4d5464] font-medium">ฉบับภาษาไทย</label>
                        <textarea
                          name="descriptionSpecs_th"
                          value={formData.descriptionSpecs_th}
                          onChange={handleInputChange}
                          className="w-full h-[101px] p-[12px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627] text-[14px]"
                        />
                      </div>
                      <div className="flex flex-col gap-[4px]">
                        <label className="text-[14px] text-[#4d5464] font-medium">English Version</label>
                        <textarea
                          name="descriptionSpecs_en"
                          value={formData.descriptionSpecs_en}
                          onChange={handleInputChange}
                          className="w-full h-[101px] p-[12px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627] text-[14px]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* การใช้งาน (Benefits) */}
                  <div className="flex flex-col gap-[12px] py-[16px] border-b border-gray-100">
                    <p className="text-[16px] font-bold text-[#0a0a0a] flex items-center gap-2">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 12 2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/></svg>
                      การใช้งาน (Benefits)
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                      <div className="flex flex-col gap-[4px]">
                        <label className="text-[14px] text-[#4d5464] font-medium">ฉบับภาษาไทย</label>
                        <textarea
                          name="descriptionBenefits_th"
                          value={formData.descriptionBenefits_th}
                          onChange={handleInputChange}
                          className="w-full h-[101px] p-[12px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627] text-[14px]"
                        />
                      </div>
                      <div className="flex flex-col gap-[4px]">
                        <label className="text-[14px] text-[#4d5464] font-medium">English Version</label>
                        <textarea
                          name="descriptionBenefits_en"
                          value={formData.descriptionBenefits_en}
                          onChange={handleInputChange}
                          className="w-full h-[101px] p-[12px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627] text-[14px]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* การทำความสะอาด (Care) */}
                  <div className="flex flex-col gap-[12px] py-[16px]">
                    <p className="text-[16px] font-bold text-[#0a0a0a] flex items-center gap-2">
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"/></svg>
                       การทำความสะอาด (Care)
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                      <div className="flex flex-col gap-[4px]">
                        <label className="text-[14px] text-[#4d5464] font-medium">ฉบับภาษาไทย</label>
                        <textarea
                          name="descriptionCare_th"
                          value={formData.descriptionCare_th}
                          onChange={handleInputChange}
                          className="w-full h-[101px] p-[12px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627] text-[14px]"
                        />
                      </div>
                      <div className="flex flex-col gap-[4px]">
                        <label className="text-[14px] text-[#4d5464] font-medium">English Version</label>
                        <textarea
                          name="descriptionCare_en"
                          value={formData.descriptionCare_en}
                          onChange={handleInputChange}
                          className="w-full h-[101px] p-[12px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627] text-[14px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ราคา */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-[12px]">ราคา</h2>
                <div className="flex flex-col gap-[12px]">
                  <div className="flex flex-col gap-[4px]">
                    <label className="text-[16px] text-[#0a0a0a] flex items-center gap-1">
                      <span>ราคาสินค้า</span>
                      <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="number"
                      name="basePrice"
                      min="0"
                      value={formData.basePrice}
                      onChange={handleInputChange}
                      className="w-full h-[36px] px-[12px] border border-[#e5e5e5] rounded-[8px] focus:outline-none focus:border-[#ffc627]"
                      required
                    />
                  </div>
                  <div className="flex gap-[12px]">
                    <div className="flex-1 flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a]">ประเภทส่วนลด</label>
                      <div className="relative">
                        <select
                          name="discountType"
                          value={formData.discountType}
                          onChange={handleInputChange}
                          className="w-full h-[36px] pl-[12px] pr-[32px] border border-[#e5e5e5] rounded-[8px] appearance-none focus:outline-none focus:border-[#ffc627] text-gray-500 bg-white"
                        >
                          <option value="">เลือกประเภท</option>
                          <option value="PERCENTAGE">เปอร์เซ็นต์</option>
                          <option value="FIXED_AMOUNT">จำนวนเงิน</option>
                        </select>
                        <ChevronDownIcon className="absolute right-[8px] top-[8px] w-4 h-4 text-gray-500 pointer-events-none" />
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a]">ส่วนลด</label>
                      <input
                        type="number"
                        name="discountAmount"
                        value={formData.discountAmount}
                        onChange={handleInputChange}
                        className="w-full h-[36px] px-[12px] border border-[#e5e5e5] rounded-[8px] focus:outline-none focus:border-[#ffc627]"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a]">วันที่เริ่ม-จบโปรโมชั่น</label>
                      <input
                        type="text"
                        name="promotionDateRange"
                        placeholder="01/12/2025 - 01/01/2026"
                        value={formData.promotionDateRange}
                        onChange={handleInputChange}
                        className="w-full h-[36px] px-[12px] border border-[#e5e5e5] rounded-[8px] focus:outline-none focus:border-[#ffc627]"
                      />
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column */}
            <div className="w-[264px] flex flex-col gap-[24px]">

              {/* ประเภทสินค้า */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-[12px] uppercase">ประเภทสินค้า</h2>
                <div className="flex flex-col gap-[4px]">
                  <label className="text-[16px] text-[#0a0a0a] flex items-center gap-1">
                    <span>หมวดหมู่สินค้า</span>
                    <span className="text-red-500 font-bold">*</span>
                  </label>
                  <div className="relative">
                    <select
                      name="categoryId"
                      value={formData.categoryId}
                      onChange={handleInputChange}
                      className="w-full h-[36px] pl-[12px] pr-[32px] border border-[#e5e5e5] rounded-[8px] appearance-none focus:outline-none focus:border-[#ffc627] bg-white text-[16px] text-[#0a0a0a]"
                      required
                    >
                      <option value="">-- เลือกหมวดหมู่ --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon className="absolute right-[8px] top-[8px] w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                  {categories.length === 0 && (
                    <p className="text-[13px] text-gray-400 mt-1">กำลังโหลดหมวดหมู่...</p>
                  )}
                </div>
              </div>


              {/* พื้นรองเท้า */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-[12px] uppercase">พื้นรองเท้า</h2>
                <div className="flex flex-col gap-[4px]">
                  <label className="text-[16px] text-[#0a0a0a]">ความหนาพื้นลองเท้า</label>
                  <div className="relative">
                    <select
                      name="insoleThickness"
                      value={formData.insoleThickness}
                      onChange={handleInputChange}
                      className="w-full h-[36px] pl-[12px] pr-[32px] border border-[#e5e5e5] rounded-[8px] appearance-none focus:outline-none focus:border-[#ffc627] text-gray-500 bg-white"
                    >
                      <option value="MAXIMUM">MAXIMUM</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="MODERATE">MODERATE</option>
                    </select>
                    <ChevronDownIcon className="absolute right-[8px] top-[8px] w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* หมวดหมู่ */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-[12px] uppercase">หมวดหมู่</h2>
                <div className="flex flex-col gap-[12px]">
                  <div className="flex flex-col gap-[4px]">
                    <label className="text-[16px] text-[#0a0a0a] flex items-center gap-1">
                      <span>หมวดหมู่สินค้า</span>
                      <span className="text-red-500 font-bold">*</span>
                    </label>
                    <div className="relative">
                      <select
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleInputChange}
                        className="w-full h-[36px] pl-[12px] pr-[32px] border border-[#e5e5e5] rounded-[8px] appearance-none focus:outline-none focus:border-[#ffc627] text-gray-500 bg-white"
                        required
                      >
                        <option value="">เลือกหมวดหมู่</option>
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                      <ChevronDownIcon className="absolute right-[8px] top-[8px] w-4 h-4 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-[4px]">
                    <label className="text-[16px] text-[#0a0a0a]">หมวดหมู่กิจกรรม</label>
                    <div className="relative">
                      <select 
                        name="activityIds"
                        className="w-full h-[36px] pl-[12px] pr-[32px] border border-[#e5e5e5] rounded-[8px] appearance-none focus:outline-none focus:border-[#ffc627] text-gray-500 bg-white"
                        value={formData.activityIds[0] || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData(prev => ({
                            ...prev,
                            activityIds: val ? [Number(val)] : []
                          }));
                        }}
                      >
                        <option value="">เลือกหมวดหมู่</option>
                        {activities.map(act => (
                          <option key={act.id} value={act.id}>{act.name}</option>
                        ))}
                      </select>
                      <ChevronDownIcon className="absolute right-[8px] top-[8px] w-4 h-4 text-gray-500 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* สถานะ */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <div className="flex justify-between items-center mb-[12px]">
                  <h2 className="text-[20px] font-semibold text-[#1a1c21] uppercase">สถานะ</h2>
                  <div className="bg-white border border-[#d4d4d4] rounded-[8px] px-2 py-1 flex items-center shadow-sm">
                    <span className="text-[14px]">
                      {formData.status === 'PUBLISHED' ? 'เผยแพร่แล้ว' : 
                       formData.status === 'OFFLINE' ? 'สินค้าออฟไลน์' : 'ฉบับร่าง'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-[4px]">
                  <label className="text-[16px] text-[#0a0a0a]">สถานะสินค้า</label>
                  <div className="relative">
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full h-[36px] pl-[12px] pr-[32px] border border-[#e5e5e5] rounded-[8px] appearance-none focus:outline-none focus:border-[#ffc627] text-gray-500 bg-white"
                    >
                      <option value="DRAFT">ฉบับร่าง</option>
                      <option value="PUBLISHED">เผยแพร่แล้ว</option>
                      <option value="OFFLINE">สินค้าออฟไลน์</option>
                    </select>
                    <ChevronDownIcon className="absolute right-[8px] top-[8px] w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-white border-t border-[#e0e2e7] p-[16px] flex justify-end items-center sticky bottom-0 z-10 w-full mt-auto">
          {error && <span className="text-red-500 text-sm my-auto mr-4">{error}</span>}
          <div className="flex gap-[8px]">
            <Link
              href="/products"
              className="px-[16px] h-[36px] flex items-center justify-center bg-white border border-[#d4d4d4] rounded-[8px] text-[16px] shadow-sm hover:bg-gray-50"
            >
              ยกเลิก
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-[16px] h-[36px] bg-[#ffc627] rounded-[8px] text-[16px] hover:bg-[#e6b223] transition-colors disabled:opacity-50"
            >
              {loading ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
