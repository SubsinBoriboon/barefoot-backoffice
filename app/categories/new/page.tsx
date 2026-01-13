'use client';

import DashboardLayout from '../../components/DashboardLayout';
import Link from 'next/link';

export default function NewCategoryPage() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6 max-w-4xl">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">ข้อมูลทั่วไป</h2>
          
          <div className="space-y-6">
            {/* Category Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ชื่อหมวดหมู่สินค้า
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder=""
              />
            </div>

            {/* Details */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                รายละเอียด
              </label>
              <textarea
                rows={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-y"
                placeholder=""
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-4 mt-8">
            <Link
              href="/categories"
              className="px-6 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50 font-medium"
            >
              ยกเลิก
            </Link>
            <button className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-medium">
              บันทึก
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
