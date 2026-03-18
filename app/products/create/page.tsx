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
    name: '',
    descriptionFeel: '',
    descriptionSpecs: '',
    descriptionBenefits: '',
    descriptionCare: '',
    
    categoryId: '',
    activityIds: [] as number[],
    insoleThickness: 'MEDIUM',
    status: 'draft',
    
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
          fetch('/api/activities', { credentials: 'include' })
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
      const thData = {
          locale: 'th',
          name: formData.name,
          descriptionFeel: formData.descriptionFeel,
          descriptionSpecs: formData.descriptionSpecs,
          descriptionBenefits: formData.descriptionBenefits,
          descriptionCare: formData.descriptionCare,
      };
      
      const enData = {
          locale: 'en',
          name: formData.name, 
          descriptionFeel: formData.descriptionFeel,
          descriptionSpecs: formData.descriptionSpecs,
          descriptionBenefits: formData.descriptionBenefits,
          descriptionCare: formData.descriptionCare,
      };

      const slug = formData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') || 'new-product-' + Date.now();
      
      const payload = {
          categoryId: Number(formData.categoryId),
          activityIds: formData.activityIds,
          slug,
          sku: colorGroups[0]?.sizes[0]?.sku || 'SKU-' + Date.now(),
          basePrice: Number(formData.basePrice) || 0,
          isActive: formData.status === 'published',
          insoleThickness: formData.insoleThickness.toUpperCase(),
          translations: [thData, enData],
          variants: colorGroups.flatMap(group => 
            group.sizes.map(size => ({
              color: group.colorName,
              size: size.size,
              stockQuantity: Number(size.stock) || 0,
              variantSku: size.sku,
            }))
          )
      };

      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();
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
        <div className="bg-white border-b border-[#e0e2e7] px-8 py-3 flex items-center justify-between sticky top-0 z-10 w-full">
          <div className="flex items-center gap-2">
            <h1 className="text-[20px] font-semibold text-[#070707]">จัดการสินค้า</h1>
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
        </div>

        {/* Content */}
        <div className="flex-1 p-[16px] overflow-y-auto w-full">
          <div className="w-full flex flex-col md:flex-row gap-[24px]">
            
            {/* Left Column */}
            <div className="flex-1 flex flex-col gap-[24px]">
              
              {/* ข้อมูลทั่วไป */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-[12px]">ข้อมูลทั่วไป</h2>
                <div className="flex flex-col gap-[12px]">
                  <div className="flex flex-col gap-[4px]">
                    <label className="text-[16px] text-[#0a0a0a]">ชื่อสินค้า</label>
                    <input 
                      type="text" 
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] focus:outline-none focus:border-[#ffc627]"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-[4px]">
                    <label className="text-[16px] text-[#0a0a0a]">รายละเอียดสินค้า</label>
                    <textarea 
                      name="descriptionFeel"
                      value={formData.descriptionFeel}
                      onChange={handleInputChange}
                      className="w-full h-[200px] p-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[16px] resize-y focus:outline-none focus:border-[#ffc627]"
                    />
                  </div>
                </div>
              </div>

              {/* สต็อกสินค้าและตัวเลือกแบบแบ่งตามสี */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <div className="flex justify-between items-center mb-[16px]">
                  <h2 className="text-[20px] font-semibold text-[#1a1c21]">ตัวเลือกสินค้าจำแนกตามสี</h2>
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
                    <div key={group.id} className="border border-gray-200 rounded-[8px] bg-white shadow-sm overflow-hidden flex flex-col">
                      
                      {/* Header (Color Name) */}
                      <div className="bg-[#f9fafb] px-[16px] py-[12px] border-b border-gray-200 flex justify-between items-center">
                        <div className="flex items-center gap-[12px] flex-1">
                          <div className="w-[32px] h-[32px] rounded-full bg-[#ffc627] text-black flex items-center justify-center font-bold text-[14px]">
                            {groupIndex + 1}
                          </div>
                          <div className="flex flex-col w-[300px]">
                            <input 
                              type="text"
                              placeholder="ตั้งชื่อสี (เช่น Black, Cosmic Red)"
                              value={group.colorName}
                              onChange={(e) => updateColorGroupName(group.id, e.target.value)}
                              className="w-full h-[36px] px-[12px] bg-white border border-[#e5e5e5] rounded-[8px] text-[14px] font-medium focus:outline-none focus:border-[#ffc627]"
                            />
                          </div>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => removeColorGroup(group.id)}
                          className="text-red-400 hover:text-red-600 p-2"
                          title="ลบสีนี้"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                        </button>
                      </div>

                      {/* Content inside color group */}
                      <div className="p-[16px] flex flex-col md:flex-row gap-[24px]">
                        
                        {/* Media Section */}
                        <div className="flex flex-col md:w-[260px] shrink-0">
                          <h3 className="text-[16px] font-semibold text-[#1a1c21] mb-[4px]">สื่อเฉพาะสีนี้</h3>
                          <p className="text-[12px] text-gray-500 mb-3">รูปภาพสินค้าของสี {group.colorName || '...'}</p>
                          <div 
                            className="bg-[#fafafa] border border-dashed border-[#e0e2e7] rounded-[8px] flex flex-col items-center justify-center py-[24px] px-[12px] cursor-pointer hover:bg-gray-50 mb-3 transition"
                            onClick={() => document.getElementById(`image-upload-${group.id}`)?.click()}
                          >
                            <div className="text-2xl mb-1 mt-1 opacity-70">📸</div>
                            <p className="text-[12px] text-[#0a0a0a] text-center mb-1">เพิ่มรูปภาพ</p>
                            <p className="text-[10px] text-gray-500 text-center">ขนาดไม่เกิน 2 MB</p>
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
                            <div className="grid grid-cols-3 gap-2">
                              {group.imagePreviews.map((preview, iIndex) => (
                                <div key={iIndex} className="relative aspect-square border border-gray-200 rounded-md overflow-hidden">
                                  <img src={preview} alt="preview" className="w-full h-full object-cover" />
                                  <button
                                    type="button"
                                    onClick={() => removeColorImage(group.id, iIndex)}
                                    className="absolute -top-1 -right-1 bg-black/60 text-white rounded-full w-[18px] h-[18px] flex items-center justify-center text-[10px] hover:bg-red-500"
                                  >
                                    ×
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Sizes Section for this Color */}
                        <div className="flex-1 flex flex-col">
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-[16px] font-semibold text-[#1a1c21]">ไซส์ที่วางจำหน่าย (สำหรับสีนี้)</h3>
                            <button 
                              type="button" 
                              onClick={() => addSizeToGroup(group.id)}
                              className="text-[#fe9a00] font-bold text-[14px] hover:underline"
                            >
                              + เพิ่มไซส์ใหม่
                            </button>
                          </div>
                          
                          <div className="border border-[#e0e2e7] rounded-[8px] overflow-hidden">
                            <table className="w-full text-left">
                              <thead className="bg-[#f9fafb] text-[12px] text-gray-500 uppercase font-medium">
                                <tr>
                                  <th className="px-4 py-3">ไซส์</th>
                                  <th className="px-4 py-3">Variant SKU</th>
                                  <th className="px-4 py-3">Barcode</th>
                                  <th className="px-4 py-3">สต็อก</th>
                                  <th className="px-4 py-3 w-[40px]"></th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#e0e2e7]">
                                {group.sizes.map((s) => (
                                  <tr key={s.id} className="bg-white">
                                    <td className="px-4 py-2">
                                      <input 
                                        type="text"
                                        placeholder="เช่น 42"
                                        value={s.size}
                                        onChange={(e) => updateSizeInGroup(group.id, s.id, 'size', e.target.value)}
                                        className="w-full h-[32px] px-[8px] border border-transparent hover:border-[#e5e5e5] focus:border-[#ffc627] rounded-[6px] text-[14px] focus:outline-none transition-all"
                                      />
                                    </td>
                                    <td className="px-4 py-2">
                                      <input 
                                        type="text"
                                        placeholder="SKU-COLOR-SIZE"
                                        value={s.sku}
                                        onChange={(e) => updateSizeInGroup(group.id, s.id, 'sku', e.target.value)}
                                        className="w-full h-[32px] px-[8px] border border-transparent hover:border-[#e5e5e5] focus:border-[#ffc627] rounded-[6px] text-[14px] focus:outline-none transition-all"
                                      />
                                    </td>
                                    <td className="px-4 py-2">
                                      <input 
                                        type="text"
                                        value={s.barcode}
                                        onChange={(e) => updateSizeInGroup(group.id, s.id, 'barcode', e.target.value)}
                                        className="w-full h-[32px] px-[8px] border border-transparent hover:border-[#e5e5e5] focus:border-[#ffc627] rounded-[6px] text-[14px] focus:outline-none transition-all"
                                      />
                                    </td>
                                    <td className="px-4 py-2">
                                      <input 
                                        type="number"
                                        value={s.stock}
                                        onChange={(e) => updateSizeInGroup(group.id, s.id, 'stock', e.target.value)}
                                        className="w-full h-[32px] px-[8px] border border-transparent hover:border-[#e5e5e5] focus:border-[#ffc627] rounded-[6px] text-[14px] focus:outline-none transition-all max-w-[80px]"
                                      />
                                    </td>
                                    <td className="px-4 py-2 text-right">
                                      {group.sizes.length > 1 && (
                                        <button 
                                          type="button" 
                                          onClick={() => removeSizeFromGroup(group.id, s.id)}
                                          className="text-gray-400 hover:text-red-500 transition"
                                        >
                                          <TrashIcon size={16} />
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                      </div>
                    </div>
                  ))}
                  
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

                  {/* ข้อมูลพื้นรองเท้า */}
                  <div className="flex flex-col gap-[4px]">
                    <p className="text-[16px] font-bold text-[#0a0a0a]">ข้อมูลพื้นรองเท้า</p>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a]">คำบรรยาย</label>
                      <textarea 
                        name="descriptionSpecs"
                        value={formData.descriptionSpecs}
                        onChange={handleInputChange}
                        className="w-full h-[101px] p-[7px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627]" 
                      />
                    </div>
                  </div>

                  {/* การใช้งาน */}
                  <div className="flex flex-col gap-[4px]">
                    <p className="text-[16px] font-bold text-[#0a0a0a]">การใช้งาน</p>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a]">คำบรรยาย</label>
                      <textarea 
                        name="descriptionBenefits"
                        value={formData.descriptionBenefits}
                        onChange={handleInputChange}
                        className="w-full h-[101px] p-[7px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627]" 
                      />
                    </div>
                  </div>

                  {/* การทำความสะอาด */}
                  <div className="flex flex-col gap-[4px]">
                    <p className="text-[16px] font-bold text-[#0a0a0a]">การทำความสะอาด</p>
                    <div className="flex flex-col gap-[4px]">
                      <label className="text-[16px] text-[#0a0a0a]">คำบรรยาย</label>
                      <textarea 
                        name="descriptionCare"
                        value={formData.descriptionCare}
                        onChange={handleInputChange}
                        className="w-full h-[101px] p-[7px] border border-[#e5e5e5] rounded-[8px] resize-y focus:outline-none focus:border-[#ffc627]" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ราคา */}
              <div className="bg-white border border-[#e0e2e7] rounded-[8px] p-[24px] shadow-[0px_1.5px_2px_0px_rgba(16,24,40,0.1)]">
                <h2 className="text-[20px] font-semibold text-[#1a1c21] mb-[12px]">ราคา</h2>
                <div className="flex flex-col gap-[12px]">
                  <div className="flex flex-col gap-[4px]">
                    <label className="text-[16px] text-[#0a0a0a]">ราคาสินค้า</label>
                    <input 
                      type="number"
                      name="basePrice"
                      value={formData.basePrice}
                      onChange={handleInputChange}
                      className="w-full h-[36px] px-[12px] border border-[#e5e5e5] rounded-[8px] focus:outline-none focus:border-[#ffc627]"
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
                  <label className="text-[16px] text-[#0a0a0a]">ประเภทสินค้า</label>
                  <div className="relative">
                    <select className="w-full h-[36px] pl-[12px] pr-[32px] border border-[#e5e5e5] rounded-[8px] appearance-none focus:outline-none focus:border-[#ffc627] text-gray-500 bg-white">
                      <option value="">เลือกประเภทสินค้า</option>
                    </select>
                    <ChevronDownIcon className="absolute right-[8px] top-[8px] w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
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
                    <label className="text-[16px] text-[#0a0a0a]">หมวดหมู่สินค้า</label>
                    <div className="relative">
                      <select 
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleInputChange}
                        className="w-full h-[36px] pl-[12px] pr-[32px] border border-[#e5e5e5] rounded-[8px] appearance-none focus:outline-none focus:border-[#ffc627] text-gray-500 bg-white"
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
                      <select className="w-full h-[36px] pl-[12px] pr-[32px] border border-[#e5e5e5] rounded-[8px] appearance-none focus:outline-none focus:border-[#ffc627] text-gray-500 bg-white">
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
                    <span className="text-[14px]">{formData.status === 'published' ? 'เผยแพร่' : 'ฉบับร่าง'}</span>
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
                      <option value="draft">ฉบับร่าง</option>
                      <option value="published">เผยแพร่</option>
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
