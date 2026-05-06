'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronDownIcon,
  SolidTrashIcon as TrashIcon,
  SolidPlusIcon as PlusIcon,
  InfoIcon,
  SolidUploadIcon as UploadIcon,
  DollarIcon,
  GlobeIcon,
  SolidCheckIcon as CheckIcon,
  FoldersIcon,
  FootprintsIcon,
  DocumentIcon,
  PersonIcon
} from './icons';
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

interface ProductType {
  id: number;
  name: string;
}

interface VariantSize {
  id: string;
  size: string;
  stock: string;
  sku: string;
  barcode: string;
  isPreorder: boolean;
  estimatedShipDate: string;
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
  const [activeTab, setActiveTab] = useState<'th' | 'en'>('th');

  // Master data
  const [categories, setCategories] = useState<Category[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [activityDropdownOpen, setActivityDropdownOpen] = useState(false);
  const activityDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (activityDropdownRef.current && !activityDropdownRef.current.contains(e.target as Node)) {
        setActivityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    productTypeId: '' as string | number,
    insoleThickness: '',
    gender: 'UNISEX' as 'MALE' | 'FEMALE' | 'UNISEX',
    status: 'DRAFT',
    isFeatured: false as boolean,
    isBestseller: false as boolean,
    isNewArrival: false as boolean,

    basePrice: '',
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
      isPreorder: false,
      estimatedShipDate: '',
    }]
  }]);

  const [sizeChartImage, setSizeChartImage] = useState<File | string | null>(null);
  const [sizeChartPreview, setSizeChartPreview] = useState<string | null>(null);

  // Load master data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, actRes, ptRes] = await Promise.all([
          fetch(withBasePath('/api/categories'), { credentials: 'include' }),
          fetch(withBasePath('/api/activities'), { credentials: 'include' }),
          fetch(withBasePath('/api/product-types'), { credentials: 'include' }),
        ]);

        if (catRes.ok) {
          const data = await catRes.json();
          setCategories(data.data || []);
        }

        if (actRes.ok) {
          const data = await actRes.json();
          setActivities(data.data || []);
        }

        if (ptRes.ok) {
          const data = await ptRes.json();
          setProductTypes(data.data || []);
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
      activityIds: product.activities?.map((a: any) => a.id) || [],
      productTypeId: product.productTypeId?.toString() || '',
      insoleThickness: product.insoleThickness || '',
      gender: (product.gender || 'UNISEX') as 'MALE' | 'FEMALE' | 'UNISEX',
      status: product.status || 'DRAFT',
      isFeatured: product.isFeatured || false,
      isBestseller: product.isBestseller || false,
      isNewArrival: product.isNewArrival || false,
      basePrice: product.basePrice?.toString() || '',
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
          isPreorder: v.isPreorder || false,
          estimatedShipDate: v.estimatedShipDate ? new Date(v.estimatedShipDate).toISOString().slice(0, 10) : '',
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
    let { name, value, type } = e.target;

    if (name === 'basePrice') {
      value = value.replace(/,/g, '');
      if (value !== '' && value !== '.' && isNaN(Number(value))) return;
    }

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
      return;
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
        isPreorder: false,
        estimatedShipDate: '',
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
        isPreorder: false,
        estimatedShipDate: '',
      }]
    } : g));
  };

  const updateSizeInGroup = (groupId: string, sizeId: string, field: keyof VariantSize, value: string) => {
    if (mode === 'view') return;
    setColorGroups(prev => prev.map(g => g.id === groupId ? {
      ...g,
      sizes: g.sizes.map(s => s.id === sizeId ? {
        ...s,
        [field]: field === 'isPreorder' ? value === 'true' : value,
      } : s)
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

      const payload: Record<string, unknown> = {
        categoryId: Number(formData.categoryId),
        activityIds: formData.activityIds,
        productTypeId: formData.productTypeId ? Number(formData.productTypeId) : null,
        slug: (formData.name_en || formData.name_th).trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') || 'product-' + Date.now(),
        sku: colorGroups[0]?.sizes[0]?.sku || 'SKU-' + Date.now(),
        basePrice: Number(formData.basePrice) || 0,
        isActive: formData.status === 'PUBLISHED',
        status: formData.status,
        insoleThickness: formData.insoleThickness ? formData.insoleThickness.toUpperCase() : null,
        gender: formData.gender,
        isFeatured: formData.isFeatured,
        isBestseller: formData.isBestseller,
        isNewArrival: formData.isNewArrival,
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
            barcode: size.barcode || null,
            isPreorder: size.isPreorder,
            estimatedShipDate: size.isPreorder && size.estimatedShipDate ? size.estimatedShipDate : null,
          }))
        ),
        images: uploadedImages,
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
        <div className="max-w-[1500px] mx-auto flex flex-col gap-[24px]">

          <div className="flex items-center justify-between">
            <h1 className="text-[28px] font-bold text-[#1a1c21]">{title}</h1>
          </div>

          <div className="w-full flex flex-col lg:flex-row gap-[24px]">
            {/* Left Column */}
            <div className="flex-1 flex flex-col gap-[24px]">

              <div className="bg-white border border-[#e0e2e7] rounded-[12px] overflow-hidden transition-shadow hover:shadow-md">
                <div className="border-b border-[#f0f1f3] px-[24px] py-[16px] flex items-center justify-between bg-[#fafbfc]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center border border-yellow-400/20">
                      <DocumentIcon className="text-yellow-600" size={18} />
                    </div>
                    <h2 className="text-[18px] font-bold text-[#1a1c21]">ข้อมูลพื้นฐาน</h2>
                  </div>

                  <div className="flex bg-[#f1f2f4] p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setActiveTab('th')}
                      className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${activeTab === 'th' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      TH
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('en')}
                      className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${activeTab === 'en' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      EN
                    </button>
                  </div>
                </div>

                <div className="p-[24px] space-y-6">
                  {/* Localized Fields Wrapper */}
                  <div className="space-y-6 animate-in fade-in slide-in-from-top-1 duration-300">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] text-[#344054] font-semibold flex items-center gap-1.5">
                        ชื่อสินค้า ({activeTab === 'th' ? 'ภาษาไทย' : 'English'})
                        {!isView && <span className="text-red-500">*</span>}
                      </label>
                      <input
                        type="text"
                        name={activeTab === 'th' ? "name_th" : "name_en"}
                        value={activeTab === 'th' ? formData.name_th : formData.name_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        placeholder={activeTab === 'th' ? "เช่น รองเท้าสุขภาพ" : "e.g. Health Sandal"}
                        className="w-full h-[44px] px-[14px] bg-white border border-[#d0d5dd] rounded-[10px] text-[16px] transition-all focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb] disabled:text-[#667085]"
                        required={!isView}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] text-[#344054] font-semibold">รายละเอียดสินค้า</label>
                      <textarea
                        name={activeTab === 'th' ? "descriptionSpecs_th" : "descriptionSpecs_en"}
                        value={activeTab === 'th' ? formData.descriptionSpecs_th : formData.descriptionSpecs_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        placeholder={activeTab === 'th' ? "วัสดุ EVA เกรดพรีเมียม..." : "Premium EVA material..."}
                        className="w-full h-[120px] p-[14px] bg-white border border-[#d0d5dd] rounded-[10px] text-[15px] resize-none transition-all focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb]"
                      />
                    </div>

                    {/* <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] text-[#344054] font-semibold">ข้อมูลพื้นรองเท้า</label>
                      <textarea
                        name={activeTab === 'th' ? "descriptionFeel_th" : "descriptionFeel_en"}
                        value={activeTab === 'th' ? formData.descriptionFeel_th : formData.descriptionFeel_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        placeholder={activeTab === 'th' ? "นุ่มสบาย เหมือนเดินบนปุยเมฆ..." : "Soft and comfortable..."}
                        className="w-full h-[120px] p-[14px] bg-white border border-[#d0d5dd] rounded-[10px] text-[15px] resize-none transition-all focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb]"
                      />
                    </div> */}

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] text-[#344054] font-semibold">การใช้งาน</label>
                      <textarea
                        name={activeTab === 'th' ? "descriptionBenefits_th" : "descriptionBenefits_en"}
                        value={activeTab === 'th' ? formData.descriptionBenefits_th : formData.descriptionBenefits_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        placeholder={activeTab === 'th' ? "ช่วยลดแรงกดทับที่ส้นเท้า..." : "Reduces heel pressure..."}
                        className="w-full h-[120px] p-[14px] bg-white border border-[#d0d5dd] rounded-[10px] text-[15px] resize-none transition-all focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb]"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] text-[#344054] font-semibold">การทำความสะอาด</label>
                      <textarea
                        name={activeTab === 'th' ? "descriptionCare_th" : "descriptionCare_en"}
                        value={activeTab === 'th' ? formData.descriptionCare_th : formData.descriptionCare_en}
                        onChange={handleInputChange}
                        disabled={isView}
                        placeholder={activeTab === 'th' ? "เช็ดด้วยผ้าชุบน้ำหมาดๆ..." : "Wipe with a damp cloth..."}
                        className="w-full h-[120px] p-[14px] bg-white border border-[#d0d5dd] rounded-[10px] text-[15px] resize-none transition-all focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#e0e2e7] rounded-[12px] overflow-hidden transition-shadow hover:shadow-md">
                <div className="border-b border-[#f0f1f3] px-[24px] py-[16px] flex items-center justify-between bg-[#fafbfc]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center border border-indigo-100">
                      <FootprintsIcon className="text-indigo-600" size={18} />
                    </div>
                    <h2 className="text-[18px] font-bold text-[#1a1c21]">ตัวเลือกสินค้าตามสี</h2>
                  </div>
                  {!isView && (
                    <button
                      type="button"
                      onClick={addColorGroup}
                      className="inline-flex items-center gap-2 px-3 py-1.5 border-yellow-400 rounded-mdtext-sm font-bold text-yellow-600 bg-white rounded-lg hover:bg-yellow-50 transition-colors"
                    >
                      <PlusIcon size={14} className="text-yellow-600" /> เพิ่มสีใหม่
                    </button>
                  )}
                </div>

                <div className="p-[24px] flex flex-col gap-[32px]">
                  {colorGroups.map((group, groupIndex) => (
                    <div key={group.id} className="bg-[#f9fafb]/50 border-2 border-[#eaecf0] rounded-[12px] p-[20px] relative group/card transition-all hover:border-yellow-400 hover:bg-white">
                      {!isView && (
                        <button
                          type="button"
                          onClick={() => removeColorGroup(group.id)}
                          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="ลบตัวเลือกสีนี้"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      )}

                      <div className="flex flex-col gap-6">
                        <div className="max-w-[400px]">
                          <label className="text-[14px] font-semibold text-[#344054] mb-1.5 block">ชื่อสี / รุ่น (เช่น Black, White Crimson) *</label>
                          <input
                            type="text"
                            value={group.colorName}
                            onChange={(e) => updateColorGroupName(group.id, e.target.value)}
                            disabled={isView}
                            placeholder="ระบุชื่อสีของสินค้า"
                            className="w-full h-[40px] px-3 bg-white border border-[#d0d5dd] rounded-lg focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 transition-all disabled:bg-[#f9fafb]"
                            required={!isView}
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="text-[14px] font-semibold text-[#344054]">ขนาดและจำนวนสต็อก</label>
                          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                            <table className="w-full text-left">
                              <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                  <th className="px-3 py-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-[80px]">ขนาด *</th>
                                  <th className="px-3 py-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-[80px]">สต็อก *</th>
                                  <th className="px-3 py-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider">SKU</th>
                                  <th className="px-3 py-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Barcode</th>
                                  <th className="px-3 py-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-[80px] text-center whitespace-nowrap">Pre-order</th>
                                  <th className="px-3 py-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-[130px]">วันจัดส่ง</th>
                                  {!isView && <th className="px-2 py-2 w-[36px]"></th>}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {group.sizes.map((size) => (
                                  <tr key={size.id} className="group/row bg-white hover:bg-gray-50/50 transition-colors">
                                    <td className="px-3 py-2">
                                      <input
                                        type="text"
                                        value={size.size}
                                        onChange={(e) => updateSizeInGroup(group.id, size.id, 'size', e.target.value)}
                                        disabled={isView}
                                        placeholder="37"
                                        className="w-full h-[32px] px-2 bg-white border border-gray-200 rounded focus:border-yellow-400 focus:outline-none transition-colors disabled:bg-transparent text-sm"
                                        required={!isView}
                                      />
                                    </td>
                                    <td className="px-3 py-2">
                                      <input
                                        type="number"
                                        value={size.stock}
                                        onChange={(e) => updateSizeInGroup(group.id, size.id, 'stock', e.target.value)}
                                        disabled={isView}
                                        placeholder="0"
                                        className="w-full h-[32px] px-2 bg-white border border-gray-200 rounded focus:border-yellow-400 focus:outline-none transition-colors disabled:bg-transparent text-sm"
                                        required={!isView}
                                      />
                                    </td>
                                    <td className="px-3 py-2">
                                      <input
                                        type="text"
                                        value={size.sku}
                                        onChange={(e) => updateSizeInGroup(group.id, size.id, 'sku', e.target.value)}
                                        disabled={isView}
                                        placeholder="BF-001"
                                        className="w-full h-[32px] px-2 bg-white border border-gray-200 rounded focus:border-yellow-400 focus:outline-none transition-colors disabled:bg-transparent text-sm font-mono"
                                      />
                                    </td>
                                    <td className="px-3 py-2">
                                      <input
                                        type="text"
                                        value={size.barcode}
                                        onChange={(e) => updateSizeInGroup(group.id, size.id, 'barcode', e.target.value)}
                                        disabled={isView}
                                        placeholder=""
                                        className="w-full h-[32px] px-2 bg-white border border-gray-200 rounded focus:border-yellow-400 focus:outline-none transition-colors disabled:bg-transparent text-sm font-mono"
                                      />
                                    </td>
                                    <td className="px-3 py-2 text-center">
                                      <input
                                        type="checkbox"
                                        checked={size.isPreorder}
                                        onChange={(e) => updateSizeInGroup(group.id, size.id, 'isPreorder', e.target.checked ? 'true' : 'false')}
                                        disabled={isView}
                                        className="w-4 h-4 accent-yellow-500 cursor-pointer"
                                      />
                                    </td>
                                    <td className="px-3 py-2">
                                      {size.isPreorder ? (
                                        <input
                                          type="date"
                                          value={size.estimatedShipDate}
                                          onChange={(e) => updateSizeInGroup(group.id, size.id, 'estimatedShipDate', e.target.value)}
                                          disabled={isView}
                                          className="w-full h-[32px] px-2 bg-white border border-gray-200 rounded focus:border-yellow-400 focus:outline-none transition-colors disabled:bg-transparent text-sm"
                                        />
                                      ) : (
                                        <span className="text-xs text-gray-300 pl-1">—</span>
                                      )}
                                    </td>
                                    {!isView && (
                                      <td className="px-2 py-2 text-right">
                                        {group.sizes.length > 1 && (
                                          <button
                                            type="button"
                                            onClick={() => removeSizeFromGroup(group.id, size.id)}
                                            className="p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover/row:opacity-100 transition-opacity"
                                          >
                                            ✕
                                          </button>
                                        )}
                                      </td>
                                    )}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            {!isView && (
                              <div className="p-2 bg-gray-50/50">
                                <button
                                  type="button"
                                  onClick={() => addSizeToGroup(group.id)}
                                  className="w-full py-2 flex items-center justify-center gap-1.5 text-sm text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 rounded-md transition-all"
                                >
                                  <PlusIcon size={14} className="text-yellow-600" /> เพิ่มขนาดเพิ่มเติม
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {!isView && (
                          <div className="flex flex-col items-center justify-center gap-3 py-6 border-2 border-dashed border-[#eaecf0] rounded-xl bg-gray-50/50 hover:border-yellow-400 hover:bg-yellow-50/30 transition-all">
                            <div className="text-yellow-500">
                              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                            <div className="space-y-1 text-center">
                              <p className="text-sm text-gray-600">ลากไฟล์รูปภาพมาวาง หรือคลิกเพื่ออัปโหลด</p>
                              <p className="text-xs text-gray-500">ขนาดไม่เกิน 2 MB</p>
                            </div>
                            <label
                              htmlFor={`color-image-${group.id}`}
                              className="inline-block px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 cursor-pointer font-medium text-sm"
                            >
                              ↑ เพิ่มรูปภาพ
                            </label>
                            <input
                              type="file"
                              id={`color-image-${group.id}`}
                              multiple
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleColorImageChange(group.id, e)}
                            />
                          </div>
                        )}

                        <div>
                          <label className="text-[14px] font-semibold text-[#344054] mb-3 block">รูปภาพสินค้าสำหรับสีนี้ (อย่างน้อย 1 รูป) *</label>
                          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-4">
                            {group.imagePreviews.map((preview, i) => (
                              <div key={i} className="relative aspect-square border-2 border-gray-100 rounded-xl overflow-hidden group/img hover:shadow-md transition-all">
                                <img src={preview} className="w-full h-full object-cover" alt="" />
                                {!isView && (
                                  <button
                                    type="button"
                                    onClick={() => removeColorImage(group.id, i)}
                                    className="absolute top-1.5 right-1.5 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-lg transform scale-0 group-hover/img:scale-100 transition-transform hover:bg-red-600"
                                  >
                                    <span className="text-xs">✕</span>
                                  </button>
                                )}
                              </div>
                            ))}
                            {!isView && (
                              <label className="aspect-square border-2 border-dashed border-[#eaecf0] rounded-xl flex flex-col items-center justify-center cursor-pointer bg-white hover:bg-[#f9fafb] hover:border-yellow-400 transition-all group/upload">
                                <div className="p-2 bg-gray-50 rounded-lg group-hover/upload:bg-yellow-50 transition-colors">
                                  <UploadIcon className="text-gray-500 group-hover/upload:text-yellow-600" size={20} />
                                </div>
                                <span className="text-[12px] font-bold text-gray-500 mt-2">อัปโหลด</span>
                                <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleColorImageChange(group.id, e)} />
                              </label>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {colorGroups.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/50">
                      <p className="text-gray-500">ยังไม่มีตัวเลือกสินค้า คลิก "เพิ่มสีใหม่" เพื่อเริ่มปรับแต่ง</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column (Metadata) */}
            <div className="w-full lg:w-[360px] flex flex-col gap-[24px]">
              <div className="bg-white border border-[#e0e2e7] rounded-[12px] transition-shadow hover:shadow-md sticky top-[16px]">
                <div className="border-b border-[#f0f1f3] px-[20px] py-[16px] flex items-center gap-2 bg-[#fafbfc] rounded-t-[12px]">
                  <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                    <FoldersIcon className="text-green-600" size={18} />
                  </div>
                  <h2 className="text-[18px] font-bold text-[#1a1c21]">การจัดการข้อมูล</h2>
                </div>

                <div className="p-[20px] space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] font-semibold text-[#344054] flex items-center gap-1.5">
                        <FoldersIcon size={14} className="text-[#344054]" />
                        หมวดหมู่สินค้า
                        {!isView && <span className="text-red-500">*</span>}
                      </label>
                      <div className="relative">
                        <select
                          name="categoryId"
                          value={formData.categoryId}
                          onChange={handleInputChange}
                          disabled={isView}
                          className="w-full h-[40px] pl-3 pr-10 border border-[#d0d5dd] rounded-lg appearance-none bg-white focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb] text-sm font-medium text-[#1a1c21] transition-all"
                          required={!isView}
                        >
                          <option value="">เลือกหมวดหมู่</option>
                          {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                        <ChevronDownIcon className="absolute right-3 top-3 w-4 h-4 text-[#667085] pointer-events-none" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] font-semibold text-[#344054] flex items-center gap-1.5">
                        <DollarIcon size={14} className="text-[#344054]" />
                        ราคา (บาท)
                        {!isView && <span className="text-red-500">*</span>}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-400 text-sm">฿</span>
                        <input
                          type="text"
                          name="basePrice"
                          value={formData.basePrice ? Number(formData.basePrice).toLocaleString() : ''}
                          onChange={handleInputChange}
                          disabled={isView}
                          placeholder="0.00"
                          className="w-full h-[40px] pl-7 pr-3 border border-[#d0d5dd] rounded-lg focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb] text-sm font-bold text-[#1a1c21] transition-all"
                          required={!isView}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] font-semibold text-[#344054] flex items-center gap-1.5">
                        <FoldersIcon size={14} className="text-[#344054]" />
                        ประเภทสินค้า
                      </label>
                      <div className="relative">
                        <select
                          name="productTypeId"
                          value={formData.productTypeId}
                          onChange={handleInputChange}
                          disabled={isView}
                          className="w-full h-[40px] pl-3 pr-10 border border-[#d0d5dd] rounded-lg appearance-none bg-white focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb] text-sm font-medium text-[#1a1c21] transition-all"
                        >
                          <option value="">ไม่ระบุ</option>
                          {productTypes.map(pt => (
                            <option key={pt.id} value={pt.id}>{pt.name}</option>
                          ))}
                        </select>
                        <ChevronDownIcon className="absolute right-3 top-3 w-4 h-4 text-[#667085] pointer-events-none" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] font-semibold text-[#344054] flex items-center gap-1.5">
                        <FootprintsIcon size={14} className="text-[#344054]" />
                        พื้นรองเท้า
                      </label>
                      <div className="relative">
                        <select
                          name="insoleThickness"
                          value={formData.insoleThickness}
                          onChange={handleInputChange}
                          disabled={isView}
                          className="w-full h-[40px] pl-3 pr-10 border border-[#d0d5dd] rounded-lg appearance-none bg-white focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb] text-sm font-medium text-[#1a1c21] transition-all"
                        >
                          <option value="">ไม่ระบุ</option>
                          <option value="MAXIMUM">หนามาก (Maximum)</option>
                          <option value="MEDIUM">กลาง (Medium)</option>
                          <option value="MODERATE">ปานกลาง (Moderate)</option>
                        </select>
                        <ChevronDownIcon className="absolute right-3 top-3 w-4 h-4 text-[#667085] pointer-events-none" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] font-semibold text-[#344054] flex items-center gap-1.5">
                        <PersonIcon size={14} className="text-[#344054]" />
                        เพศ
                      </label>
                      <div className="relative">
                        <select
                          name="gender"
                          value={formData.gender}
                          onChange={handleInputChange}
                          disabled={isView}
                          className="w-full h-[40px] pl-3 pr-10 border border-[#d0d5dd] rounded-lg appearance-none bg-white focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb] text-sm font-medium text-[#1a1c21] transition-all"
                        >
                          <option value="UNISEX">ทั้งหมด (Unisex)</option>
                          <option value="MALE">ผู้ชาย (Male)</option>
                          <option value="FEMALE">ผู้หญิง (Female)</option>
                        </select>
                        <ChevronDownIcon className="absolute right-3 top-3 w-4 h-4 text-[#667085] pointer-events-none" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[14px] font-semibold text-[#344054] flex items-center gap-1.5">
                        <DocumentIcon size={14} className="text-[#344054]" />
                        หมวดหมู่กิจกรรม
                      </label>
                      <div className="relative" ref={activityDropdownRef}>
                        <button
                          type="button"
                          disabled={isView}
                          onClick={() => setActivityDropdownOpen(prev => !prev)}
                          className="w-full h-[40px] pl-3 pr-10 border border-[#d0d5dd] rounded-lg bg-white focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 disabled:bg-[#f9fafb] text-sm text-left text-[#1a1c21] transition-all"
                        >
                          {formData.activityIds.length === 0
                            ? <span className="text-gray-400">เลือกกิจกรรม</span>
                            : <span>{activities.filter(a => formData.activityIds.includes(a.id)).map(a => a.name).join(', ')}</span>
                          }
                        </button>
                        <ChevronDownIcon className="absolute right-3 top-3 w-4 h-4 text-[#667085] pointer-events-none" />
                        {activityDropdownOpen && (
                          <div className="absolute z-20 mt-1 w-full bg-white border border-[#d0d5dd] rounded-lg shadow-lg overflow-hidden">
                            {activities.map(act => (
                              <label key={act.id} className="flex items-center gap-2 px-3 py-2 hover:bg-yellow-50 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={formData.activityIds.includes(act.id)}
                                  onChange={() => {
                                    setFormData(prev => ({
                                      ...prev,
                                      activityIds: prev.activityIds.includes(act.id)
                                        ? prev.activityIds.filter(id => id !== act.id)
                                        : [...prev.activityIds, act.id],
                                    }));
                                  }}
                                  className="w-4 h-4 accent-yellow-400"
                                />
                                <span className="text-sm text-[#344054]">{act.name}</span>
                              </label>
                            ))}
                            {activities.length === 0 && <p className="px-3 py-2 text-sm text-gray-400">ไม่มีกิจกรรม</p>}
                          </div>
                        )}
                      </div>
                    </div>

                    {!hideStatusSelector && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[14px] font-semibold text-[#344054] flex items-center gap-1.5">
                          <GlobeIcon size={14} className="text-[#344054]" />
                          สถานะสินค้า
                        </label>
                        <div className="relative">
                          <select
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                            disabled={isView}
                            className={`w-full h-[40px] pl-3 pr-10 border rounded-lg appearance-none bg-white focus:outline-none focus:ring-4 transition-all text-sm font-bold
                              ${formData.status === 'PUBLISHED' ? 'border-green-200 text-green-700 focus:ring-green-400/20 focus:border-green-400' : 'border-[#d0d5dd] text-gray-700 focus:ring-yellow-400/20 focus:border-yellow-400'}`}
                          >
                            <option value="DRAFT">ฉบับร่าง (Draft)</option>
                            <option value="LOW_STOCK">สต็อกใกล้หมด (Low Stock)</option>
                            <option value="PUBLISHED">เผยแพร่แล้ว (Published)</option>
                            <option value="OUT_OF_STOCK">สินค้าหมด (Out of Stock)</option>
                            <option value="OFFLINE">สินค้าออฟไลน์ (Offline)</option>
                          </select>
                          <ChevronDownIcon className="absolute right-3 top-3 w-4 h-4 text-[#667085] pointer-events-none" />
                        </div>
                      </div>
                    )}

                    {/* Product Flags */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[14px] font-semibold text-[#344054]">ป้ายกำกับสินค้า</label>
                      <div className="space-y-2">
                        {[
                          // { name: 'isFeatured', label: 'สินค้าแนะนำ (Featured)', color: 'text-purple-700' },
                          { name: 'isBestseller', label: 'ขายดี (Bestseller)', color: 'text-orange-700' },
                          { name: 'isNewArrival', label: 'สินค้าใหม่ (New Arrival)', color: 'text-blue-700' },
                        ].map(flag => (
                          <label key={flag.name} className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${!isView ? 'hover:bg-gray-50' : ''} ${(formData as any)[flag.name] ? 'bg-yellow-50 border-yellow-300' : 'border-gray-200'}`}>
                            <input
                              type="checkbox"
                              name={flag.name}
                              checked={(formData as any)[flag.name]}
                              onChange={handleInputChange}
                              disabled={isView}
                              className="w-4 h-4 accent-yellow-500"
                            />
                            <span className={`text-sm font-medium ${flag.color}`}>{flag.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white/80 backdrop-blur-md border-t border-[#e0e2e7] p-[16px] flex flex-col md:flex-row justify-between items-center sticky bottom-0 z-10 w-full mt-auto gap-4">
        <div className="flex-1">
          {error && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-full text-red-600 animate-in fade-in slide-in-from-left-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}
        </div>
        <div className="flex gap-[12px]">
          <Link
            href="/products"
            className="px-[24px] h-[44px] flex items-center justify-center bg-white border border-[#d0d5dd] rounded-[10px] text-[15px] font-bold text-[#344054] hover:bg-[#f9fafb] hover:border-gray-400 transition-all shadow-sm"
          >
            {isView ? 'กลับหน้ารายการ' : 'ยกเลิกการแก้ไข'}
          </Link>
          {!isView && (
            <button
              type="submit"
              disabled={loading}
              className="px-[32px] h-[44px] bg-yellow-400 border border-yellow-500 rounded-[10px] text-[15px] font-bold text-[#0a0a0a] hover:bg-yellow-500 hover:shadow-lg hover:shadow-yellow-400/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-yellow-400/10 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-[#0a0a0a]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <> <CheckIcon size={18} className="text-[#0a0a0a]" /> บันทึกข้อมูลสินค้า </>
              )}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

