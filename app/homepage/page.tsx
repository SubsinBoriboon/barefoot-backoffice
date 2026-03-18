'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../components/DashboardLayout';
import { TrashIcon } from '../components/icons';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';

interface Banner {
  id: number;
  title: string | null;
  description: string | null;
  imageUrl: string;
  linkUrl: string | null;
  isActive: boolean;
  sortOrder: number;
}

export default function HomepagePage() {
  const router = useRouter();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state for new banner
  const [newBanner, setNewBanner] = useState({
    title: '',
    description: '',
    imageUrl: '',
    linkUrl: '',
    isActive: true,
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fetchBanners = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${basePath}/api/banners`, {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch banners');
      }

      const result = await response.json();
      setBanners(result.data || []);
    } catch (err) {
      console.error('Error fetching banners:', err);
      setError('ไม่สามารถโหลดข้อมูล banner ได้');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('ขนาดไฟล์ไม่เกิน 2 MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setImagePreview(base64);
        setNewBanner(prev => ({ ...prev, imageUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newBanner.imageUrl) {
      alert('กรุณาเลือกรูปภาพ');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`${basePath}/api/banners`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newBanner),
      });

      if (!response.ok) {
        throw new Error('Failed to create banner');
      }

      alert('บันทึก banner สำเร็จ');
      setNewBanner({ title: '', description: '', imageUrl: '', linkUrl: '', isActive: true });
      setImagePreview(null);
      fetchBanners();
    } catch (err) {
      console.error('Error creating banner:', err);
      setError('ไม่สามารถบันทึก banner ได้');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('คุณต้องการลบ banner นี้หรือไม่?')) return;

    try {
      const response = await fetch(`${basePath}/api/banners/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete banner');
      }

      fetchBanners();
    } catch (err) {
      console.error('Error deleting banner:', err);
      alert('ไม่สามารถลบ banner ได้');
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    try {
      const response = await fetch(`${basePath}/api/banners/${banner.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !banner.isActive }),
      });

      if (!response.ok) {
        throw new Error('Failed to update banner');
      }

      fetchBanners();
    } catch (err) {
      console.error('Error updating banner:', err);
      alert('ไม่สามารถอัพเดท banner ได้');
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Create New Banner */}
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">เพิ่ม Banner ใหม่</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                หัวข้อ (Title)
              </label>
              <input
                type="text"
                value={newBanner.title}
                onChange={(e) => setNewBanner(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="หัวข้อ banner (ไม่บังคับ)"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                คำบรรยาย (Description)
              </label>
              <textarea
                rows={3}
                value={newBanner.description}
                onChange={(e) => setNewBanner(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
                placeholder="คำบรรยายสั้นๆ (ไม่บังคับ)"
              />
            </div>

            {/* Link URL */}
            {/* <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ลิงก์ URL
              </label>
              <input
                type="text"
                value={newBanner.linkUrl}
                onChange={(e) => setNewBanner(prev => ({ ...prev, linkUrl: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="https://example.com/promotion (ไม่บังคับ)"
              />
            </div> */}

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                รูปภาพ<span className="text-red-500">*</span>
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                {imagePreview ? (
                  <div className="space-y-4">
                    <div className="relative inline-block">
                      <img src={imagePreview} alt="Preview" className="max-w-full h-auto mx-auto max-h-64 rounded-lg" />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview(null);
                          setNewBanner(prev => ({ ...prev, imageUrl: '' }));
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-sm text-gray-600">อัปโหลดสำเร็จ</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-yellow-500 mx-auto">
                      <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">
                        ลากไฟล์รูปภาพมาวาง หรือคลิกเพื่ออัปโหลด
                      </p>
                      <p className="text-xs text-gray-500">ขนาดไม่เกิน 2 MB</p>
                    </div>
                    <input
                      type="file"
                      id="banner-image"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                    <label
                      htmlFor="banner-image"
                      className="inline-block px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 cursor-pointer font-medium"
                    >
                      ↑ เพิ่มรูปภาพ
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isActive"
                checked={newBanner.isActive}
                onChange={(e) => setNewBanner(prev => ({ ...prev, isActive: e.target.checked }))}
                className="w-4 h-4 text-yellow-500 border-gray-300 rounded focus:ring-yellow-400"
              />
              <label htmlFor="isActive" className="text-sm text-gray-700">
                เปิดใช้งานทันที
              </label>+


              
            </div>

            {/* Submit Button */}
            <div className="flex items-center justify-end gap-4">
              <button
                type="submit"
                disabled={saving || !newBanner.imageUrl}
                className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-medium disabled:opacity-50"
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
            </div>
          </form>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
            {error}
            <button onClick={fetchBanners} className="ml-4 underline hover:no-underline">
              ลองใหม่
            </button>
          </div>
        )}

        {/* Existing Banners List */}
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">รายการ Banner ทั้งหมด</h2>
          
          {loading ? (
            <div className="text-center text-gray-500 py-8">กำลังโหลดข้อมูล...</div>
          ) : banners.length === 0 ? (
            <div className="text-center text-gray-500 py-8">ยังไม่มี banner</div>
          ) : (
            <div className="space-y-6">
              {banners.map((banner, index) => (
                <div key={banner.id} className="border border-gray-200 rounded-lg overflow-hidden flex flex-col md:flex-row">
                  <div className="w-full md:w-64 h-48 md:h-auto relative flex-shrink-0">
                    <img 
                      src={banner.imageUrl} 
                      alt={banner.title || 'Banner'} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        banner.isActive 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {banner.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {banner.title || `Banner #${banner.id}`}
                      </h3>
                      {banner.description && (
                        <p className="text-gray-600 mb-2">{banner.description}</p>
                      )}
                      {banner.linkUrl && (
                        <p className="text-sm text-blue-600 truncate">
                          ลิงก์: {banner.linkUrl}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-end gap-3 mt-4">
                      <button
                        onClick={() => handleToggleActive(banner)}
                        className={`px-4 py-2 rounded text-sm font-medium ${
                          banner.isActive
                            ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {banner.isActive ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}
                      </button>
                      <button
                        onClick={() => handleDelete(banner.id)}
                        className="text-red-600 hover:text-red-900 px-4 py-2 flex items-center gap-2"
                      >
                        <TrashIcon className="w-5 h-5" />
                        ลบ
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
