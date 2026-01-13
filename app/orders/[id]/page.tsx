'use client';

import DashboardLayout from '../../components/DashboardLayout';
import Link from 'next/link';

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Order Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Order Management</h2>
            <p className="text-sm text-gray-600 mt-1">หมายเลขที่ #6707000001</p>
            <p className="text-sm text-gray-600">วันที่ 01 พฤศจิกายน 2568 เวลา 11:01 น.</p>
          </div>
          <button className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-medium">
            พิมพ์ใบปะหน้า
          </button>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">ยืนยันคำสั่งซื้อ</p>
                <p className="text-xs text-gray-500">1 November</p>
              </div>
            </div>
            <div className="flex-1 h-0.5 bg-gray-200 mx-4"></div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-300"></div>
              <div>
                <p className="text-sm font-medium text-gray-600">เตรียมสินค้า</p>
                <p className="text-xs text-gray-500">4 November</p>
              </div>
            </div>
            <div className="flex-1 h-0.5 bg-gray-200 mx-4"></div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-300"></div>
              <div>
                <p className="text-sm font-medium text-gray-600">จัดส่ง</p>
                <p className="text-xs text-gray-500">7 November</p>
              </div>
            </div>
            <div className="flex-1 h-0.5 bg-gray-200 mx-4"></div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-300"></div>
              <div>
                <p className="text-sm font-medium text-gray-600">สำเร็จ</p>
                <p className="text-xs text-gray-500">11 November</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ordered Items */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">สินค้าที่สั่งซื้อ</h3>
              <div className="space-y-4">
                {[
                  { name: 'ELX-KNIT MEN\'S', size: 41, color: 'Grey', price: '฿4,900', image: '👟' },
                  { name: 'ELX-KNIT MEN\'S', size: 40, color: 'Grey', price: '฿4,900', image: '👟' },
                  { name: 'KSO EVO MEN\'S', size: 41, color: 'Black/Red', price: '฿5,200', image: '👟' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 border-b border-gray-100 pb-4 last:border-0">
                    <div className="w-20 h-20 bg-gray-200 rounded flex items-center justify-center">
                      <span className="text-2xl">{item.image}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">Size: {item.size}, Color: {item.color}</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">{item.price}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Details */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">การจัดส่ง</h3>
                <span className="text-sm text-gray-600">Details</span>
              </div>
              <div className="space-y-2 text-sm text-gray-700">
                <p><span className="font-medium">ชื่อ:</span> รสนันท์ แสนสุวรรณวงศ์</p>
                <p><span className="font-medium">ที่อยู่:</span> 12345 ซอยสาทร 1 แขวงสาทร เขตยานนาวา กรุงเทพฯ</p>
                <p><span className="font-medium">รหัสไปรษณีย์:</span> 10120</p>
                <p><span className="font-medium">เบอร์โทรศัพท์:</span> 0912345678</p>
              </div>
            </div>

            {/* Payment Details */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">การชำระเงิน</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">Visa **56</span>
                <div className="w-8 h-5 bg-blue-600 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">VISA</span>
                </div>
              </div>
            </div>

            {/* Tax Invoice Details */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">ใบกำกับภาษี</h3>
                <span className="text-sm text-gray-600">Details</span>
              </div>
              <div className="space-y-2 text-sm text-gray-700">
                <p><span className="font-medium">ชื่อบริษัท:</span> บริษัท แบร์ จำกัด</p>
                <p><span className="font-medium">ที่อยู่:</span> 12345 ซอยสาทร 29 แขวงสาทร เขตยานนาวา กรุงเทพฯ</p>
                <p><span className="font-medium">รหัสไปรษณีย์:</span> 10120</p>
                <p><span className="font-medium">เลขประจำตัวผู้เสียภาษี:</span> 1234567891011</p>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">สรุปคำสั่งซื้อ</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">ELX-Knit Men's x 1 (Size: 40, Color: Grey)</span>
                  <span className="text-gray-900">฿4,900</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ELX-Knit Men's x 1 (Size: 41, Color: Grey)</span>
                  <span className="text-gray-900">฿4,900</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">KSO EVO Men's x 1 (Size: 41, Color: Black/Red)</span>
                  <span className="text-gray-900">฿5,200</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-600">การจัดส่ง</span>
                  <span className="text-gray-900">฿60</span>
                </div>
                <div className="flex justify-between pt-2 border-t-2 border-gray-300 font-semibold">
                  <span className="text-gray-900">รวม</span>
                  <span className="text-gray-900">฿15,060</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">สถานะ</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    สถานะสินค้า
                  </label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                    <option>เตรียมจัดส่ง</option>
                    <option>รอชำระเงิน</option>
                    <option>จัดส่งแล้ว</option>
                    <option>สำเร็จ</option>
                  </select>
                  <span className="text-xs text-gray-500 mt-1 block">เตรียมจัดส่ง</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    สถานะใบกำกับภาษี
                  </label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                    <option>ยังไม่ได้ส่ง</option>
                    <option>ส่งแล้ว</option>
                    <option>รับ</option>
                  </select>
                  <span className="text-xs text-gray-500 mt-1 block">รับ</span>
                </div>
              </div>
            </div>

            {/* Shipping Details */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">รายละเอียดขนส่ง</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ชื่อบริษัทขนส่ง
                  </label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400">
                    <option>เลือกขนส่ง</option>
                    <option>Kerry Express</option>
                    <option>J&T Express</option>
                    <option>Flash Express</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เลขพัสดุ
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder=""
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    วันที่จัดส่ง
                  </label>
                  <input
                    type="text"
                    value="01/01/2026"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-4">
              <Link
                href="/orders"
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
      </div>
    </DashboardLayout>
  );
}
