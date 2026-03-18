'use client';

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Link from 'next/link';
import { SearchIcon, DownloadIcon, EyeIcon, EditIcon, TrashIcon } from '../components/icons';
import DateRangeFilter from '../components/DateRangeFilter';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';

interface Promotion {
  id: number;
  code: string;
  name: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  usageLimit: number | null;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
}

interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [selectedPromotions, setSelectedPromotions] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchPromotions = useCallback(async (page = 1, search = '', start?: string, end?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      if (search) params.append('search', search);
      if (start) params.append('startDate', start);
      if (end) params.append('endDate', end);

      const response = await fetch(`${basePath}/api/promotions?${params}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = '/login';
          return;
        }
        throw new Error('Failed to fetch promotions');
      }

      const data = await response.json();
      setPromotions(data.data.items);
      setPagination(data.data.pagination);
    } catch (err) {
      console.error('Error fetching promotions:', err);
      setError('ไม่สามารถโหลดข้อมูลโปรโมชั่นได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPromotions(1, searchQuery, startDate, endDate);
  }, [fetchPromotions, startDate, endDate]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPromotions(1, searchQuery, startDate, endDate);
  };

  const handlePageChange = (newPage: number) => {
    fetchPromotions(newPage, searchQuery, startDate, endDate);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('คุณต้องการลบโปรโมชั่นนี้หรือไม่?')) return;

    try {
      const response = await fetch(`${basePath}/api/promotions/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete promotion');
      }

      // Refresh the list
      fetchPromotions(pagination.page, searchQuery);
    } catch (err) {
      console.error('Error deleting promotion:', err);
      alert('ไม่สามารถลบโปรโมชั่นได้');
    }
  };

  const togglePromotion = (id: number) => {
    setSelectedPromotions(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedPromotions.length === promotions.length) {
      setSelectedPromotions([]);
    } else {
      setSelectedPromotions(promotions.map(p => p.id));
    }
  };

  const formatDiscount = (type: string, value: number) => {
    return type === 'PERCENTAGE' ? `${value}%` : `฿${value.toLocaleString()}`;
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

  // Download promotions as CSV
  const downloadCSV = async () => {
    setIsDownloading(true);
    try {
      // Fetch all promotions for export
      const params = new URLSearchParams({
        page: '1',
        limit: '1000',
      });
      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(`${basePath}/api/promotions?${params}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch promotions for export');
      }

      const data = await response.json();
      const promotionsToExport: Promotion[] = data.data.items;

      if (promotionsToExport.length === 0) {
        alert('ไม่มีข้อมูลโปรโมชั่นสำหรับ export');
        return;
      }

      const headers = [
        'ID',
        'ชื่อโปรโมชั่น',
        'รหัส',
        'ประเภทส่วนลด',
        'มูลค่าส่วนลด',
        'จำนวนจำกัด',
        'ใช้แล้ว',
        'วันที่เริ่ม',
        'วันที่สิ้นสุด',
        'สถานะ',
      ];

      const rows = promotionsToExport.map((promo) => [
        promo.id,
        promo.name,
        promo.code,
        promo.discountType === 'PERCENTAGE' ? 'เปอร์เซ็นต์' : 'จำนวนเงิน',
        promo.discountType === 'PERCENTAGE' ? `${promo.discountValue}%` : promo.discountValue,
        promo.usageLimit ?? 'ไม่จำกัด',
        promo.usedCount,
        new Date(promo.validFrom).toLocaleDateString('th-TH'),
        new Date(promo.validUntil).toLocaleDateString('th-TH'),
        promo.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน',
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
      link.setAttribute('download', `promotions_${new Date().toISOString().split('T')[0]}.csv`);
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
      <div className="p-6 space-y-6 max-w-[1440px] mx-auto font-['Anuphan',sans-serif]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-[32px] font-bold text-[#101828]">จัดการโปรโมชั่น</h1>
          <DateRangeFilter 
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        </div>

        {/* Search and Actions */}
        <form onSubmit={handleSearch} className="flex flex-col xl:flex-row items-center gap-4">
          <div className="flex-1 relative w-full">
            <input
              type="text"
              placeholder="ค้นหาจากชื่อโปรโมชั่น หรือรหัส"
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
            href="/promotions/new"
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center gap-2 font-medium"
          >
            <span>+</span>
            <span>เพิ่มโปรโมชั่น</span>
          </Link>
        </form>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
            {error}
            <button 
              onClick={() => fetchPromotions()} 
              className="ml-4 underline hover:no-underline"
            >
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

        {/* Promotions Table */}
        {!loading && !error && (
          <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedPromotions.length === promotions.length && promotions.length > 0}
                        onChange={toggleAll}
                        className="rounded border-gray-300"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        ชื่อโปรโมชั่น <span className="text-xs">↕</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">รหัส</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ส่วนลด</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">จำนวน</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ใช้แล้ว</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        วันที่เริ่ม <span className="text-xs">↕</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        วันที่สิ้นสุด <span className="text-xs">↕</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">สถานะ</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {promotions.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-gray-500">
                        ไม่พบข้อมูลโปรโมชั่น
                      </td>
                    </tr>
                  ) : (
                    promotions.map((promotion) => (
                      <tr key={promotion.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={selectedPromotions.includes(promotion.id)}
                            onChange={() => togglePromotion(promotion.id)}
                            className="rounded border-gray-300"
                          />
                        </td>
                        <td className="px-4 py-4 text-sm font-medium text-gray-900">{promotion.name}</td>
                        <td className="px-4 py-4 text-sm text-gray-600 font-mono">{promotion.code}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {formatDiscount(promotion.discountType, promotion.discountValue)}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {promotion.usageLimit?.toLocaleString() ?? 'ไม่จำกัด'}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{promotion.usedCount.toLocaleString()}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{formatDate(promotion.validFrom)}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{formatDate(promotion.validUntil)}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            promotion.isActive 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {promotion.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <Link href={`/promotions/${promotion.id}`} className="text-gray-600 hover:text-gray-900">
                              <EyeIcon className="w-5 h-5" />
                            </Link>
                            <Link href={`/promotions/${promotion.id}/edit`} className="text-gray-600 hover:text-gray-900">
                              <EditIcon className="w-5 h-5" />
                            </Link>
                            <button 
                              onClick={() => handleDelete(promotion.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="w-5 h-5" />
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
                แสดง {((pagination.page - 1) * pagination.limit) + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} จาก {pagination.total} รายการ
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
                      className={`px-3 py-2 rounded-lg text-sm ${
                        pageNum === pagination.page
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
    </DashboardLayout>
  );
}
