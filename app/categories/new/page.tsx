'use client';

import { withBasePath } from '@/utils/basePath';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import Link from 'next/link';
import { ChevronDownIcon } from '../../components/icons';

interface ProductType {
  id: number;
  name: string;
  slug: string;
}

export default function NewCategoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [showCreateType, setShowCreateType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [creatingType, setCreatingType] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    gender: 'UNISEX',
    type: '',
    sortOrder: '0',
    isActive: true,
  });

  useEffect(() => {
    fetch(withBasePath('/api/product-types'), { credentials: 'include' })
      .then(r => r.json())
      .then(result => {
        const types: ProductType[] = result.data || [];
        setProductTypes(types);
        if (types.length > 0) setFormData(prev => ({ ...prev, type: types[0].name }));
      })
      .catch(() => {});
  }, []);

  const handleCreateType = async () => {
    if (!newTypeName.trim()) return;
    setCreatingType(true);
    try {
      const res = await fetch(withBasePath('/api/product-types'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: newTypeName.trim() }),
      });
      if (!res.ok) throw new Error();
      const result = await res.json();
      const created: ProductType = result.data;
      setProductTypes(prev => [...prev, created]);
      setFormData(prev => ({ ...prev, type: created.name }));
      setNewTypeName('');
      setShowCreateType(false);
    } catch {
      alert('ไม่สามารถสร้างประเภทสินค้าได้');
    } finally {
      setCreatingType(false);
    }
  };

const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      
      // Auto-generate slug from name if user hasn't manually edited it much
      if (name === 'name' && !prev.slug) {
        newData.slug = value.toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^\w-]/g, '');
      }
      
      return newData;
    });
  };

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Create category
      const payload = {
        ...formData,
        sortOrder: parseInt(formData.sortOrder),
      };

      const response = await fetch(withBasePath('/api/categories'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || data.error || 'Failed to create category');
      }

      router.push('/categories');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col h-full font-anuphan bg-[#f9fafb] min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-[32px] py-[20px] flex justify-between items-center sticky top-0 z-10">
          <div>
            <h1 className="text-[24px] font-bold text-gray-900">เพิ่มหมวดหมู่ใหม่</h1>
            <div className="flex items-center gap-[8px] text-[14px] text-gray-500 mt-[4px]">
              <Link href="/categories" className="hover:text-gray-900 transition-colors">จัดการหมวดหมู่</Link>
              <span>/</span>
              <span className="text-[#ffc627] font-medium">เพิ่มหมวดหมู่ใหม่</span>
            </div>
          </div>
          <div className="flex items-center gap-[12px]">
            <Link
              href="/categories"
              className="px-[16px] py-[10px] border border-gray-300 rounded-[8px] bg-white text-gray-700 hover:bg-gray-50 font-bold text-[14px] transition-all"
            >
              ยกเลิก
            </Link>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-[24px] py-[10px] bg-[#ffc627] text-black rounded-[8px] hover:bg-[#ffb600] font-bold text-[14px] transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                  กำลังบันทึก...
                </>
              ) : 'บันทึกข้อมูล'}
            </button>
          </div>
        </div>

        <div className="p-[32px] max-w-[1200px] mx-auto w-full">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-[24px]">
            {/* Left Column: Form Info */}
            <div className="lg:col-span-2 space-y-[24px]">
              {/* General Info */}
              <div className="bg-white border border-gray-200 rounded-[8px] p-[24px] shadow-sm">
                <h3 className="text-[18px] font-bold text-gray-900 mb-[20px]">ข้อมูลทั่วไป</h3>
                
                <div className="space-y-[20px]">
                  <div>
                    <label className="block text-[14px] font-bold text-gray-700 mb-[8px]">
                      ชื่อหมวดหมู่สินค้า <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="เช่น รองเท้าวิ่ง, รองเท้าลำลอง"
                      className="w-full px-[16px] py-[12px] border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#ffc627] transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                    <div>
                      <label className="block text-[14px] font-bold text-gray-700 mb-[8px]">
                        Slug (URL) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="slug"
                        value={formData.slug}
                        onChange={handleInputChange}
                        required
                        placeholder="running-shoes"
                        className="w-full px-[16px] py-[12px] border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#ffc627] transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[14px] font-bold text-gray-700 mb-[8px]">
                        ลำดับการแสดงผล
                      </label>
                      <input
                        type="number"
                        name="sortOrder"
                        value={formData.sortOrder}
                        onChange={handleInputChange}
                        className="w-full px-[16px] py-[12px] border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#ffc627] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[14px] font-bold text-gray-700 mb-[8px]">
                      รายละเอียด
                    </label>
                    <textarea
                      name="description"
                      rows={5}
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="คำอธิบายเพิ่มเติมเกี่ยวกับหมวดหมู่นี้"
                      className="w-full px-[16px] py-[12px] border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#ffc627] transition-all resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Classification */}
              <div className="bg-white border border-gray-200 rounded-[8px] p-[24px] shadow-sm">
                <h3 className="text-[18px] font-bold text-gray-900 mb-[20px]">การแบ่งประเภท</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                  <div>
                    <label className="block text-[14px] font-bold text-gray-700 mb-[8px]">
                      เพศ <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        className="w-full px-[16px] py-[12px] border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#ffc627] appearance-none bg-white transition-all capitalize"
                      >
                        <option value="MALE">ผู้ชาย (Male)</option>
                        <option value="FEMALE">ผู้หญิง (Female)</option>
                        <option value="UNISEX">ทั้งหมด (Unisex)</option>
                      </select>
                      <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[14px] font-bold text-gray-700 mb-[8px]">
                      ประเภทสินค้า <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        name="type"
                        value={formData.type}
                        onChange={handleInputChange}
                        className="w-full px-[16px] py-[12px] border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#ffc627] appearance-none bg-white transition-all"
                      >
                        {productTypes.map(pt => (
                          <option key={pt.id} value={pt.name}>{pt.name}</option>
                        ))}
                      </select>
                      <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {!showCreateType ? (
                      <button
                        type="button"
                        onClick={() => setShowCreateType(true)}
                        className="mt-[8px] text-[13px] text-[#ffc627] hover:underline"
                      >
                        + สร้างประเภทสินค้าใหม่
                      </button>
                    ) : (
                      <div className="mt-[8px] flex items-center gap-2">
                        <input
                          type="text"
                          value={newTypeName}
                          onChange={e => setNewTypeName(e.target.value)}
                          placeholder="ชื่อประเภทสินค้า"
                          className="flex-1 px-[12px] py-[8px] border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#ffc627] text-[14px]"
                          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleCreateType())}
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={handleCreateType}
                          disabled={creatingType || !newTypeName.trim()}
                          className="px-[12px] py-[8px] bg-[#ffc627] text-black rounded-[8px] text-[13px] font-bold disabled:opacity-50"
                        >
                          {creatingType ? '...' : 'สร้าง'}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setShowCreateType(false); setNewTypeName(''); }}
                          className="px-[12px] py-[8px] border border-gray-300 rounded-[8px] text-[13px] text-gray-600 hover:bg-gray-50"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Status */}
            <div className="space-y-[24px]">
              {/* Status Section */}
              <div className="bg-white border border-gray-200 rounded-[8px] p-[24px] shadow-sm">
                <h3 className="text-[18px] font-bold text-gray-900 mb-[20px]">สถานะหมวดหมู่</h3>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-medium text-gray-700">แสดงในเว็บไซต์</span>
                    <button
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, isActive: !p.isActive }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                        formData.isActive ? 'bg-[#ffc627]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          formData.isActive ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
