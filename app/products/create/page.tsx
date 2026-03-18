'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import { ChevronDownIcon, CalendarIcon } from '../../components/icons';
import Link from 'next/link';

interface Category {
  id: number;
  name: string;
}

interface Activity {
  id: number;
  name: string;
}

interface Translation {
  locale: string;
  name: string;
  descriptionFeel: string;
  descriptionSpecs: string;
  descriptionBenefits: string;
  descriptionCare: string;
}

interface VariantSize {
  id: string;
  size: string;
  sku: string;
  stock: number;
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
  const [activeTab, setActiveTab] = useState<'th' | 'en'>('th');

  // Master data
  const [categories, setCategories] = useState<Category[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    categoryId: '',
    activityIds: [] as number[],
    slug: '',
    sku: '',
    basePrice: '',
    isActive: true,
    status: 'draft', // draft, published
    insoleThickness: 'MODERATE' as 'MAXIMUM' | 'MEDIUM' | 'MODERATE',
  });

  const [thData, setThData] = useState<Translation>({
    locale: 'th',
    name: '',
    descriptionFeel: '',
    descriptionSpecs: '',
    descriptionBenefits: '',
    descriptionCare: '',
  });

  const [enData, setEnData] = useState<Translation>({
    locale: 'en',
    name: '',
    descriptionFeel: '',
    descriptionSpecs: '',
    descriptionBenefits: '',
    descriptionCare: '',
  });

  const [colorGroups, setColorGroups] = useState<ColorGroup[]>([
    { 
      id: '1', 
      colorName: '', 
      images: [], 
      imagePreviews: [], 
      sizes: [{ id: 's1', size: '', sku: '', stock: 0 }] 
    }
  ]);

  const [globalImages, setGlobalImages] = useState<File[]>([]);
  const [globalImagePreviews, setGlobalImagePreviews] = useState<string[]>([]);

  // Size Chart State
  const [sizeChartFiles, setSizeChartFiles] = useState<{[key: string]: File | null}>({ th: null, en: null });
  const [sizeChartPreviews, setSizeChartPreviews] = useState<{[key: string]: string | null}>({ th: null, en: null });

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
        const [catRes, actRes] = await Promise.all([
          fetch(`${basePath}/api/categories`, { credentials: 'include' }),
          fetch(`${basePath}/api/activities`, { credentials: 'include' })
        ]);
        
        if (catRes.ok) {
          const data = await catRes.json();
          setCategories(data.data || []);
        }
        
        // Mock activities if API doesn't exist or return empty
        if (actRes.ok) {
          const data = await actRes.json();
          setActivities(data.data || []);
        } else {
            // Some default activities for UI demo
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

  const handleTranslationChange = (locale: 'th' | 'en', field: keyof Translation, value: string) => {
    if (locale === 'th') {
      setThData(prev => ({ ...prev, [field]: value }));
    } else {
      setEnData(prev => {
        const newData = { ...prev, [field]: value };
        // Auto-generate slug from English name
        if (field === 'name') {
            const currentSlug = formData.slug;
            const generatedOldSlug = prev.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
            if (!currentSlug || currentSlug === generatedOldSlug) {
                setFormData(prevForm => ({
                    ...prevForm,
                    slug: value.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')
                }));
            }
        }
        return newData;
      });
    }
  };

  const handleGlobalImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setGlobalImages(prev => [...prev, ...newFiles]);
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setGlobalImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeGlobalImage = (index: number) => {
    setGlobalImages(prev => prev.filter((_, i) => i !== index));
    setGlobalImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const addColorGroup = () => {
    setColorGroups(prev => [...prev, {
      id: Date.now().toString(),
      colorName: '',
      images: [],
      imagePreviews: [],
      sizes: [{ id: Date.now().toString() + 's', size: '', sku: '', stock: 0 }]
    }]);
  };

  const updateColorGroupName = (groupId: string, name: string) => {
    setColorGroups(prev => prev.map(g => g.id === groupId ? { ...g, colorName: name } : g));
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
      sizes: [...g.sizes, { id: Date.now().toString(), size: '', sku: '', stock: 0 }]
    } : g));
  };

  const updateSizeInGroup = (groupId: string, sizeId: string, field: keyof VariantSize, value: string | number) => {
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

  const removeColorGroup = (groupId: string) => {
    setColorGroups(prev => prev.filter(g => g.id !== groupId));
  };

  const handleSizeChartChange = (locale: 'th' | 'en', e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSizeChartFiles(prev => ({ ...prev, [locale]: file }));
      setSizeChartPreviews(prev => ({ ...prev, [locale]: URL.createObjectURL(file) }));
    }
  };

  const removeSizeChart = (locale: 'th' | 'en') => {
    setSizeChartFiles(prev => ({ ...prev, [locale]: null }));
    setSizeChartPreviews(prev => ({ ...prev, [locale]: null }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // In a real app, complex form data with images would use FormData or multiple requests
      // For this demo, we'll follow the existing API structure
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
      const response = await fetch(`${basePath}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          categoryId: Number(formData.categoryId),
          activityIds: formData.activityIds,
          slug: formData.slug,
          sku: formData.sku,
          basePrice: Number(formData.basePrice),
          isActive: formData.isActive,
          insoleThickness: formData.insoleThickness,
          translations: [thData, enData],
          variants: colorGroups.flatMap(group => 
            group.sizes.map(size => ({
              color: group.colorName,
              size: size.size,
              sku: size.sku,
              stock: size.stock,
            }))
          ),
          // Note: Images will handle separately in actual implementation (multipart/form-data)
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'เกิดข้อผิดพลาดในการบันทึกสินค้า');
      }

      router.push('/products');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <form onSubmit={handleSubmit} className="flex flex-col h-full font-['Anuphan',sans-serif] bg-[#f9fafb]">
        {/* Header */}
        <div className="bg-white border-b border-[#e0e2e7] px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <Link href="/products" className="text-gray-500 hover:text-gray-700">
              <span className="text-2xl">←</span>
            </Link>
            <h1 className="text-xl font-bold text-[#070707] uppercase tracking-wide">จัดการสินค้า / เพิ่มสินค้าใหม่</h1>
          </div>
        </div>

        {/* Form Body */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Language Tabs */}
              <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setActiveTab('th')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'th' ? 'bg-white shadow text-[#070707]' : 'text-gray-500'}`}
                >
                  ไทย
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('en')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'en' ? 'bg-white shadow text-[#070707]' : 'text-gray-500'}`}
                >
                  English
                </button>
              </div>

              {/* General Information Card */}
              <div className="bg-white border border-[#e0e2e7] rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#1a1c21] uppercase mb-6">ข้อมูลทั่วไป</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">ชื่อสินค้า</label>
                    <input
                      type="text"
                      value={activeTab === 'th' ? thData.name : enData.name}
                      onChange={(e) => handleTranslationChange(activeTab, 'name', e.target.value)}
                      className="w-full h-11 px-4 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627]"
                      placeholder={activeTab === 'th' ? "เช่น V-Train 2.0 Men's" : "e.g. V-Train 2.0 Men's"}
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">รายละเอียดสินค้า (Feel & Comfort)</label>
                    <textarea
                      rows={4}
                      value={activeTab === 'th' ? thData.descriptionFeel : enData.descriptionFeel}
                      onChange={(e) => handleTranslationChange(activeTab, 'descriptionFeel', e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627]"
                      placeholder="ความรู้สึกเมื่อสวมใส่..."
                    />
                  </div>
                </div>
              </div>

              {/* Media Card (Global Images) */}
              <div className="bg-white border border-[#e0e2e7] rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-[#1a1c21] uppercase">รูปภาพหลัก (Showcase Media)</h2>
                  <span className="text-[12px] text-gray-500">รูปภาพรวมสินค้าที่ไม่ได้จำแนกตามสี</span>
                </div>
                <div 
                  className="border-2 border-dashed border-[#e0e2e7] rounded-xl p-10 flex flex-col items-center justify-center bg-[#fafafa] hover:bg-gray-50 transition-all cursor-pointer group"
                  onClick={() => document.getElementById('global-image-upload')?.click()}
                >
                  <div className="w-14 h-14 bg-[#fff9e9] rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22" fill="none">
                        <path d="M6.125 9.04167C7.0915 9.04167 7.875 8.25817 7.875 7.29167C7.875 6.32517 7.0915 5.54167 6.125 5.54167C5.1585 5.54167 4.375 6.32517 4.375 7.29167C4.375 8.25817 5.1585 9.04167 6.125 9.04167Z" fill="#FFC627"/>
                        <path fillRule="evenodd" clipRule="evenodd" d="M3.5 0C1.567 0 0 1.567 0 3.5V18.0833C0 20.0163 1.567 21.5833 3.5 21.5833H18.0833C20.0163 21.5833 21.5833 20.0163 21.5833 18.0833V3.5C21.5833 1.567 20.0163 0 18.0833 0H3.5ZM18.0833 2.33333H3.5C2.85567 2.33333 2.33333 2.85567 2.33333 3.5V12.5628L5.24857 10.7688C5.44257 10.6495 5.68832 10.6539 5.87786 10.7803L8.98919 12.8545L13.9336 9.00888C14.1442 8.84504 14.4392 8.84504 14.6498 9.00888L19.25 12.5868V3.5C19.25 2.85567 18.7277 2.33333 18.0833 2.33333ZM2.33333 18.0833V15.3026L5.51652 13.3437L9.09421 15.7288L14.2917 11.6863L19.25 15.5428V18.0833C19.25 18.7277 18.7277 19.25 18.0833 19.25H3.5C2.85567 19.25 2.33333 18.7277 2.33333 18.0833Z" fill="#FFC627"/>
                    </svg>
                  </div>
                  <p className="text-[14px] text-[#0a0a0a] font-normal mb-1">ลากไฟล์รูปภาพหลักมาวาง หรือคลิกเพื่ออัปโหลด</p>
                  <button type="button" className="mt-5 px-5 py-2.5 bg-[#ffc627] rounded-lg text-[16px] font-normal text-[#0a0a0a] shadow-sm hover:bg-[#e6b223] transition-colors">
                    เพิ่มรูปภาพหลัก
                  </button>
                  <input
                    id="global-image-upload"
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleGlobalImageChange}
                  />
                </div>

                {globalImagePreviews.length > 0 && (
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-4 mt-6">
                    {globalImagePreviews.map((preview, index) => (
                      <div key={index} className="relative aspect-square group">
                        <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-lg border border-[#e0e2e7]" />
                        <button
                          type="button"
                          onClick={() => removeGlobalImage(index)}
                          className="absolute -top-1.5 -right-1.5 bg-white border border-[#e0e2e7] text-[#070707] rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md hover:bg-red-50 hover:text-red-500 transition-all"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Accordion Sections (Descriptions) */}
              <div className="bg-white border border-[#e0e2e7] rounded-xl p-6 shadow-sm space-y-6">
                <div>
                  <h3 className="text-md font-bold text-[#101828] mb-1">ตารางเทียบขนาด (Size Chart)</h3>
                  <p className="text-xs text-gray-500 mb-3">อัปโหลดรูปภาพตารางขนาดสำหรับภาษานี้</p>
                  
                  <div className="relative group/chart">
                    {sizeChartPreviews[activeTab] ? (
                      <div className="relative w-full aspect-[16/9] max-h-[300px] border border-[#e0e2e7] rounded-xl overflow-hidden group">
                        <img src={sizeChartPreviews[activeTab]!} alt="Size Chart" className="w-full h-full object-contain bg-gray-50" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                           <button
                             type="button"
                             onClick={() => document.getElementById(`size-chart-upload-${activeTab}`)?.click()}
                             className="px-4 py-2 bg-white rounded-lg text-xs font-bold shadow-sm"
                           >
                             เปลี่ยนรูป
                           </button>
                           <button
                             type="button"
                             onClick={() => removeSizeChart(activeTab)}
                             className="px-4 py-2 bg-red-500 text-white rounded-lg text-xs font-bold shadow-sm"
                           >
                             ลบรูปภาพ
                           </button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        onClick={() => document.getElementById(`size-chart-upload-${activeTab}`)?.click()}
                        className="w-full aspect-[16/9] border-2 border-dashed border-[#e0e2e7] rounded-xl flex flex-col items-center justify-center bg-[#fafafa] hover:bg-gray-100 transition-all cursor-pointer"
                      >
                         <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 mb-2">
                           <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                           <circle cx="9" cy="9" r="2"/>
                           <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
                         </svg>
                         <p className="text-xs font-medium text-gray-500">คลิกเพื่ออัปโหลดรูปภาพตารางขนาด</p>
                      </div>
                    )}
                    <input
                      id={`size-chart-upload-${activeTab}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleSizeChartChange(activeTab, e)}
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-md font-bold text-[#101828] mb-1">ข้อมูลพื้นรองเท้า (Insole Info)</h3>
                  <p className="text-xs text-gray-500 mb-3">รายละเอียดเกี่ยวกับเทคโนโลยีพื้นรองเท้า</p>
                  <textarea
                    rows={2}
                    value={activeTab === 'th' ? thData.descriptionSpecs : enData.descriptionSpecs}
                    onChange={(e) => handleTranslationChange(activeTab, 'descriptionSpecs', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627] text-sm"
                    placeholder="สเปคสินค้า วัสดุ เทคโนโลยี..."
                  />
                </div>

                <div>
                  <h3 className="text-md font-bold text-[#101828] mb-1">การใช้งาน (Usage)</h3>
                  <p className="text-xs text-gray-500 mb-3">คำแนะนำการใช้งานในกิจกรรมต่างๆ</p>
                  <textarea
                    rows={2}
                    value={activeTab === 'th' ? thData.descriptionBenefits : enData.descriptionBenefits}
                    onChange={(e) => handleTranslationChange(activeTab, 'descriptionBenefits', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627] text-sm"
                    placeholder="เหมาะสำหรับการวิ่งแบบไหน ประโยชน์เด่น..."
                  />
                </div>

                <div>
                  <h3 className="text-md font-bold text-[#101828] mb-1">การทำความสะอาด (Care)</h3>
                  <p className="text-xs text-gray-500 mb-3">วิธีดูแลรักษาเพื่ออายุการใช้งานที่ยาวนาน</p>
                  <textarea
                    rows={2}
                    value={activeTab === 'th' ? thData.descriptionCare : enData.descriptionCare}
                    onChange={(e) => handleTranslationChange(activeTab, 'descriptionCare', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627] text-sm"
                    placeholder="วิธีทำความสะอาด..."
                  />
                </div>
              </div>

              {/* Pricing & Inventory */}
              <div className="bg-white border border-[#e0e2e7] rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#1a1c21] uppercase mb-6">ราคาและสต็อก</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">ราคาสินค้า (บาท)</label>
                    <input
                      type="number"
                      name="basePrice"
                      value={formData.basePrice}
                      onChange={handleInputChange}
                      className="w-full h-11 px-4 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627]"
                      placeholder="6200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">SKU หลัก</label>
                    <input
                      type="text"
                      name="sku"
                      value={formData.sku}
                      onChange={handleInputChange}
                      className="w-full h-11 px-4 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627]"
                      placeholder="VT2-BASE-BLK"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Slug (URL)</label>
                    <input
                      type="text"
                      name="slug"
                      value={formData.slug}
                      onChange={handleInputChange}
                      className="w-full h-11 px-4 rounded-lg border border-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627]"
                      placeholder="v-train-2-mens"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">ความหนาพื้นรองเท้า (Insole Thickness)</label>
                    <div className="grid grid-cols-3 gap-3">
                      {['MAXIMUM', 'MEDIUM', 'MODERATE'].map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, insoleThickness: size as any }))}
                          className={`h-11 rounded-lg border text-sm font-medium transition-all ${
                            formData.insoleThickness === size 
                              ? 'bg-[#ffc627] border-[#ffc627] text-[#0a0a0a]' 
                              : 'bg-white border-[#e5e5e5] text-gray-500 hover:border-[#ffc627]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Variants Section (Grouped by Color) */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#1a1c21] uppercase">ตัวเลือกสินค้าจำแนกตามสี (Color Variants)</h2>
                  <button
                    type="button"
                    onClick={addColorGroup}
                    className="px-4 py-2 bg-white border border-[#fe9a00] rounded-lg text-sm font-bold text-[#fe9a00] hover:bg-[#fe9a00]/5 transition-all"
                  >
                    + เพิ่มสีใหม่
                  </button>
                </div>

                {colorGroups.map((group, gIndex) => (
                  <div key={group.id} className="bg-white border border-[#e0e2e7] rounded-xl overflow-hidden shadow-sm">
                    {/* Header: Color Name */}
                    <div className="bg-[#fafafa] px-6 py-4 border-b border-[#e0e2e7] flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-8 h-8 rounded-full bg-[#ffc627] flex items-center justify-center text-xs font-bold text-[#0a0a0a]">
                          {gIndex + 1}
                        </div>
                        <div className="flex-1 max-w-xs">
                          <input
                            type="text"
                            value={group.colorName}
                            onChange={(e) => updateColorGroupName(group.id, e.target.value)}
                            placeholder="ระบุสี (เช่น Black, Cosmic Red)"
                            className="w-full h-10 px-3 bg-white border border-[#e5e5e5] rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#ffc627] font-medium"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeColorGroup(group.id)}
                        className="text-red-400 hover:text-red-600 p-2 transition-colors"
                        title="ลบสีนี้"
                      >
                         <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                      </button>
                    </div>

                    <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                      {/* Left: Color Specific Media */}
                      <div className="md:col-span-4 space-y-3">
                        <label className="block text-sm font-medium text-gray-700">รูปถ่ายสินค้าสำหรับสีนี้</label>
                        <div 
                          className="aspect-square border-2 border-dashed border-[#e0e2e7] rounded-xl flex flex-col items-center justify-center bg-[#fafafa] hover:bg-gray-100 transition-all cursor-pointer group"
                          onClick={() => document.getElementById(`color-upload-${group.id}`)?.click()}
                        >
                           <span className="text-xl mb-1 group-hover:scale-110 transition-transform">📷</span>
                           <p className="text-[11px] text-gray-500 font-medium">เพิ่มรูปสี {group.colorName || '...'}</p>
                           <input
                            id={`color-upload-${group.id}`}
                            type="file"
                            multiple
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleColorImageChange(group.id, e)}
                          />
                        </div>
                        
                        {group.imagePreviews.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 py-2">
                            {group.imagePreviews.map((preview, iIndex) => (
                              <div key={iIndex} className="relative aspect-square">
                                <img src={preview} className="w-full h-full object-cover rounded-lg border border-[#e0e2e7]" />
                                <button
                                  type="button"
                                  onClick={() => removeColorImage(group.id, iIndex)}
                                  className="absolute -top-1 -right-1 bg-black/50 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px]"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Right: Sizes & Stock */}
                      <div className="md:col-span-8 space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="block text-sm font-medium text-gray-700">ไซส์ที่วางจำหน่าย</label>
                          <button
                            type="button"
                            onClick={() => addSizeToGroup(group.id)}
                            className="text-xs font-bold text-[#fe9a00] hover:underline"
                          >
                            + เพิ่มไซส์
                          </button>
                        </div>

                        <div className="border border-[#e0e2e7] rounded-xl overflow-hidden">
                          <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 text-[11px] uppercase tracking-wider">
                              <tr>
                                <th className="px-4 py-3 font-semibold">ไซส์</th>
                                <th className="px-4 py-3 font-semibold">Variant SKU</th>
                                <th className="px-4 py-3 font-semibold">สต็อก</th>
                                <th className="px-4 py-3 font-semibold w-10"></th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#e0e2e7]">
                              {group.sizes.map((s) => (
                                <tr key={s.id}>
                                  <td className="px-4 py-2">
                                    <input
                                      type="text"
                                      value={s.size}
                                      onChange={(e) => updateSizeInGroup(group.id, s.id, 'size', e.target.value)}
                                      placeholder="เช่น 42"
                                      className="w-full h-8 px-2 border border-transparent hover:border-[#e5e5e5] focus:border-[#ffc627] rounded transition-all focus:outline-none"
                                    />
                                  </td>
                                  <td className="px-4 py-2">
                                    <input
                                      type="text"
                                      value={s.sku}
                                      onChange={(e) => updateSizeInGroup(group.id, s.id, 'sku', e.target.value)}
                                      placeholder="SKU-COLOR-SIZE"
                                      className="w-full h-8 px-2 border border-transparent hover:border-[#e5e5e5] focus:border-[#ffc627] rounded transition-all focus:outline-none"
                                    />
                                  </td>
                                  <td className="px-4 py-2">
                                    <input
                                      type="number"
                                      value={s.stock}
                                      onChange={(e) => updateSizeInGroup(group.id, s.id, 'stock', Number(e.target.value))}
                                      className="w-20 h-8 px-2 border border-transparent hover:border-[#e5e5e5] focus:border-[#ffc627] rounded transition-all focus:outline-none"
                                    />
                                  </td>
                                  <td className="px-4 py-2 text-right">
                                    <button
                                      type="button"
                                      onClick={() => removeSizeFromGroup(group.id, s.id)}
                                      className="text-gray-400 hover:text-red-500 transition-colors"
                                    >
                                      ×
                                    </button>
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

            {/* Right Column */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Category Card */}
              <div className="bg-white border border-[#e0e2e7] rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#1a1c21] uppercase mb-6">หมวดหมู่</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">หมวดหมู่หลัก</label>
                    <div className="relative">
                      <select
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleInputChange}
                        className="w-full h-11 px-4 pr-10 rounded-lg border border-[#e5e5e5] appearance-none focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627] bg-white"
                        required
                      >
                        <option value="">เลือกหมวดหมู่</option>
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                      <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">หมวดหมู่กิจกรรม</label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                       {activities.map(act => (
                         <label key={act.id} className="flex items-center gap-2 p-2 border border-[#e5e5e5] rounded-lg cursor-pointer hover:bg-gray-50 transition-all">
                            <input 
                              type="checkbox" 
                              checked={formData.activityIds.includes(act.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setFormData(prev => ({ ...prev, activityIds: [...prev.activityIds, act.id] }));
                                } else {
                                  setFormData(prev => ({ ...prev, activityIds: prev.activityIds.filter(id => id !== act.id) }));
                                }
                              }}
                              className="rounded border-gray-300 text-[#ffc627] focus:ring-[#ffc627]"
                            />
                            <span className="text-sm text-gray-700">{act.name}</span>
                         </label>
                       ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Card */}
              <div className="bg-white border border-[#e0e2e7] rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-[#1a1c21] uppercase">สถานะ</h2>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${formData.isActive ? 'bg-[#ECFDF3] text-[#027A48]' : 'bg-gray-100 text-gray-600'}`}>
                    {formData.isActive ? 'เปิดการมองเห็น' : 'ฉบับร่าง'}
                  </span>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">สถานะสินค้า</label>
                    <div className="relative">
                      <select
                        name="isActive"
                        value={formData.isActive ? 'true' : 'false'}
                        onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.value === 'true' }))}
                        className="w-full h-11 px-4 pr-10 rounded-lg border border-[#e5e5e5] appearance-none focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627] bg-white"
                      >
                        <option value="true">เปิดการมองเห็น</option>
                        <option value="false">ฉบับร่าง</option>
                      </select>
                      <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[#e5e5e5]">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={formData.status === 'featured'}
                        onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.checked ? 'featured' : 'normal' }))}
                        className="w-5 h-5 rounded border-[#e5e5e5] text-[#ffc627] focus:ring-[#ffc627] cursor-pointer"
                      />
                      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">สินค้าแนะนำ</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        className="w-5 h-5 rounded border-[#e5e5e5] text-[#ffc627] focus:ring-[#ffc627] cursor-pointer"
                      />
                      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">ขายดี</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        className="w-5 h-5 rounded border-[#e5e5e5] text-[#ffc627] focus:ring-[#ffc627] cursor-pointer"
                      />
                      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">สินค้าใหม่</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Insole thickness (Figma specialized field) */}
              <div className="bg-white border border-[#e0e2e7] rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#1a1c21] uppercase mb-4">พื้นรองเท้า</h2>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">ความหนาพื้นลองเท้า</label>
                <div className="relative">
                  <select
                    className="w-full h-11 px-4 pr-10 rounded-lg border border-[#e5e5e5] appearance-none focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627] bg-white text-sm"
                  >
                    <option value="thin">Thin (2mm)</option>
                    <option value="medium">Medium (3.7mm - 4mm)</option>
                    <option value="thick">Thick (6mm+)</option>
                  </select>
                  <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-white border-t border-[#e0e2e7] p-4 flex justify-end gap-3 sticky bottom-0 z-10">
          {error && <span className="text-red-500 text-sm my-auto mr-4">{error}</span>}
          <Link
            href="/products"
            className="px-6 py-2.5 bg-white border border-[#d4d4d4] rounded-lg text-sm font-bold text-[#0a0a0a] hover:bg-gray-50 transition-all"
          >
            ยกเลิก
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-2.5 bg-[#ffc627] rounded-lg text-sm font-bold text-[#0a0a0a] hover:bg-[#e6b223] transition-all disabled:opacity-50"
          >
            {loading ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
