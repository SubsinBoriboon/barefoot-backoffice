'use client';

import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Link from 'next/link';
import { SearchIcon, DownloadIcon, EyeIcon, EditIcon, TrashIcon } from '../components/icons';

const promotions = [
  { id: 1, name: 'New Year', code: 'BF100NY', discount: '10%', quantity: 100, remaining: 20, startDate: '1 ธ.ค. 2025 11:00 น.', endDate: '31 ธ.ค. 2025 11:00 น.' },
  { id: 2, name: 'New Member', code: 'NEW100BF', discount: '฿200', quantity: 10000, remaining: 900, startDate: '1 ธ.ค. 2025 11:00 น.', endDate: '31 ธ.ค. 2025 11:00 น.' },
];

export default function PromotionsPage() {
  const [selectedPromotions, setSelectedPromotions] = useState<number[]>([]);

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

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Search and Actions */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Q ค้นหาจากชื่อโปรโมชั่น"
              className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
          <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2">
            <DownloadIcon className="w-5 h-5" />
            <span>Download CSV</span>
          </button>
          <Link
            href="/promotions/new"
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center gap-2 font-medium"
          >
            <span>+</span>
            <span>เพิ่มสินค้า</span>
          </Link>
        </div>

        {/* Promotions Table */}
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedPromotions.length === promotions.length}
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
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">คงเหลือ</th>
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
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                </tr>
              </thead>
              <tbody>
                {promotions.map((promotion) => (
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
                    <td className="px-4 py-4 text-sm text-gray-600">{promotion.code}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{promotion.discount}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{promotion.quantity.toLocaleString()}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{promotion.remaining.toLocaleString()}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{promotion.startDate}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{promotion.endDate}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <button className="text-gray-600 hover:text-gray-900">
                          <EyeIcon className="w-5 h-5" />
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <EditIcon className="w-5 h-5" />
                        </button>
                        <button className="text-red-600 hover:text-red-900">
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-4 border-t border-gray-200">
            <div className="text-sm text-gray-600">Showing 1-2 of 2 products</div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
