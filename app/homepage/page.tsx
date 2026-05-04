'use client';

import { withBasePath } from '@/utils/basePath';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../components/DashboardLayout';
import { TrashIcon } from '../components/icons';

interface Banner {
  id: number;
  title: string | null;
  description: string | null;
  imageUrl: string;
  linkUrl: string | null;
  isActive: boolean;
  sortOrder: number;
}

// ──────────────────────────────────────────────────────────────
// Banner text metadata helpers
// Format: "TH text<!--{\"size\":80,\"en\":\"EN text\"}-->"
// Falls back cleanly when the comment is missing (legacy rows).
// ──────────────────────────────────────────────────────────────
interface ParsedField {
  textTh: string;
  textEn: string;
  size: number | null;
}

function parseBannerField(raw: string | null | undefined): ParsedField {
  if (!raw) return { textTh: '', textEn: '', size: null };
  const match = raw.match(/^([\s\S]*?)<!--(\{[\s\S]*\})-->\s*$/);
  if (!match) return { textTh: raw, textEn: '', size: null };
  try {
    const meta = JSON.parse(match[2]);
    return {
      textTh: match[1],
      textEn: typeof meta.en === 'string' ? meta.en : '',
      size: typeof meta.size === 'number' ? meta.size : null,
    };
  } catch {
    return { textTh: raw, textEn: '', size: null };
  }
}

function packBannerField(
  textTh: string,
  textEn: string,
  size: number | null
): string | null {
  const th = textTh.trim();
  const en = textEn.trim();
  if (!th && !en && size === null) return null;
  const meta: { size?: number; en?: string } = {};
  if (size !== null) meta.size = size;
  if (en) meta.en = en;
  if (!th) return null;
  if (Object.keys(meta).length === 0) return th;
  return `${th}<!--${JSON.stringify(meta)}-->`;
}

// Size ranges — agreed with product
const TITLE_SIZE_MIN = 12;
const TITLE_SIZE_MAX = 200;
const DESC_SIZE_MIN = 10;
const DESC_SIZE_MAX = 80;

interface EditState {
  titleTh: string;
  titleEn: string;
  titleSize: string;
  descTh: string;
  descEn: string;
  descSize: string;
  linkUrl: string;
}

export default function HomepagePage() {
  const router = useRouter();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editState, setEditState] = useState<EditState | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  // Form state for new banner
  const [newBanner, setNewBanner] = useState({
    titleTh: '',
    titleEn: '',
    titleSize: '',
    descTh: '',
    descEn: '',
    descSize: '',
    imageUrl: '',
    linkUrl: '',
    isActive: true,
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fetchBanners = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(withBasePath('/api/banners'), {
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

    // ── Validate title group: all-or-nothing ──
    const titleFieldsFilled = [
      newBanner.titleTh.trim(),
      newBanner.titleEn.trim(),
      newBanner.titleSize.trim(),
    ];
    const titleAnyFilled = titleFieldsFilled.some(Boolean);
    const titleAllFilled = titleFieldsFilled.every(Boolean);
    if (titleAnyFilled && !titleAllFilled) {
      alert('กรุณากรอก Title ให้ครบทั้ง TH, EN และขนาด');
      return;
    }
    let titleSizeNum: number | null = null;
    if (titleAllFilled) {
      titleSizeNum = Number(newBanner.titleSize);
      if (
        !Number.isFinite(titleSizeNum) ||
        titleSizeNum < TITLE_SIZE_MIN ||
        titleSizeNum > TITLE_SIZE_MAX
      ) {
        alert(`ขนาด Title ต้องอยู่ระหว่าง ${TITLE_SIZE_MIN}-${TITLE_SIZE_MAX} px`);
        return;
      }
    }

    // ── Validate description group: all-or-nothing ──
    const descFieldsFilled = [
      newBanner.descTh.trim(),
      newBanner.descEn.trim(),
      newBanner.descSize.trim(),
    ];
    const descAnyFilled = descFieldsFilled.some(Boolean);
    const descAllFilled = descFieldsFilled.every(Boolean);
    if (descAnyFilled && !descAllFilled) {
      alert('กรุณากรอก Description ให้ครบทั้ง TH, EN และขนาด');
      return;
    }
    let descSizeNum: number | null = null;
    if (descAllFilled) {
      descSizeNum = Number(newBanner.descSize);
      if (
        !Number.isFinite(descSizeNum) ||
        descSizeNum < DESC_SIZE_MIN ||
        descSizeNum > DESC_SIZE_MAX
      ) {
        alert(`ขนาด Description ต้องอยู่ระหว่าง ${DESC_SIZE_MIN}-${DESC_SIZE_MAX} px`);
        return;
      }
    }

    const packedTitle = titleAllFilled
      ? packBannerField(newBanner.titleTh, newBanner.titleEn, titleSizeNum)
      : null;
    const packedDescription = descAllFilled
      ? packBannerField(newBanner.descTh, newBanner.descEn, descSizeNum)
      : null;

    setSaving(true);
    setError(null);

    try {
      const response = await fetch(withBasePath('/api/banners'), {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: packedTitle,
          description: packedDescription,
          imageUrl: newBanner.imageUrl,
          linkUrl: newBanner.linkUrl || null,
          isActive: newBanner.isActive,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create banner');
      }

      alert('บันทึก banner สำเร็จ');
      setNewBanner({
        titleTh: '',
        titleEn: '',
        titleSize: '',
        descTh: '',
        descEn: '',
        descSize: '',
        imageUrl: '',
        linkUrl: '',
        isActive: true,
      });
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
      const response = await fetch(withBasePath(`/api/banners/${id}`), {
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

  const handleEditOpen = (banner: Banner) => {
    const titleParsed = parseBannerField(banner.title);
    const descParsed = parseBannerField(banner.description);
    setEditingId(banner.id);
    setEditState({
      titleTh: titleParsed.textTh,
      titleEn: titleParsed.textEn,
      titleSize: titleParsed.size !== null ? String(titleParsed.size) : '',
      descTh: descParsed.textTh,
      descEn: descParsed.textEn,
      descSize: descParsed.size !== null ? String(descParsed.size) : '',
      linkUrl: banner.linkUrl || '',
    });
  };

  const handleEditSave = async (bannerId: number) => {
    if (!editState) return;

    const titleFieldsFilled = [editState.titleTh.trim(), editState.titleEn.trim(), editState.titleSize.trim()];
    const titleAnyFilled = titleFieldsFilled.some(Boolean);
    const titleAllFilled = titleFieldsFilled.every(Boolean);
    if (titleAnyFilled && !titleAllFilled) {
      alert('กรุณากรอก Title ให้ครบทั้ง TH, EN และขนาด');
      return;
    }
    let titleSizeNum: number | null = null;
    if (titleAllFilled) {
      titleSizeNum = Number(editState.titleSize);
      if (!Number.isFinite(titleSizeNum) || titleSizeNum < TITLE_SIZE_MIN || titleSizeNum > TITLE_SIZE_MAX) {
        alert(`ขนาด Title ต้องอยู่ระหว่าง ${TITLE_SIZE_MIN}-${TITLE_SIZE_MAX} px`);
        return;
      }
    }

    const descFieldsFilled = [editState.descTh.trim(), editState.descEn.trim(), editState.descSize.trim()];
    const descAnyFilled = descFieldsFilled.some(Boolean);
    const descAllFilled = descFieldsFilled.every(Boolean);
    if (descAnyFilled && !descAllFilled) {
      alert('กรุณากรอก Description ให้ครบทั้ง TH, EN และขนาด');
      return;
    }
    let descSizeNum: number | null = null;
    if (descAllFilled) {
      descSizeNum = Number(editState.descSize);
      if (!Number.isFinite(descSizeNum) || descSizeNum < DESC_SIZE_MIN || descSizeNum > DESC_SIZE_MAX) {
        alert(`ขนาด Description ต้องอยู่ระหว่าง ${DESC_SIZE_MIN}-${DESC_SIZE_MAX} px`);
        return;
      }
    }

    const packedTitle = titleAllFilled ? packBannerField(editState.titleTh, editState.titleEn, titleSizeNum) : null;
    const packedDescription = descAllFilled ? packBannerField(editState.descTh, editState.descEn, descSizeNum) : null;

    setEditSaving(true);
    try {
      const res = await fetch(withBasePath(`/api/banners/${bannerId}`), {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: packedTitle,
          description: packedDescription,
          linkUrl: editState.linkUrl || null,
        }),
      });
      if (!res.ok) throw new Error('Failed to update banner');
      setEditingId(null);
      setEditState(null);
      fetchBanners();
    } catch {
      alert('ไม่สามารถบันทึกการแก้ไขได้');
    } finally {
      setEditSaving(false);
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    try {
      const response = await fetch(withBasePath(`/api/banners/${banner.id}`), {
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
            {/* Title Group */}
            <div className="border border-gray-200 rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800">หัวข้อ (Title)</h3>
                <span className="text-xs text-gray-500">
                  กรอกครบทั้ง 3 ช่อง หรือเว้นว่างทั้งหมด
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title (TH)
                  </label>
                  <input
                    type="text"
                    value={newBanner.titleTh}
                    onChange={(e) => setNewBanner(prev => ({ ...prev, titleTh: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="ข้อความภาษาไทย"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title (EN)
                  </label>
                  <input
                    type="text"
                    value={newBanner.titleEn}
                    onChange={(e) => setNewBanner(prev => ({ ...prev, titleEn: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="English text"
                  />
                </div>
              </div>

              <div className="max-w-xs">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ขนาดตัวอักษร Title (px)
                </label>
                <input
                  type="number"
                  min={TITLE_SIZE_MIN}
                  max={TITLE_SIZE_MAX}
                  value={newBanner.titleSize}
                  onChange={(e) => setNewBanner(prev => ({ ...prev, titleSize: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  placeholder={`${TITLE_SIZE_MIN}-${TITLE_SIZE_MAX}`}
                />
              </div>
            </div>

            {/* Description Group */}
            <div className="border border-gray-200 rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800">คำบรรยาย (Description)</h3>
                <span className="text-xs text-gray-500">
                  กรอกครบทั้ง 3 ช่อง หรือเว้นว่างทั้งหมด
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (TH)
                  </label>
                  <textarea
                    rows={3}
                    value={newBanner.descTh}
                    onChange={(e) => setNewBanner(prev => ({ ...prev, descTh: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
                    placeholder="คำบรรยายภาษาไทย"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (EN)
                  </label>
                  <textarea
                    rows={3}
                    value={newBanner.descEn}
                    onChange={(e) => setNewBanner(prev => ({ ...prev, descEn: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
                    placeholder="English description"
                  />
                </div>
              </div>

              <div className="max-w-xs">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ขนาดตัวอักษร Description (px)
                </label>
                <input
                  type="number"
                  min={DESC_SIZE_MIN}
                  max={DESC_SIZE_MAX}
                  value={newBanner.descSize}
                  onChange={(e) => setNewBanner(prev => ({ ...prev, descSize: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  placeholder={`${DESC_SIZE_MIN}-${DESC_SIZE_MAX}`}
                />
              </div>
            </div>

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
              </label>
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
              {banners.map((banner) => {
                const titleParsed = parseBannerField(banner.title);
                const descParsed = parseBannerField(banner.description);
                return (
                  <div key={banner.id} className="border border-gray-200 rounded-lg overflow-hidden flex flex-col md:flex-row">
                    <div className="w-full md:w-64 h-48 md:h-auto relative flex-shrink-0">
                      <img
                        src={banner.imageUrl}
                        alt={titleParsed.textTh || 'Banner'}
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
                      {editingId === banner.id && editState ? (
                        <div className="space-y-4">
                          <p className="text-sm font-semibold text-gray-700">แก้ไข Banner</p>
                          {/* Title */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Title (TH)</label>
                              <input
                                type="text"
                                value={editState.titleTh}
                                onChange={(e) => setEditState(prev => prev ? { ...prev, titleTh: e.target.value } : prev)}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Title (EN)</label>
                              <input
                                type="text"
                                value={editState.titleEn}
                                onChange={(e) => setEditState(prev => prev ? { ...prev, titleEn: e.target.value } : prev)}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">ขนาด Title (px)</label>
                              <input
                                type="number"
                                min={TITLE_SIZE_MIN}
                                max={TITLE_SIZE_MAX}
                                value={editState.titleSize}
                                onChange={(e) => setEditState(prev => prev ? { ...prev, titleSize: e.target.value } : prev)}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
                                placeholder={`${TITLE_SIZE_MIN}-${TITLE_SIZE_MAX}`}
                              />
                            </div>
                          </div>
                          {/* Description */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Description (TH)</label>
                              <input
                                type="text"
                                value={editState.descTh}
                                onChange={(e) => setEditState(prev => prev ? { ...prev, descTh: e.target.value } : prev)}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Description (EN)</label>
                              <input
                                type="text"
                                value={editState.descEn}
                                onChange={(e) => setEditState(prev => prev ? { ...prev, descEn: e.target.value } : prev)}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">ขนาด Description (px)</label>
                              <input
                                type="number"
                                min={DESC_SIZE_MIN}
                                max={DESC_SIZE_MAX}
                                value={editState.descSize}
                                onChange={(e) => setEditState(prev => prev ? { ...prev, descSize: e.target.value } : prev)}
                                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
                                placeholder={`${DESC_SIZE_MIN}-${DESC_SIZE_MAX}`}
                              />
                            </div>
                          </div>
                          {/* Link URL */}
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">ลิงก์ (URL)</label>
                            <input
                              type="url"
                              value={editState.linkUrl}
                              onChange={(e) => setEditState(prev => prev ? { ...prev, linkUrl: e.target.value } : prev)}
                              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400"
                              placeholder="https://..."
                            />
                          </div>
                          {/* Action buttons */}
                          <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                              onClick={() => { setEditingId(null); setEditState(null); }}
                              className="px-4 py-2 text-sm rounded bg-gray-100 text-gray-600 hover:bg-gray-200"
                            >
                              ยกเลิก
                            </button>
                            <button
                              onClick={() => handleEditSave(banner.id)}
                              disabled={editSaving}
                              className="px-4 py-2 text-sm rounded bg-yellow-500 text-white hover:bg-yellow-600 disabled:opacity-50"
                            >
                              {editSaving ? 'กำลังบันทึก...' : 'บันทึก'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                              {titleParsed.textTh || `Banner #${banner.id}`}
                              {titleParsed.size !== null && (
                                <span className="ml-2 text-xs font-normal text-gray-500">
                                  ({titleParsed.size}px)
                                </span>
                              )}
                            </h3>
                            {descParsed.textTh && (
                              <p className="text-gray-600 mb-2">
                                {descParsed.textTh}
                                {descParsed.size !== null && (
                                  <span className="ml-2 text-xs text-gray-500">
                                    ({descParsed.size}px)
                                  </span>
                                )}
                              </p>
                            )}
                            {banner.linkUrl && (
                              <p className="text-sm text-blue-600 truncate">
                                ลิงก์: {banner.linkUrl}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center justify-end gap-3 mt-4">
                            <button
                              onClick={() => handleEditOpen(banner)}
                              className="px-4 py-2 rounded text-sm font-medium bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                            >
                              แก้ไข
                            </button>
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
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
