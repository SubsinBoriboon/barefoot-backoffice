'use client';

import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Link from 'next/link';
import { SearchIcon, DownloadIcon } from '../components/icons';

type OrderStatus = 'all' | 'pending' | 'preorder' | 'preparing' | 'shipped' | 'completed' | 'canceled' | 'invoice';

const orders = [
  { id: 1, orderNumber: '#6707000001', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'รอชำระเงิน', invoice: 'ไม่รับ' },
  { id: 2, orderNumber: '#6707000002', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'พรีออเดอร์', invoice: 'รับ' },
  { id: 3, orderNumber: '#6707000003', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'เตรียมจัดส่ง', invoice: 'ส่งแล้ว' },
  { id: 4, orderNumber: '#6707000004', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'เตรียมจัดส่ง', invoice: 'ไม่รับ' },
  { id: 5, orderNumber: '#6707000005', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'ยกเลิก', invoice: '-' },
  { id: 6, orderNumber: '#6707000006', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'เตรียมจัดส่ง', invoice: 'ไม่รับ' },
  { id: 7, orderNumber: '#6707000007', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'เตรียมจัดส่ง', invoice: 'ไม่รับ' },
  { id: 8, orderNumber: '#6707000008', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'จัดส่งแล้ว', invoice: 'ส่งแล้ว' },
  { id: 9, orderNumber: '#6707000009', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'จัดส่งแล้ว', invoice: 'รับ' },
  { id: 10, orderNumber: '#6707000010', product: 'V-Train 2.0 Men\'s - Black - EU42', image: '👟', date: '1 ธ.ค. 2025 11:00 น.', price: '฿6,200', status: 'สำเร็จ', invoice: 'ไม่รับ' },
];

const statusColors: Record<string, string> = {
  'รอชำระเงิน': 'bg-yellow-100 text-yellow-700',
  'พรีออเดอร์': 'bg-blue-100 text-blue-700',
  'เตรียมจัดส่ง': 'bg-orange-100 text-orange-700',
  'จัดส่งแล้ว': 'bg-green-100 text-green-700',
  'สำเร็จ': 'bg-green-100 text-green-700',
  'ยกเลิก': 'bg-red-100 text-red-700',
};

const invoiceColors: Record<string, string> = {
  'รับ': 'bg-green-100 text-green-700',
  'ส่งแล้ว': 'bg-blue-100 text-blue-700',
  'ไม่รับ': 'bg-gray-100 text-gray-700',
  '-': 'text-gray-400',
};

export default function OrdersPage() {
  const [activeFilter, setActiveFilter] = useState<OrderStatus>('all');

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Filter Tabs */}
        <div className="flex gap-2 border-b border-gray-200 overflow-x-auto">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'all'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            ทั้งหมด 441
          </button>
          <button
            onClick={() => setActiveFilter('pending')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'pending'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            รอชำระเงิน
          </button>
          <button
            onClick={() => setActiveFilter('preorder')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'preorder'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            พรีออเดอร์
          </button>
          <button
            onClick={() => setActiveFilter('preparing')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'preparing'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            เตรียมจัดส่ง
          </button>
          <button
            onClick={() => setActiveFilter('shipped')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'shipped'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            จัดส่งแล้ว
          </button>
          <button
            onClick={() => setActiveFilter('completed')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'completed'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            สำเร็จ
          </button>
          <button
            onClick={() => setActiveFilter('canceled')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'canceled'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            ยกเลิก
          </button>
          <button
            onClick={() => setActiveFilter('invoice')}
            className={`px-4 py-2 font-medium whitespace-nowrap ${
              activeFilter === 'invoice'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            ใบกำกับภาษี
          </button>
        </div>

        {/* Search and Actions */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="ค้นหาจากหมายเลขคำสั่งซื้อ"
              className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
          <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2">
            <DownloadIcon className="w-5 h-5" />
            <span>Download CSV</span>
          </button>
        </div>

        {/* Orders Table */}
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
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ใบกำกับภาษี</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                          <span className="text-xl">{order.image}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{order.orderNumber}</p>
                          <p className="text-xs text-gray-500">{order.product}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">{order.date}</td>
                    <td className="px-4 py-4 text-sm font-medium text-gray-900">{order.price}</td>
                    <td className="px-4 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || 'bg-gray-100 text-gray-700'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {order.invoice !== '-' ? (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${invoiceColors[order.invoice] || 'bg-gray-100 text-gray-700'}`}>
                          {order.invoice}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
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
                ))}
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
              <span className="text-sm text-gray-600">Showing 1-10 of 100 products</span>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm">
                &lt; Previous
              </button>
              {[1, 2, 3, 4, '...', 10].map((page, idx) => (
                <button
                  key={idx}
                  className={`px-3 py-2 rounded-lg text-sm ${
                    page === 1
                      ? 'bg-yellow-500 text-white'
                      : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm">
                Next &gt;
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
