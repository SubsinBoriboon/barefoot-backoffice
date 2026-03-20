'use client';

import { withBasePath } from '@/utils/basePath';
import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import ProductTypeModal from '../components/ProductTypeModal';
import { SearchIcon, EditIcon, TrashIcon } from '../components/icons';

interface ProductType {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function ProductTypesPage() {
  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [editProductType, setEditProductType] = useState<ProductType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchProductTypes = useCallback(async (search = '') => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);

      const response = await fetch(withBasePath(`/api/product-types?${params}`), {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = withBasePath('/login');
          return;
        }
        throw new Error('Failed to fetch product types');
      }

      const result = await response.json();
      setProductTypes(result.data || []);
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProductTypes();
  }, [fetchProductTypes]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProductTypes(searchQuery);
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`คุณต้องการลบประเภทสินค้า "${name}" หรือไม่?`)) return;

    setDeleteLoading(id);
    try {
      const response = await fetch(withBasePath(`/api/product-types/${id}`), {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to delete product type');
      }

      fetchProductTypes(searchQuery);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการลบ');
    } finally {
      setDeleteLoading(null);
    }
  };

  const openCreateModal = () => {
    setEditProductType(null);
    setIsModalOpen(true);
  };

  const openEditModal = (productType: ProductType) => {
    setEditProductType(productType);
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6 max-w-[1440px] mx-auto font-['Anuphan',sans-serif]">
        <h1 className="text-[32px] font-bold text-[#101828]">จัดการประเภทสินค้า</h1>

        {/* Search + Add */}
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 relative w-full">
            <input
              type="text"
              placeholder="ค้นหาประเภทสินค้า..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 text-gray-700 whitespace-nowrap"
          >
            ค้นหา
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-medium whitespace-nowrap flex items-center gap-2"
          >
            <span>+</span>
            <span>เพิ่มประเภทสินค้า</span>
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
            {error}
            <button onClick={() => fetchProductTypes()} className="ml-4 underline hover:no-underline">
              ลองใหม่
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-lg shadow border border-gray-200 p-8 text-center text-gray-500">
            กำลังโหลดข้อมูล...
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ชื่อประเภทสินค้า</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Slug</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">สถานะ</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {productTypes.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                        ไม่พบข้อมูลประเภทสินค้า
                      </td>
                    </tr>
                  ) : (
                    productTypes.map((pt) => (
                      <tr key={pt.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-4 font-medium text-gray-900">{pt.name}</td>
                        <td className="px-4 py-4 text-sm text-gray-600 font-mono">{pt.slug}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            pt.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {pt.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => openEditModal(pt)}
                              className="text-gray-600 hover:text-gray-900"
                              title="แก้ไข"
                            >
                              <EditIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(pt.id, pt.name)}
                              disabled={deleteLoading === pt.id}
                              className="text-red-600 hover:text-red-900 disabled:opacity-50"
                              title="ลบ"
                            >
                              {deleteLoading === pt.id ? (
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
            <div className="px-4 py-4 border-t border-gray-200 text-sm text-gray-600">
              แสดง {productTypes.length} รายการ
            </div>
          </div>
        )}
      </div>

      <ProductTypeModal
        productType={editProductType}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={() => fetchProductTypes(searchQuery)}
      />
    </DashboardLayout>
  );
}
