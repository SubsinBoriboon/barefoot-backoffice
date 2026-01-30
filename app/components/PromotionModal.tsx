'use client';

import { useState } from 'react';

interface PromotionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProducts: number[];
}

export default function PromotionModal({ isOpen, onClose, selectedProducts }: PromotionModalProps) {
  const [discountType, setDiscountType] = useState('');
  const [discount, setDiscount] = useState('');
  const [dateRange, setDateRange] = useState('01/12/2025 - 01/01/2026');

  if (!isOpen) return null;

  const products = Array.from({ length: 2 }, (_, i) => ({
    id: i + 1,
    name: 'V-Train 2.0 Men\'s',
    variants: 3,
    sku: i === 0 ? '111111' : '123456',
    category: 'FiveFingers',
    stock: 400,
  }));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">ตั้งค่าโปรโมชั่น</h2>
            <p className="text-sm text-gray-600 mt-1">
              กำหนดรูปแบบส่วนลดและมูลค่าส่วนลดที่จะใช้กับสินค้าที่เลือกด้านล่าง
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ประเภทส่วนลด
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option>เลือกประเภท</option>
                <option>เปอร์เซ็นต์</option>
                <option>จำนวนเงิน</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ส่วนลด
              </label>
              <input
                type="text"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder=""
                className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                วันที่เริ่ม-จบโปรโมชั่น
              </label>
              <input
                type="text"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
          </div>

          {/* Products Section */}
          <div>
            <p className="text-sm text-gray-600 mb-4">ทั้งหมด {products.length} รายการ</p>

            {/* Search and Filter */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="ค้นหาจาก SKU"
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
              <select className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400">
                <option>เลือกหมวดหมู่สินค้า</option>
              </select>
              <select className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400">
                <option>เลือกหมวดหมู่กิจกรรม</option>
              </select>
            </div>

            {/* Products Table */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        defaultChecked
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
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-b border-gray-100">
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300"
                          defaultChecked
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 mr-3"
          >
            ยกเลิก
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-lg bg-yellow-500 text-white hover:bg-yellow-600 font-medium"
          >
            บันทึก
          </button>
        </div>
      </div>
    </div>
  );
}
