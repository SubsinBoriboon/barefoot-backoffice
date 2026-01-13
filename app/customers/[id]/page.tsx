'use client';

import DashboardLayout from '../../components/DashboardLayout';
import Link from 'next/link';

export default function CustomerDetailPage({ params }: { params: { id: string } }) {
  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6 max-w-4xl">
          {/* General Information */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">ข้อมูลทั่วไป</h2>
            
            <div className="space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  อีเมล<span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value="uXXXXXXe@mail.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ชื่อ - สกุล<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value="รสนันท์ แสนสุวรรณวงศ์"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  หมายเลขโทรศัพท์<span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value="0912345678"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {/* Tax ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  เลขประจำตัวผู้เสียภาษี
                </label>
                <input
                  type="text"
                  value="1234567891011"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  วันเกิด<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value="01/01/1999"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">ที่อยู่จัดส่ง</h2>
            
            <div className="space-y-6">
              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ที่อยู่<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value="12345 ซอยสาทร 1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {/* Province */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  จังหวัด<span className="text-red-500">*</span>
                </label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                  <option>กรุงเทพฯ</option>
                  <option>เชียงใหม่</option>
                  <option>ภูเก็ต</option>
                </select>
              </div>

              {/* District */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  เขต/อำเภอ<span className="text-red-500">*</span>
                </label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                  <option>สาทร</option>
                  <option>บางรัก</option>
                  <option>สีลม</option>
                </select>
              </div>

              {/* Sub-district */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  แขวง/ตำบล<span className="text-red-500">*</span>
                </label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                  <option>ยานนาวา</option>
                  <option>ทุ่งมหาเมฆ</option>
                  <option>ทุ่งวัดดอน</option>
                </select>
              </div>

              {/* Postal Code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  รหัสไปรษณีย์<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value="10120"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
            </div>
          </div>

          {/* Billing Address for Tax Invoice */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">ที่อยู่การออกใบกำกับภาษี</h2>
            
            <div className="space-y-6">
              {/* Person Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  ประเภท
                </label>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="personType" value="individual" className="text-yellow-500" />
                    <span className="text-sm text-gray-700">บุคคลธรรมดา</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="personType" value="juristic" defaultChecked className="text-yellow-500" />
                    <span className="text-sm text-gray-700">นิติบุคคล</span>
                  </label>
                </div>
              </div>

              {/* Business Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ประเภทธุรกิจ<span className="text-red-500">*</span>
                </label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                  <option>บริษัทจำกัด</option>
                  <option>ห้างหุ้นส่วนจำกัด</option>
                  <option>บริษัทมหาชนจำกัด</option>
                </select>
              </div>

              {/* Juristic Person Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ชื่อนิติบุคคล<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value="แบร์"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ที่อยู่<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value="12345 ซอยสาทร 29"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {/* Province */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  จังหวัด<span className="text-red-500">*</span>
                </label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                  <option>กรุงเทพฯ</option>
                  <option>เชียงใหม่</option>
                  <option>ภูเก็ต</option>
                </select>
              </div>

              {/* District */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  เขต/อำเภอ<span className="text-red-500">*</span>
                </label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                  <option>สาทร</option>
                  <option>บางรัก</option>
                  <option>สีลม</option>
                </select>
              </div>

              {/* Sub-district */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  แขวง/ตำบล<span className="text-red-500">*</span>
                </label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                  <option>ยานนาวา</option>
                  <option>ทุ่งมหาเมฆ</option>
                  <option>ทุ่งวัดดอน</option>
                </select>
              </div>

              {/* Postal Code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  รหัสไปรษณีย์<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value="10120"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {/* Tax ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  เลขประจำตัวผู้เสียภาษี
                </label>
                <input
                  type="text"
                  value="1234567891011"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              {/* Branch */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  สาขา (สำนักงานใหญ่/หมายเลขสาขา)
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  placeholder=""
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-4">
            <Link
              href="/customers"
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
