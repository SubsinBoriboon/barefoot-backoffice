'use client';

import DashboardLayout from './components/DashboardLayout';
import Link from 'next/link';

export default function Home() {
  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* ยอดขาย */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div>
              <p className="text-sm text-gray-600">ยอดขาย</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">฿7,825,825</p>
              <div className="flex items-center gap-1 mt-2">
                <span className="text-green-600 text-sm">↑</span>
                <span className="text-green-600 text-sm font-medium">+22%</span>
                <span className="text-gray-500 text-xs">จากเดือนที่แล้ว</span>
              </div>
            </div>
          </div>

          {/* คำสั่งซื้อ */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div>
              <p className="text-sm text-gray-600">คำสั่งซื้อ</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">920</p>
              <div className="flex items-center gap-1 mt-2">
                <span className="text-green-600 text-sm">↑</span>
                <span className="text-green-600 text-sm font-medium">+22%</span>
                <span className="text-gray-500 text-xs">จากเดือนที่แล้ว</span>
              </div>
            </div>
          </div>

          {/* Conversion */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div>
              <p className="text-sm text-gray-600">Conversion</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">28%</p>
              <div className="flex items-center gap-1 mt-2">
                <span className="text-green-600 text-sm">↑</span>
                <span className="text-green-600 text-sm font-medium">+1.9%</span>
                <span className="text-gray-500 text-xs">จากเดือนที่แล้ว</span>
              </div>
            </div>
          </div>

          {/* จำนวนผู้เข้าชม */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div>
              <p className="text-sm text-gray-600">จำนวนผู้เข้าชม</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">15.5K</p>
              <div className="flex items-center gap-1 mt-2">
                <span className="text-red-600 text-sm">↓</span>
                <span className="text-red-600 text-sm font-medium">-25%</span>
                <span className="text-gray-500 text-xs">จากเดือนที่แล้ว</span>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Bar Chart */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">ยอดขาย</h2>
              <Link href="#" className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                ดูเพิ่มเติม <span className="text-xs">↗</span>
              </Link>
            </div>
            <div className="h-64 flex items-end justify-between gap-1">
              {[85, 75, 65, 70, 80, 75, 70, 85, 60, 65, 70, 75, 80, 75].map((value, idx) => {
                const day = [20, 22, 24, 26, 28, 30, 2, 4, 6, 8, 10, 12, 14, 16][idx];
                return (
                  <div
                    key={idx}
                    className={`flex-1 rounded-t ${
                      day === 4 ? 'bg-yellow-500' : 'bg-black'
                    }`}
                    style={{ height: `${(value / 85) * 100}%` }}
                  />
                );
              })}
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>20</span>
              <span>22</span>
              <span>24</span>
              <span>26</span>
              <span>28</span>
              <span>30</span>
              <span>02</span>
              <span>04</span>
              <span>06</span>
              <span>08</span>
              <span>10</span>
              <span>12</span>
              <span>14</span>
              <span>16</span>
            </div>
          </div>

          {/* Sales by Category Donut Chart */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">ยอดขายตามหมวดหมู่</h2>
              <Link href="#" className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                ดูเพิ่มเติม <span className="text-xs">↗</span>
              </Link>
            </div>
            <div className="flex items-center justify-center h-64">
              <div className="relative w-48 h-48">
                <svg viewBox="0 0 100 100" className="transform -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="20"
                    strokeDasharray={`${64.2 * 2.51} ${100 * 2.51}`}
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="20"
                    strokeDasharray={`${15.3 * 2.51} ${100 * 2.51}`}
                    strokeDashoffset={`-${64.2 * 2.51}`}
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="20"
                    strokeDasharray={`${10 * 2.51} ${100 * 2.51}`}
                    strokeDashoffset={`-${(64.2 + 15.3) * 2.51}`}
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#eab308"
                    strokeWidth="20"
                    strokeDasharray={`${10.5 * 2.51} ${100 * 2.51}`}
                    strokeDashoffset={`-${(64.2 + 15.3 + 10) * 2.51}`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-gray-900">64%</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 justify-center mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-sm text-gray-600">Website - 64.2%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-sm text-gray-600">Store - 15.3%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row - Table and Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top 5 Products Table */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">สินค้า 5 อันดับที่ขายดีที่สุด</h2>
              <Link href="#" className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                ดูเพิ่มเติม <span className="text-xs">↗</span>
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        รายการสินค้า <span className="text-xs">▼</span>
                      </div>
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        ราคา <span className="text-xs">▼</span>
                      </div>
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        ยอดขาย <span className="text-xs">▼</span>
                      </div>
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-1">
                        รายได้ <span className="text-xs">▼</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { sales: 409, revenue: '฿184,322.87' },
                    { sales: 396, revenue: '฿188,545.25' },
                    { sales: 243, revenue: '฿188,545.25' },
                    { sales: 636, revenue: '฿184,322.87' },
                    { sales: 500, revenue: '฿200,000.00' },
                  ].map((item, idx) => (
                    <tr key={idx} className="border-b border-gray-100">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">👟</span>
                          <span className="text-sm text-gray-900">V-Train Men's</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">฿6,200</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{item.sales}</td>
                      <td className="py-3 px-4 text-sm text-gray-900 font-medium">{item.revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sales Over Time Line Chart */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">ยอดขายตามช่วงเวลา</h2>
                <p className="text-sm text-gray-600 mt-1">16.5K</p>
                <p className="text-xs text-gray-500">Orders Over Time</p>
              </div>
              <Link href="#" className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                ดูเพิ่มเติม <span className="text-xs">↗</span>
              </Link>
            </div>
            <div className="h-64 flex items-end justify-between relative">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
                <polyline
                  points="0,180 100,120 200,140 300,100 400,60"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="3"
                />
                <circle cx="100" cy="120" r="4" fill="#3b82f6" />
                <circle cx="200" cy="140" r="4" fill="#3b82f6" />
                <circle cx="300" cy="100" r="4" fill="#3b82f6" />
                <circle cx="400" cy="60" r="4" fill="#3b82f6" />
              </svg>
              <div className="flex justify-between w-full text-xs text-gray-500 mt-auto pt-2">
                <span>12am</span>
                <span>8am</span>
                <span>4pm</span>
                <span>11pm</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
