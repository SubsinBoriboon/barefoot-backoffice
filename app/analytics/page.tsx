'use client';

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import DateRangeFilter from '../components/DateRangeFilter';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';

interface AnalyticsData {
  totalSales: number;
  totalOrders: number;
  conversionRate: number;
  totalVisitors: number;
  salesChange: number;
  ordersChange: number;
  topProducts: Array<{
    id: number;
    name: string;
    price: number;
    sales: number;
    revenue: number;
    imageUrl?: string;
  }>;
  salesByCategory: Array<{
    categoryId: number;
    categoryName: string;
    sales: number;
    percentage: number;
  }>;
  dailySales: Array<{
    date: string;
    day: number;
    sales: number;
    orders: number;
  }>;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); // Start of current month
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate,
        endDate,
      });
      const response = await fetch(`${basePath}/api/analytics/dashboard?${params}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      setData(result.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, startDate, endDate]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 flex items-center justify-center h-64">
          <div className="text-gray-500">กำลังโหลดข้อมูล...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!data) return null;

  // Calculate max values for charts
  const maxDailySales = Math.max(...data.dailySales.map(d => d.sales), 1);

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6 max-w-[1440px] mx-auto font-['Anuphan',sans-serif]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-[32px] font-bold text-[#101828]">วิเคราะห์ข้อมูล (Analytics)</h1>
          <DateRangeFilter 
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-1">ยอดขายรวม</h3>
            <div className="text-2xl font-bold text-gray-900">฿{data.totalSales.toLocaleString()}</div>
            <div className={`text-sm mt-1 ${data.salesChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {data.salesChange > 0 ? '+' : ''}{data.salesChange}% จากเดือนก่อน
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-1">ออเดอร์ทั้งหมด</h3>
            <div className="text-2xl font-bold text-gray-900">{data.totalOrders.toLocaleString()}</div>
            <div className={`text-sm mt-1 ${data.ordersChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {data.ordersChange > 0 ? '+' : ''}{data.ordersChange}% จากเดือนก่อน
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Conversion Rate</h3>
            <div className="text-2xl font-bold text-gray-900">{data.conversionRate}%</div>
            <div className="text-sm mt-1 text-gray-500">จากผู้ใช้งานทั้งหมด</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-1">ผู้เข้าชม (ประมาณการ)</h3>
            <div className="text-2xl font-bold text-gray-900">{data.totalVisitors.toLocaleString()}</div>
            <div className="text-sm mt-1 text-gray-500">ตลอดช่วงเวลา</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Sales Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">ยอดขาย 14 วันล่าสุด</h2>
            <div className="h-64 flex items-end justify-between gap-2">
              {data.dailySales.map((item, index) => {
                const heightPercentage = (item.sales / maxDailySales) * 100;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center group relative">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 bg-black text-white text-xs rounded py-1 px-2 whitespace-nowrap transition-opacity z-10">
                      {item.date}: ฿{item.sales.toLocaleString()} ({item.orders} ออเดอร์)
                    </div>
                    {/* Bar */}
                    <div 
                      className="w-full bg-yellow-100 rounded-t hover:bg-yellow-400 transition-all duration-300 relative"
                      style={{ height: `${heightPercentage}%`, minHeight: '4px' }}
                    ></div>
                    {/* Label */}
                    <div className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-top-left invisible md:visible">
                      {new Date(item.date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sales by Category */}
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">สัดส่วนตามหมวดหมู่</h2>
            <div className="space-y-6">
              {data.salesByCategory.map((category) => (
                <div key={category.categoryId}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{category.categoryName}</span>
                    <span className="text-gray-500">฿{category.sales.toLocaleString()} ({Math.round(category.percentage)}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div 
                      className="bg-yellow-400 h-2.5 rounded-full" 
                      style={{ width: `${category.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
              {data.salesByCategory.length === 0 && (
                <div className="text-gray-500 text-center py-4">ไม่มีข้อมูลการขาย</div>
              )}
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">สินค้าขายดี Top 5</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500">
                  <th className="pb-3 pl-4">สินค้า</th>
                  <th className="pb-3 text-right">จำนวนขาย</th>
                  <th className="pb-3 text-right pr-4">ยอดขายรวม</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.topProducts.map((product, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gray-200" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{product.name}</div>
                          <div className="text-xs text-gray-500">฿{product.price.toLocaleString()}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-right font-medium text-gray-700">{product.sales}</td>
                    <td className="py-3 text-right pr-4 font-medium text-gray-900">฿{product.revenue.toLocaleString()}</td>
                  </tr>
                ))}
                {data.topProducts.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-gray-500">ไม่มีข้อมูลสินค้าขายดี</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
