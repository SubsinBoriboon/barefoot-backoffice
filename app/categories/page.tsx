'use client';

import { withBasePath } from '@/utils/basePath';

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import CategoryEditModal from '../components/CategoryEditModal';
import Link from 'next/link';
import { SearchIcon, DownloadIcon, EyeIcon, EditIcon, TrashIcon } from '../components/icons';
import DateRangeFilter from '../components/DateRangeFilter';

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imgUrl: string | null;
  type: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    products: number;
  };
}

interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pagination, setPagination] = useState<PaginationInfo>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [isDownloading, setIsDownloading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [toggleLoading, setToggleLoading] = useState<number | null>(null);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Fetch categories from API
  const fetchCategories = useCallback(async (search = '', start?: string, end?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (start) params.append('startDate', start);
      if (end) params.append('endDate', end);

      const response = await fetch(withBasePath(`/api/categories?${params}`), {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = withBasePath('/login');
          return;
        }
        throw new Error('Failed to fetch categories');
      }

      const result = await response.json();
      let data: Category[] = result.data || [];

      // Client-side search filter
      if (search) {
        data = data.filter((cat: Category) =>
          cat.name.toLowerCase().includes(search.toLowerCase()) ||
          cat.slug.toLowerCase().includes(search.toLowerCase())
        );
      }

      setCategories(data);
      setPagination({
        total: data.length,
        page: 1,
        limit: 10,
        totalPages: Math.ceil(data.length / 10),
      });
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('ไม่สามารถโหลดข้อมูลหมวดหมู่ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories(searchQuery, startDate, endDate);
  }, [fetchCategories, startDate, endDate]);

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCategories(searchQuery, startDate, endDate);
  };

  // Toggle category selection
  const toggleCategory = (id: number) => {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  // Toggle all categories
  const toggleAll = () => {
    if (selectedCategories.length === categories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(categories.map(c => c.id));
    }
  };

  // Toggle category active status
  const handleToggleActive = async (category: Category) => {
    setToggleLoading(category.id);
    try {
      const response = await fetch(withBasePath(`/api/categories/${category.id}`), {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !category.isActive }),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to update category');
      }

      setCategories(prev =>
        prev.map(c => c.id === category.id ? { ...c, isActive: !c.isActive } : c)
      );
    } catch (err) {
      console.error('Error toggling category status:', err);
      alert(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเปลี่ยนสถานะหมวดหมู่');
    } finally {
      setToggleLoading(null);
    }
  };

  // Delete category
  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`คุณต้องการลบหมวดหมู่ "${name}" หรือไม่?`)) {
      return;
    }

    setDeleteLoading(id);
    try {
      const response = await fetch(withBasePath(`/api/categories/${id}`), {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to delete category');
      }

      // Refresh categories list
      fetchCategories(searchQuery);
    } catch (err) {
      console.error('Error deleting category:', err);
      alert(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการลบหมวดหมู่');
    } finally {
      setDeleteLoading(null);
    }
  };

  // Download CSV
  const downloadCSV = async () => {
    setIsDownloading(true);
    try {
      if (categories.length === 0) {
        alert('ไม่มีข้อมูลหมวดหมู่สำหรับ export');
        return;
      }

      const headers = ['ID', 'ชื่อหมวดหมู่', 'Slug', 'คำอธิบาย', 'ประเภท', 'ลำดับ', 'สถานะ', 'วันที่สร้าง'];

      const rows = categories.map(cat => [
        cat.id,
        cat.name,
        cat.slug,
        cat.description || '',
        cat.type,
        cat.sortOrder,
        cat.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน',
        new Date(cat.createdAt).toLocaleDateString('th-TH'),
      ]);

      const escapeCSV = (value: string | number) => {
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const csvContent = [
        headers.map(escapeCSV).join(','),
        ...rows.map(row => row.map(escapeCSV).join(',')),
      ].join('\n');

      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `categories_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading CSV:', err);
      alert('เกิดข้อผิดพลาดในการ download CSV');
    } finally {
      setIsDownloading(false);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get type label
  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      RUNNING: 'Running',
      CASUAL: 'Casual',
      SANDALS: 'Sandals',
      BOOTS: 'Boots',
      OTHER: 'อื่นๆ',
    };
    return labels[type] || type;
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6 max-w-[1440px] mx-auto font-['Anuphan',sans-serif]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-[32px] font-bold text-[#101828]">จัดการหมวดหมู่สินค้า</h1>
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        </div>

        {/* Search and Filter */}
        <form onSubmit={handleSearch} className="flex flex-col xl:flex-row items-center gap-4">
          <div className="flex-1 relative w-full">
            <input
              type="text"
              placeholder="ค้นหาหมวดหมู่..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 text-gray-700 whitespace-nowrap"
          >
            ค้นหา
          </button>
          <button
            type="button"
            onClick={downloadCSV}
            disabled={isDownloading}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2 disabled:opacity-50"
          >
            {isDownloading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>กำลังดาวน์โหลด...</span>
              </>
            ) : (
              <>
                <DownloadIcon className="w-5 h-5" />
                <span>Download CSV</span>
              </>
            )}
          </button>
          <Link
            href="/categories/new"
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center gap-2 font-medium"
          >
            <span>+</span>
            <span>เพิ่มหมวดหมู่</span>
          </Link>
        </form>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
            {error}
            <button onClick={() => fetchCategories()} className="ml-4 underline hover:no-underline">
              ลองใหม่
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-lg shadow border border-gray-200 p-8 text-center text-gray-500">
            กำลังโหลดข้อมูล...
          </div>
        )}

        {/* Categories Table */}
        {!loading && !error && (
          <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedCategories.length === categories.length && categories.length > 0}
                        onChange={toggleAll}
                        className="rounded border-gray-300"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        หมวดหมู่ <span className="text-xs">↕</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Slug</th>

                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ประเภท</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">สถานะ</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        วันที่เพิ่ม <span className="text-xs">↕</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {categories.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                        ไม่พบข้อมูลหมวดหมู่
                      </td>
                    </tr>
                  ) : (
                    categories.map((category) => (
                      <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(category.id)}
                            onChange={() => toggleCategory(category.id)}
                            className="rounded border-gray-300"
                          />
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-gray-900">{category.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600 font-mono">{category.slug}</td>

                        <td className="px-4 py-4 text-sm text-gray-600">{getTypeLabel(category.type)}</td>
                        <td className="px-4 py-4">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${category.isActive
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                              }`}
                          >
                            {category.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{formatDate(category.createdAt)}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleToggleActive(category)}
                              disabled={toggleLoading === category.id}
                              className={`disabled:opacity-50 transition-colors ${category.isActive ? 'text-green-600 hover:text-green-800' : 'text-gray-400 hover:text-gray-600'}`}
                              title={category.isActive ? 'คลิกเพื่อปิดใช้งาน' : 'คลิกเพื่อเปิดใช้งาน'}
                            >
                              <EyeIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => setEditCategory(category)}
                              className="text-gray-600 hover:text-gray-900"
                              title="แก้ไข"
                            >
                              <EditIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(category.id, category.name)}
                              disabled={deleteLoading === category.id}
                              className="text-red-600 hover:text-red-900 disabled:opacity-50"
                              title="ลบ"
                            >
                              {deleteLoading === category.id ? (
                                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                              ) : (
                                <TrashIcon className="w-5 h-5" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                แสดง {categories.length} รายการ
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchCategories(searchQuery)}
                  className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm"
                >
                  รีเฟรช
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <CategoryEditModal
        category={editCategory}
        isOpen={!!editCategory}
        onClose={() => setEditCategory(null)}
        onSave={() => fetchCategories(searchQuery)}
      />
    </DashboardLayout>
  );
}
