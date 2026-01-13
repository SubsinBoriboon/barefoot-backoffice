'use client';

import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import PromotionModal from '../components/PromotionModal';
import Link from 'next/link';

type FilterTab = 'all' | 'lowStock' | 'outOfStock' | 'published' | 'offline';

const statusColors: Record<string, string> = {
  'ฉบับร่าง': 'bg-gray-100 text-gray-700',
  'สต็อกใกล้หมด': 'bg-yellow-100 text-yellow-700',
  'เผยแพร่แล้ว': 'bg-green-100 text-green-700',
  'สินค้าหมด': 'bg-red-100 text-red-700',
  'จัดเก็บ': 'bg-gray-200 text-gray-600',
};

const products = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: 'V-Train 2.0 Men\'s',
  variants: 3,
  sku: i === 2 ? '111111' : '123456',
  category: 'FiveFingers',
  stock: 400,
  price: '฿6,200',
  dateAdded: '1 ธ.ค. 2025 11:00 น.',
  status: ['ฉบับร่าง', 'สต็อกใกล้หมด', 'เผยแพร่แล้ว', 'เผยแพร่แล้ว', 'เผยแพร่แล้ว', 'สินค้าหมด', 'จัดเก็บ', 'เผยแพร่แล้ว', 'เผยแพร่แล้ว', 'เผยแพร่แล้ว'][i],
}));

export default function ProductsPage() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [isPromotionModalOpen, setIsPromotionModalOpen] = useState(false);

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

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">จัดการสินค้า</h1>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-2 font-medium ${
              activeFilter === 'all'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            ทั้งหมด 441
          </button>
          <button
            onClick={() => setActiveFilter('lowStock')}
            className={`px-4 py-2 font-medium ${
              activeFilter === 'lowStock'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            สต็อกใกล้หมด
          </button>
          <button
            onClick={() => setActiveFilter('outOfStock')}
            className={`px-4 py-2 font-medium ${
              activeFilter === 'outOfStock'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            สินค้าหมด
          </button>
          <button
            onClick={() => setActiveFilter('published')}
            className={`px-4 py-2 font-medium ${
              activeFilter === 'published'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            เผยแพร่แล้ว
          </button>
          <button
            onClick={() => setActiveFilter('offline')}
            className={`px-4 py-2 font-medium ${
              activeFilter === 'offline'
                ? 'border-b-2 border-yellow-500 text-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            สินค้าออฟไลน์
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Q ค้นหาจาก SKU"
                className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                🔍
              </span>
            </div>
            <select className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400">
              <option>เลือกหมวดหมู่</option>
            </select>
            <button
              onClick={() => setIsPromotionModalOpen(true)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2"
            >
              <span>⚙️</span>
              <span>ตั้งค่าโปรโมชั่น</span>
            </button>
            <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2">
              <span>⬇️</span>
              <span>Download CSV</span>
            </button>
            <Link
              href="/products/new"
              className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center gap-2 font-medium"
            >
              <span>+</span>
              <span>เพิ่มสินค้า</span>
            </Link>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedProducts.length === products.length}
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
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">คงคลัง</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ราคา</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                    <div className="flex items-center gap-1">
                      วันที่เพิ่มสินค้า <span className="text-xs">▼</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">สถานะ</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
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
                        <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                          <span className="text-xl">👟</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-500">{product.variants} Variants</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">{product.sku}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{product.category}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{product.stock}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{product.price}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{product.dateAdded}</td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[product.status] || 'bg-gray-100 text-gray-700'}`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <button className="text-gray-600 hover:text-gray-900">
                        <span className="text-sm">👁️</span>
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button className="text-gray-600 hover:text-gray-900">
                          <span className="text-sm">✏️</span>
                        </button>
                        {product.status === 'ฉบับร่าง' && (
                          <button className="text-red-600 hover:text-red-900">
                            <span className="text-sm">🗑️</span>
                          </button>
                        )}
                      </div>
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

      {/* Promotion Modal */}
      <PromotionModal
        isOpen={isPromotionModalOpen}
        onClose={() => setIsPromotionModalOpen(false)}
        selectedProducts={selectedProducts}
      />
    </DashboardLayout>
  );
}
