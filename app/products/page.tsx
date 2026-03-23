'use client';

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import PromotionModal from '../components/PromotionModal';
import VariantManageModal from '../components/VariantManageModal';
import SkeletonProductTable from '../components/SkeletonProductTable';
import Link from 'next/link';
import DateRangeFilter from '../components/DateRangeFilter';
import { withBasePath } from '@/utils/basePath';
import { ProductDisplayStatus, STATUS_LABELS, STATUS_COLORS } from '@/utils/constants';

type FilterTab = 'all' | 'lowStock' | 'outOfStock' | 'published' | 'offline' | 'draft';


interface ProductVariant {
  id: number;
  color: string;
  size: string;
  stockQuantity: number;
  isActive: boolean;
}

interface ProductTranslation {
  name: string;
  locale: string;
}

interface Product {
  id: number;
  sku: string;
  basePrice: number;
  isActive: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'OFFLINE';
  createdAt: string;
  translations: ProductTranslation[];
  variants: ProductVariant[];
  category: {
    name: string;
  };
  images: { imageUrl: string }[];
}

interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function ProductsPage() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [isPromotionModalOpen, setIsPromotionModalOpen] = useState(false);
  const [variantProductId, setVariantProductId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchProducts = useCallback(async (page = 1, search = '', limit = 10, start?: string, end?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        status: activeFilter,
      });
      if (search) params.append('search', search);
      if (start) params.append('startDate', start);
      if (end) params.append('endDate', end);

      const response = await fetch(withBasePath(`/api/products?${params}`), {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = withBasePath('/login');
          return;
        }
        throw new Error('Failed to fetch products');
      }

      const data = await response.json();
      setProducts(data.data.items);
      setPagination(data.data.pagination);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('ไม่สามารถโหลดข้อมูลสินค้าได้');
    } finally {
      setLoading(false);
    }
  }, [activeFilter]);

  useEffect(() => {
    fetchProducts(1, searchQuery, pagination.limit, startDate, endDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchProducts, startDate, endDate]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts(1, searchQuery, pagination.limit, startDate, endDate);
  };

  const handlePageChange = (newPage: number) => {
    fetchProducts(newPage, searchQuery, pagination.limit, startDate, endDate);
  };

  const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLimit = parseInt(e.target.value);
    fetchProducts(1, searchQuery, newLimit);
  };

  const toggleProduct = (id: number) => {
    setSelectedProducts(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map(p => p.id));
    }
  };

  const getProductName = (product: Product) => {
    const thTranslation = product.translations.find(t => t.locale === 'th');
    const enTranslation = product.translations.find(t => t.locale === 'en');
    return thTranslation?.name || enTranslation?.name || 'ไม่มีชื่อ';
  };

  const getTotalStock = (variants: ProductVariant[]) => {
    return variants.reduce((sum, v) => sum + v.stockQuantity, 0);
  };

  const getProductStatus = (product: Product): ProductDisplayStatus => {
    const totalStock = getTotalStock(product.variants);
    if (product.status === 'DRAFT') return ProductDisplayStatus.DRAFT;
    if (product.status === 'OFFLINE') return ProductDisplayStatus.OFFLINE;
    if (totalStock === 0) return ProductDisplayStatus.OUT_OF_STOCK;
    if (totalStock < 5) return ProductDisplayStatus.LOW_STOCK;
    return ProductDisplayStatus.PUBLISHED;
  };

  const formatPrice = (price: number) => {
    return `฿${price.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`ยืนยันการลบสินค้า "${name}" ?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(withBasePath(`/api/products/${id}`), {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('ลบสินค้าไม่สำเร็จ');
      fetchProducts(pagination.page, searchQuery, pagination.limit, startDate, endDate);
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการลบสินค้า');
    } finally {
      setDeletingId(null);
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`ยืนยันการลบสินค้าที่เลือก ${selectedProducts.length} รายการ?`)) return;
    setIsBulkDeleting(true);
    try {
      for (const id of selectedProducts) {
        await fetch(withBasePath(`/api/products/${id}`), {
          method: 'DELETE',
          credentials: 'include',
        });
      }
      setSelectedProducts([]);
      fetchProducts(pagination.page, searchQuery, pagination.limit, startDate, endDate);
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการลบสินค้า');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // Download products as CSV
  const downloadCSV = async () => {
    setIsDownloading(true);
    try {
      // Fetch all products for export (no pagination limit)
      const params = new URLSearchParams({
        page: '1',
        limit: '1000', // Get all products
        status: activeFilter,
      });
      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(withBasePath(`/api/products?${params}`), {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch products for export');
      }

      const data = await response.json();
      const productsToExport: Product[] = data.data.items;

      if (productsToExport.length === 0) {
        alert('ไม่มีข้อมูลสินค้าสำหรับ export');
        return;
      }

      // CSV Headers
      const headers = [
        'ID',
        'SKU',
        'ชื่อสินค้า (TH)',
        'ชื่อสินค้า (EN)',
        'หมวดหมู่',
        'ราคา',
        'จำนวน Variants',
        'คงคลังรวม',
        'สถานะ',
        'วันที่เพิ่ม',
      ];

      // Generate CSV rows
      const rows = productsToExport.map((product) => {
        const thName = product.translations.find(t => t.locale === 'th')?.name || '';
        const enName = product.translations.find(t => t.locale === 'en')?.name || '';
        const totalStock = getTotalStock(product.variants);
        const statusEnum = getProductStatus(product);
        const status = STATUS_LABELS[statusEnum];
        const dateStr = new Date(product.createdAt).toLocaleDateString('th-TH');

        return [
          product.id,
          product.sku,
          thName,
          enName,
          product.category?.name || '',
          product.basePrice,
          product.variants.length,
          totalStock,
          status,
          dateStr,
        ];
      });

      // Convert to CSV string with proper escaping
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

      // Add BOM for Excel UTF-8 compatibility
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `products_${new Date().toISOString().split('T')[0]}.csv`);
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

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6 max-w-[1440px] mx-auto font-['Anuphan',sans-serif]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h5 className="text-[32px] font-bold text-[#101828]">เเสดงรายการสินค้า</h5>
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-2 font-medium ${activeFilter === 'all'
              ? 'border-b-2 border-yellow-500 text-gray-900'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            ทั้งหมด {pagination.total}
          </button>
          <button
            onClick={() => setActiveFilter('lowStock')}
            className={`px-4 py-2 font-medium ${activeFilter === 'lowStock'
              ? 'border-b-2 border-yellow-500 text-gray-900'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            สต็อกใกล้หมด
          </button>
          <button
            onClick={() => setActiveFilter('outOfStock')}
            className={`px-4 py-2 font-medium ${activeFilter === 'outOfStock'
              ? 'border-b-2 border-yellow-500 text-gray-900'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            สินค้าหมด
          </button>
          <button
            onClick={() => setActiveFilter('published')}
            className={`px-4 py-2 font-medium ${activeFilter === 'published'
              ? 'border-b-2 border-yellow-500 text-gray-900'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            เผยแพร่แล้ว
          </button>
          <button
            onClick={() => setActiveFilter('offline')}
            className={`px-4 py-2 font-medium ${activeFilter === 'offline'
              ? 'border-b-2 border-yellow-500 text-gray-900'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            สินค้าออฟไลน์
          </button>
          <button
            onClick={() => setActiveFilter('draft')}
            className={`px-4 py-2 font-medium ${activeFilter === 'draft'
              ? 'border-b-2 border-yellow-500 text-gray-900'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            ฉบับร่าง
          </button>
        </div>

        {/* Bulk Action Bar */}
        {selectedProducts.length > 0 && (
          <div className="flex items-center gap-3 px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg">
            <span className="text-sm font-medium text-red-700">เลือกแล้ว {selectedProducts.length} รายการ</span>
            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={isBulkDeleting}
              className="px-4 py-1.5 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isBulkDeleting ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>กำลังลบ...</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  </svg>
                  <span>ลบที่เลือก</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSelectedProducts([])}
              className="text-sm text-red-600 hover:underline"
            >
              ยกเลิก
            </button>
          </div>
        )}

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <form onSubmit={handleSearch} className="flex items-center gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="ค้นหาจาก SKU หรือ ชื่อสินค้า"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 text-gray-700"
            >
              ค้นหา
            </button>
            <button
              type="button"
              onClick={() => setIsPromotionModalOpen(true)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2"
            >
              <span>ตั้งค่าโปรโมชั่น</span>
            </button>
            <button
              onClick={downloadCSV}
              disabled={isDownloading}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isDownloading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>กำลังดาวน์โหลด...</span>
                </>
              ) : (
                <>
                  <span>Download CSV</span>
                </>
              )}
            </button>
            <Link
              href="/products/create"
              className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center gap-2 font-medium"
            >
              <span>+</span>
              <span>เพิ่มสินค้า</span>
            </Link>
          </form>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
            {error}
            <button onClick={() => fetchProducts()} className="ml-4 underline hover:no-underline">
              ลองใหม่
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && <SkeletonProductTable />}

        {/* Products Table */}
        {!loading && !error && (
          <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedProducts.length === products.length && products.length > 0}
                        onChange={toggleAll}
                        className="rounded border-gray-300"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        สินค้า <span className="text-xs">▼</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        SKU <span className="text-xs">▼</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">หมวดหมู่สินค้า</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">สต็อก</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ราคา</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        วันที่เพิ่มสินค้า <span className="text-xs">▼</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">สถานะ</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                        ไม่พบข้อมูลสินค้า
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => {
                      const status = getProductStatus(product);
                      return (
                        <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-4">
                            <input
                              type="checkbox"
                              checked={selectedProducts.includes(product.id)}
                              onChange={() => toggleProduct(product.id)}
                              className="rounded border-gray-300"
                            />
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center overflow-hidden">
                                {product.images[0] ? (
                                  <img
                                    src={product.images[0].imageUrl}
                                    alt={getProductName(product)}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="text-xl">👟</span>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900">{getProductName(product)}</p>
                                <p className="text-xs text-gray-500">{product.variants.length} Variants</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-600 font-mono">{product.sku}</td>
                          <td className="px-4 py-4 text-sm text-gray-600">{product.category?.name || '-'}</td>
                          <td className="px-4 py-4 text-sm text-gray-600">{getTotalStock(product.variants)}</td>
                          <td className="px-4 py-4 text-sm text-gray-600">{formatPrice(Number(product.basePrice))}</td>
                          <td className="px-4 py-4 text-sm text-gray-600">{formatDate(product.createdAt)}</td>
                          <td className="px-4 py-4">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS_COLORS[status] || 'bg-gray-100 text-gray-700'}`}>
                              {STATUS_LABELS[status]}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/products/${product.id}`}
                                className="text-gray-400 hover:text-blue-600 transition-colors"
                                title="ดูรายละเอียด"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                              </Link>
                              <Link
                                href={`/products/${product.id}/edit`}
                                className="text-gray-400 hover:text-orange-500 transition-colors"
                                title="แก้ไข"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                                  <path d="m15 5 4 4" />
                                </svg>
                              </Link>
                              <button
                                onClick={() => setVariantProductId(product.id)}
                                className="text-gray-400 hover:text-indigo-600 transition-colors"
                                title="จัดการ Variants (Stock)"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="m7.5 4.27 9 5.15" />
                                  <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                                  <path d="m3.3 7 8.7 5 8.7-5" />
                                  <path d="M12 22v-9.75" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDelete(product.id, getProductName(product))}
                                disabled={deletingId === product.id}
                                className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                                title="ลบสินค้า"
                              >
                                {deletingId === product.id ? (
                                  <svg className="animate-spin h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                  </svg>
                                ) : (
                                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 6h18" />
                                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                  </svg>
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <select
                  value={pagination.limit}
                  onChange={handleLimitChange}
                  className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm"
                >
                  <option value="10">10 รายการ</option>
                  <option value="20">20 รายการ</option>
                  <option value="50">50 รายการ</option>
                </select>
                <span className="text-sm text-gray-600">
                  แสดง {((pagination.page - 1) * pagination.limit) + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} จาก {pagination.total} รายการ
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  &lt; ก่อนหน้า
                </button>
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-3 py-2 rounded-lg text-sm ${pageNum === pagination.page
                        ? 'bg-yellow-500 text-white'
                        : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ถัดไป &gt;
                </button>
              </div>
            </div>
          </div>
        )}
      </div>


      <PromotionModal
        isOpen={isPromotionModalOpen}
        onClose={() => setIsPromotionModalOpen(false)}
        selectedProducts={selectedProducts}
      />

      {/* Variant Manage Modal */}
      <VariantManageModal
        isOpen={variantProductId !== null}
        productId={variantProductId}
        onClose={() => setVariantProductId(null)}
        onSuccess={() => fetchProducts()}
      />
    </DashboardLayout>
  );
}
