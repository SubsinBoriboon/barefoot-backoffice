'use client';

import { withBasePath } from '@/utils/basePath';

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Link from 'next/link';
import Image from 'next/image';
import { SearchIcon, DownloadIcon, EyeIcon, ChevronDownIcon, CalendarIcon } from '../components/icons';
import DateRangeFilter from '../components/DateRangeFilter';

type OrderStatusFilter = 'all' | 'pending' | 'preorder' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded' | 'tax_invoice';

interface OrderItem {
  productName: string;
  variantDetails: string;
  product: {
    images: { imageUrl: string }[];
  };
}

interface Order {
  id: number;
  orderNumber: string;
  orderType: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  requestTaxInvoice: boolean;
  orderItems: OrderItem[];
  user?: {
    email: string;
    firstName: string;
    lastName: string;
  };
}

interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const statusMap: Record<string, { label: string; color: string; bgColor: string }> = {
  PENDING: { label: 'รอชำระเงิน', color: '#667085', bgColor: '#F2F4F7' },
  CONFIRMED: { label: 'ยืนยันแล้ว', color: '#FE9A00', bgColor: '#FFF9E5' },
  PROCESSING: { label: 'เตรียมจัดส่ง', color: '#FE9A00', bgColor: '#FFF9E5' },
  SHIPPED: { label: 'จัดส่งแล้ว', color: '#12B76A', bgColor: '#ECFDF3' },
  DELIVERED: { label: 'สำเร็จ', color: '#12B76A', bgColor: '#ECFDF3' },
  CANCELLED: { label: 'ยกเลิก', color: '#F04438', bgColor: '#FEF3F2' },
  REFUNDED: { label: 'คืนเงินแล้ว', color: '#667085', bgColor: '#F2F4F7' },
};

export default function OrdersPage() {
  const [activeFilter, setActiveFilter] = useState<OrderStatusFilter>('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchOrders = useCallback(async (page = 1, search = '', status?: string, start?: string, end?: string) => {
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

      if (status === 'tax_invoice') {
        params.append('requestTaxInvoice', 'true');
      } else if (status === 'processing') {
        // เตรียมจัดส่ง = CONFIRMED ที่ยังไม่มีเลขพัสดุ
        params.append('status', 'CONFIRMED');
        params.append('hasTrackingNumber', 'false');
      } else if (status === 'shipped') {
        // จัดส่งแล้ว = CONFIRMED ที่มีเลขพัสดุแล้ว
        params.append('status', 'CONFIRMED');
        params.append('hasTrackingNumber', 'true');
      } else {
        const statusApiMap: Record<string, string> = {
          pending: 'PENDING',
          delivered: 'DELIVERED',
          cancelled: 'CANCELLED',
          refunded: 'REFUNDED',
        };
        const apiStatus = statusApiMap[status || ''];
        if (apiStatus) params.append('status', apiStatus);
      }

      const response = await fetch(withBasePath(`/api/orders?${params}`), {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = withBasePath('/login');
          return;
        }
        throw new Error('Failed to fetch orders');
      }

      const data = await response.json();
      setOrders(data.data.items);
      setPagination(data.data.pagination);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('ไม่สามารถโหลดข้อมูลคำสั่งซื้อได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(1, searchQuery, activeFilter, startDate, endDate);
  }, [fetchOrders, activeFilter, startDate, endDate]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders(1, searchQuery, activeFilter, startDate, endDate);
  };

  const handleFilterChange = (filter: OrderStatusFilter) => {
    setActiveFilter(filter);
    fetchOrders(1, searchQuery, filter);
  };

  const handlePageChange = (newPage: number) => {
    fetchOrders(newPage, searchQuery, activeFilter, startDate, endDate);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
    }).format(price).replace('THB', '฿');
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

  const downloadCSV = async () => {
    setIsDownloading(true);
    try {
      const params = new URLSearchParams({ page: '1', limit: '1000' });
      if (searchQuery) params.append('search', searchQuery);
      if (activeFilter !== 'all') params.append('status', activeFilter.toUpperCase());

      const response = await fetch(withBasePath(`/api/orders?${params}`), { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch orders for export');

      const data = await response.json();
      const ordersToExport: Order[] = data.data.items;

      if (ordersToExport.length === 0) {
        alert('ไม่มีข้อมูลคำสั่งซื้อสำหรับ export');
        return;
      }

      const headers = ['หมายเลขคำสั่งซื้อ', 'วันที่สั่งซื้อ', 'ชื่อลูกค้า', 'สินค้า', 'จำนวนรายการ', 'ราคารวม', 'สถานะ'];
      const rows = ordersToExport.map((order) => {
        const customerName = order.user ? `${order.user.firstName} ${order.user.lastName}` : 'Guest';
        const productName = order.orderItems[0]?.productName || '';
        const status = statusMap[order.status]?.label || order.status;
        return [order.orderNumber, new Date(order.createdAt).toLocaleDateString('th-TH'), customerName, productName, order.orderItems.length, order.totalAmount, status];
      });

      const escapeCSV = (value: string | number) => {
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) return `"${str.replace(/"/g, '""')}"`;
        return str;
      };

      const csvContent = ['\uFEFF', headers.map(escapeCSV).join(','), ...rows.map(row => row.map(escapeCSV).join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `orders_${new Date().toISOString().split('T')[0]}.csv`;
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
          <h1 className="text-[32px] font-bold text-[#101828]"></h1>
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 bg-[#f9fafb] p-1 rounded-xl w-fit border border-[#f2f4f7]">
          {[
            { id: 'all', label: 'ทั้งหมด' },
            { id: 'pending', label: 'รอชำระเงิน' },
            { id: 'processing', label: 'เตรียมจัดส่ง' },
            { id: 'shipped', label: 'จัดส่งแล้ว' },
            { id: 'delivered', label: 'สำเร็จ' },
            { id: 'cancelled', label: 'ยกเลิก' },
            { id: 'tax_invoice', label: 'ใบกำกับภาษี' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleFilterChange(tab.id as OrderStatusFilter)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeFilter === tab.id
                  ? 'bg-white text-[#ffc627] shadow-sm'
                  : 'text-[#667085] hover:text-[#101828] hover:bg-white/50'
                }`}
            >
              {tab.label}
              {activeFilter === tab.id && pagination.total > 0 && (
                <span className="ml-2 px-1.5 py-0.5 bg-[#fff9e5] text-[#fe9a00] rounded text-[10px] border border-[#e5e5e5]">
                  {pagination.total}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search and Actions */}
        <div className="flex flex-col xl:flex-row items-center gap-4 bg-white p-4 rounded-xl border border-[#e5e5e5] shadow-sm">
          <form onSubmit={handleSearch} className="flex-1 w-full relative">
            <input
              type="text"
              placeholder="ค้นหาจากหมายเลขคำสั่งซื้อ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-[44px] px-11 rounded-lg border border-[#d0d5dd] bg-white text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#ffc627]/20 focus:border-[#ffc627] transition-all placeholder:text-[#667085]"
            />
            <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#667085] w-5 h-5" />
            <button type="submit" className="hidden">ค้นหา</button>
          </form>

          <button
            onClick={downloadCSV}
            disabled={isDownloading}
            className="h-[44px] px-4 bg-white border border-[#d0d5dd] rounded-lg hover:bg-[#f9fafb] text-[#344054] flex items-center gap-2 font-semibold transition-all disabled:opacity-50"
          >
            {isDownloading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#ffc627] border-t-transparent"></div>
            ) : (
              <DownloadIcon className="w-5 h-5" />
            )}
            <span>Export CSV</span>
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-[#fef3f2] border border-[#fee4e2] rounded-lg p-4 text-[#b42318] flex items-center justify-between">
            <span className="font-medium">{error}</span>
            <button onClick={() => fetchOrders()} className="text-[14px] font-bold underline hover:no-underline">
              ลองใหม่อีกครั้ง
            </button>
          </div>
        )}

        {/* Orders Table */}
        <div className="bg-white rounded-xl border border-[#e5e5e5] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f9fafb] border-b border-[#eaecf0]">
                  <th className="px-6 py-4 text-[12px] font-bold text-[#667085] uppercase tracking-wider">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-[#101828]">
                      รายละเอียดคำสั่งซื้อ
                      <ChevronDownIcon className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="px-6 py-4 text-[12px] font-bold text-[#667085] uppercase tracking-wider">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-[#101828]">
                      วันที่สั่งซื้อ
                      <ChevronDownIcon className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="px-6 py-4 text-[12px] font-bold text-[#667085] uppercase tracking-wider">ลูกค้า</th>
                  <th className="px-6 py-4 text-[12px] font-bold text-[#667085] uppercase tracking-wider">ราคารวม</th>
                  <th className="px-6 py-4 text-[12px] font-bold text-[#667085] uppercase tracking-wider">ใบกำกับภาษี</th>
                  <th className="px-6 py-4 text-[12px] font-bold text-[#667085] uppercase tracking-wider">สถานะ</th>
                  <th className="px-6 py-4 text-[12px] font-bold text-[#667085] uppercase tracking-wider"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eaecf0]">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={7} className="px-6 py-8">
                        <div className="h-10 bg-gray-50 rounded-lg w-full"></div>
                      </td>
                    </tr>
                  ))
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 bg-[#f2f4f7] rounded-full flex items-center justify-center text-[#667085]">
                          <SearchIcon className="w-6 h-6" />
                        </div>
                        <p className="text-[#101828] font-bold text-lg mt-2">ไม่พบรายการคำสั่งซื้อ</p>
                        <p className="text-[#667085]">ลองเปลี่ยนคำค้นหาหรือตัวกรองอื่น</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="group hover:bg-[#f9fafb] transition-all">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-[48px] h-[48px] relative bg-[#f9fafb] rounded-lg border border-[#eaecf0] overflow-hidden flex-shrink-0">
                            {order.orderItems[0]?.product?.images[0]?.imageUrl ? (
                              <Image
                                src={order.orderItems[0].product.images[0].imageUrl}
                                alt={order.orderItems[0].productName}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#667085] text-xs">No Img</div>
                            )}
                          </div>
                          <div>
                            <p className="text-[14px] font-bold text-[#101828]">{order.orderNumber}</p>
                            <p className="text-[12px] text-[#667085] mt-0.5 line-clamp-1">
                              {order.orderItems[0]?.productName || 'ไม่มีข้อมูลสินค้า'}
                              {order.orderItems.length > 1 && <span className="text-[#ffc627] ml-1">+{order.orderItems.length - 1} รายการ</span>}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-[14px] text-[#475467] font-medium">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-[14px] font-bold text-[#101828]">
                          {order.user ? `${order.user.firstName} ${order.user.lastName}` : 'Guest Customer'}
                        </p>
                        <p className="text-[12px] text-[#667085]">{order.user?.email || '-'}</p>
                      </td>
                      <td className="px-6 py-5 text-[14px] font-bold text-[#101828]">
                        {formatPrice(Number(order.totalAmount))}
                      </td>
                      <td className="px-6 py-5">
                        {order.requestTaxInvoice ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-bold bg-[#EFF8FF] text-[#175CD3] border border-[#B2DDFF]">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" /></svg>
                            ขอใบกำกับ
                          </span>
                        ) : (
                          <span className="text-[12px] text-[#98A2B3]">-</span>
                        )}
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className="px-3 py-1 rounded-full text-[12px] font-bold border"
                          style={{
                            color: statusMap[order.status]?.color || '#667085',
                            backgroundColor: statusMap[order.status]?.bgColor || '#F2F4F7',
                            borderColor: `${statusMap[order.status]?.color}20` || '#f2f4f7'
                          }}
                        >
                          {statusMap[order.status]?.label || order.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <Link
                          href={`/orders/${order.id}`}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#f9fafb] text-[#344054] rounded-lg border border-[#d0d5dd] hover:bg-[#eaecf0] text-[13px] font-bold transition-all"
                        >
                          <EyeIcon className="w-4 h-4" />
                          <span>ดูรายละเอียด</span>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && orders.length > 0 && (
            <div className="px-6 py-4 border-t border-[#eaecf0] flex items-center justify-between bg-white">
              <p className="text-[14px] text-[#475467]">
                แสดง <span className="font-bold text-[#101828]">{((pagination.page - 1) * pagination.limit) + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)}</span> จาก <span className="font-bold text-[#101828]">{pagination.total}</span> รายการ
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 rounded-lg border border-[#d0d5dd] bg-white text-[#344054] text-[14px] font-bold hover:bg-[#f9fafb] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
                  ก่อนหน้า
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-lg text-[14px] font-bold transition-all ${pageNum === pagination.page
                            ? 'bg-[#ffc627]/10 text-[#fe9a00] border border-[#ffc627]'
                            : 'text-[#475467] hover:bg-[#f9fafb]'
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-4 py-2 rounded-lg border border-[#d0d5dd] bg-white text-[#344054] text-[14px] font-bold hover:bg-[#f9fafb] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  ถัดไป
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
