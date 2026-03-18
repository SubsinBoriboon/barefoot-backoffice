'use client';

import { withBasePath } from '@/utils/basePath';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import Link from 'next/link';
import { ChevronDownIcon, TrashIcon } from '../../components/icons';
import Image from 'next/image';

export default function NewCategoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    gender: 'UNISEX',
    type: 'RUNNING',
    sortOrder: '0',
    isActive: true,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let imgUrl = '';
      
      // 1. Upload image if exists
      if (imageFile) {
        const uploadFormData = new FormData();
        uploadFormData.append('file', imageFile);
        
        const res = await fetch(withBasePath('/api/upload'), {
          method: 'POST',
          body: uploadFormData,
        });
        
        if (!res.ok) throw new Error('Failed to upload image');
        const data = await res.json();
        imgUrl = data.url;
      }

      // 2. Create category
      const payload = {
        ...formData,
        sortOrder: parseInt(formData.sortOrder),
        imgUrl,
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
                        className="w-full px-[16px] py-[12px] border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#ffc627] appearance-none bg-white transition-all capitalize"
                      >
                        <option value="RUNNING">RUNNING</option>
                        <option value="CASUAL">CASUAL</option>
                        <option value="SANDALS">SANDALS</option>
                        <option value="BOOTS">BOOTS</option>
                        <option value="OTHER">OTHER</option>
                      </select>
                      <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Image & Status */}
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

              {/* Image Section */}
              <div className="bg-white border border-gray-200 rounded-[8px] p-[24px] shadow-sm">
                <h3 className="text-[18px] font-bold text-gray-900 mb-20px]">รูปภาพหมวดหมู่</h3>
                <p className="text-[13px] text-gray-500 mb-[20px]">รูปภาพจะแสดงในหน้าหมวดหมู่สินค้าบนเว็บไซต์</p>
                
                <div className="space-y-4">
                  {imagePreview ? (
                    <div className="relative group">
                      <div className="w-full aspect-square relative rounded-[12px] overflow-hidden border border-gray-100">
                        <Image
                          src={imagePreview}
                          alt="Category preview"
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={removeImage}
                            className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full aspect-square border-2 border-dashed border-gray-300 rounded-[12px] cursor-pointer hover:border-[#ffc627] hover:bg-gray-50 transition-all">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <svg className="w-10 h-10 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <p className="text-sm text-gray-500 font-bold">คลิกเพื่ออัพโหลดรูปภาพ</p>
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG หรืิอ WEBP</p>
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
