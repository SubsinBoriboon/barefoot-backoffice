'use client';

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Link from 'next/link';
import { SearchIcon, DownloadIcon } from '../components/icons';

type OrderStatus = 'all' | 'pending' | 'preorder' | 'preparing' | 'shipped' | 'completed' | 'canceled' | 'invoice';

interface OrderItem {
  productName: string;
  variantDetails: string;
}

interface Order {
  id: number;
  orderNumber: string;
  orderType: string;
  status: string;
  totalAmount: number;
  createdAt: string;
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

const statusColors: Record<string, string> = {
  'PENDING': 'bg-yellow-100 text-yellow-700',
  'CONFIRMED': 'bg-blue-100 text-blue-700',
  'PROCESSING': 'bg-orange-100 text-orange-700',
  'SHIPPED': 'bg-green-100 text-green-700',
  'DELIVERED': 'bg-green-100 text-green-700',
  'CANCELLED': 'bg-red-100 text-red-700',
  'REFUNDED': 'bg-gray-100 text-gray-700',
};

const statusLabels: Record<string, string> = {
  'PENDING': 'รอชำระเงิน',
  'CONFIRMED': 'ยืนยันแล้ว',
  'PROCESSING': 'เตรียมจัดส่ง',
  'SHIPPED': 'จัดส่งแล้ว',
  'DELIVERED': 'สำเร็จ',
  'CANCELLED': 'ยกเลิก',
  'REFUNDED': 'คืนเงินแล้ว',
};

export default function OrdersPage() {
  const [activeFilter, setActiveFilter] = useState<OrderStatus>('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  const fetchOrders = useCallback(async (page = 1, search = '', status?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      if (search) params.append('search', search);
      if (status && status !== 'all') params.append('status', status.toUpperCase());

      const response = await fetch(`/api/orders?${params}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = '/login';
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
    fetchOrders();
  }, [fetchOrders]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders(1, searchQuery, activeFilter);
  };

  const handleFilterChange = (filter: OrderStatus) => {
    setActiveFilter(filter);
    fetchOrders(1, searchQuery, filter);
  };

  const handlePageChange = (newPage: number) => {
    fetchOrders(newPage, searchQuery, activeFilter);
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

  // Download orders as CSV
  const downloadCSV = async () => {
    setIsDownloading(true);
    try {
      // Fetch all orders for export
      const params = new URLSearchParams({
        page: '1',
        limit: '1000',
      });
      if (searchQuery) params.append('search', searchQuery);
      if (activeFilter !== 'all') params.append('status', activeFilter.toUpperCase());

      const response = await fetch(`/api/orders?${params}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch orders for export');
      }

      const data = await response.json();
      const ordersToExport: Order[] = data.data.items;

      if (ordersToExport.length === 0) {
        alert('ไม่มีข้อมูลคำสั่งซื้อสำหรับ export');
        return;
      }

      const headers = [
        'หมายเลขคำสั่งซื้อ',
        'วันที่สั่งซื้อ',
        'ชื่อลูกค้า',
        'สินค้า',
        'จำนวนรายการ',
        'ราคารวม',
        'สถานะ',
      ];

      const rows = ordersToExport.map((order) => {
        const customerName = order.user 
          ? `${order.user.firstName} ${order.user.lastName}` 
          : 'Guest';
        const productName = order.orderItems[0]?.productName || '';
        const status = statusLabels[order.status] || order.status;

        return [
          order.orderNumber,
          new Date(order.createdAt).toLocaleDateString('th-TH'),
          customerName,
          productName,
          order.orderItems.length,
          order.totalAmount,
          status,
        ];
      });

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
      link.setAttribute('download', `orders_${new Date().toISOString().split('T')[0]}.csv`);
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
      <div className="p-6 space-y-6">
        {/* Filter Tabs */}
        <div className="flex gap-2 border-b border-gray-200 overflow-x-auto">
          <button
            onClick={() => handleFilterChange('all')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'all'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            ทั้งหมด {pagination.total}
          </button>
          <button
            onClick={() => handleFilterChange('pending')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'pending'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            รอชำระเงิน
          </button>
          <button
            onClick={() => handleFilterChange('preparing')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'preparing'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            เตรียมจัดส่ง
          </button>
          <button
            onClick={() => handleFilterChange('shipped')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'shipped'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            จัดส่งแล้ว
          </button>
          <button
            onClick={() => handleFilterChange('completed')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'completed'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            สำเร็จ
          </button>
          <button
            onClick={() => handleFilterChange('canceled')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'canceled'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            ยกเลิก
          </button>
        </div>

        {/* Search and Actions */}
        <form onSubmit={handleSearch} className="flex items-center gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="ค้นหาจากหมายเลขคำสั่งซื้อ"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 text-gray-700"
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
        </form>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
            {error}
            <button onClick={() => fetchOrders()} className="ml-4 underline hover:no-underline">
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

        {/* Orders Table */}
        {!loading && !error && (
          <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        รายละเอียดคำสั่งซื้อ <span className="text-xs">↕</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        วันที่สั่งซื้อ <span className="text-xs">↕</span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ราคารวม</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">สถานะ</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ลูกค้า</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                        ไม่พบข้อมูลคำสั่งซื้อ
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <input type="checkbox" className="rounded border-gray-300" />
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                              <span className="text-xl">👟</span>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{order.orderNumber}</p>
                              <p className="text-xs text-gray-500">
                                {order.orderItems[0]?.productName || 'ไม่มีสินค้า'}
                                {order.orderItems.length > 1 && ` +${order.orderItems.length - 1} รายการ`}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{formatDate(order.createdAt)}</td>
                        <td className="px-4 py-4 text-sm font-medium text-gray-900">{formatPrice(Number(order.totalAmount))}</td>
                        <td className="px-4 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || 'bg-gray-100 text-gray-700'}`}>
                            {statusLabels[order.status] || order.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {order.user ? `${order.user.firstName} ${order.user.lastName}` : 'Guest'}
                        </td>
                        <td className="px-4 py-4">
                          <Link
                            href={`/orders/${order.id}`}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                          >
                            ดูรายละเอียด
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <select className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm">
                  <option>10 รายการ</option>
                  <option>20 รายการ</option>
                  <option>50 รายการ</option>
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
                  &lt; Previous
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
                  Next &gt;
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
