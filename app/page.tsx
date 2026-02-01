'use client';

import DashboardLayout from './components/DashboardLayout';
import Link from 'next/link';
import { useDashboard } from './hooks/useDashboard';
import { formatCurrency, formatCompactNumber, formatPercentage } from '@/utils/formatters';
import { TopProduct, CategorySales, DailySales, HourlySales } from './types/api/dashboard';

// Loading skeleton component for KPI cards
function KPICardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-200 animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-20 mb-3"></div>
      <div className="h-8 bg-gray-200 rounded w-32 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-24"></div>
    </div>
  );
}

// Loading skeleton for charts
function ChartSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-200 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-6 bg-gray-200 rounded w-32"></div>
        <div className="h-4 bg-gray-200 rounded w-20"></div>
      </div>
      <div className="h-64 bg-gray-100 rounded"></div>
    </div>
  );
}

// Loading skeleton for table
function TableSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-200 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-6 bg-gray-200 rounded w-48"></div>
        <div className="h-4 bg-gray-200 rounded w-20"></div>
      </div>
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="h-10 bg-gray-200 rounded w-10"></div>
            <div className="flex-1 h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-20"></div>
          </div>
        ))}
      </div>
    </div>
  );
}

// KPI Card component
interface KPICardProps {
  title: string;
  value: string;
  change: number;
  changeLabel?: string;
}

function KPICard({ title, value, change, changeLabel = 'จากเดือนที่แล้ว' }: KPICardProps) {
  const isPositive = change >= 0;
  return (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
      <div>
        <p className="text-sm text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
        <div className="flex items-center gap-1 mt-2">
          <span className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '↑' : '↓'}
          </span>
          <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {formatPercentage(change)}
          </span>
          <span className="text-gray-500 text-xs">{changeLabel}</span>
        </div>
      </div>
    </div>
  );
}

// Helper function to generate donut chart segments
function generateDonutSegments(categories: CategorySales[]) {
  const colors = ['#ef4444', '#3b82f6', '#10b981', '#eab308', '#8b5cf6', '#ec4899'];
  let offset = 0;
  
  return categories.map((cat, index) => {
    const segment = {
      percentage: cat.percentage,
      offset,
      color: colors[index % colors.length],
    };
    offset += cat.percentage;
    return segment;
  });
}

export default function Home() {
  const { data, loading, error, refetch } = useDashboard();

  // Error state
  if (error) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <div className="text-red-600 text-lg font-medium mb-2">เกิดข้อผิดพลาด</div>
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={refetch}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              ลองใหม่อีกครั้ง
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Loading state
  if (loading && !data) {
    return (
      <DashboardLayout>
        <div className="space-y-6 p-6">
          {/* KPI Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
          </div>
          {/* Charts Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
          {/* Bottom Row Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TableSkeleton />
            <ChartSkeleton />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Generate chart data
  const donutSegments = data?.salesByCategory ? generateDonutSegments(data.salesByCategory) : [];
  const topCategory = data?.salesByCategory?.[0];

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* Refresh indicator */}
        {loading && data && (
          <div className="fixed top-4 right-4 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2 shadow-lg z-50">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            กำลังอัพเดท...
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="ยอดขาย"
            value={formatCurrency(data?.totalSales ?? 0, true)}
            change={data?.salesChange ?? 0}
          />
          <KPICard
            title="คำสั่งซื้อ"
            value={formatCompactNumber(data?.totalOrders ?? 0)}
            change={data?.ordersChange ?? 0}
          />
          <KPICard
            title="Conversion"
            value={`${data?.conversionRate ?? 0}%`}
            change={data?.conversionChange ?? 0}
          />
          <KPICard
            title="จำนวนผู้เข้าชม"
            value={formatCompactNumber(data?.totalVisitors ?? 0)}
            change={data?.visitorsChange ?? 0}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Bar Chart */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">ยอดขาย (14 วันล่าสุด)</h2>
              <Link href="/analytics" className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                ดูเพิ่มเติม <span className="text-xs">↗</span>
              </Link>
            </div>
            <div className="h-64 flex items-end justify-between gap-1">
              {/* Generate chart bars from daily sales data */}
              {(() => {
                const dailySales = data?.dailySales || [];
                const maxSales = Math.max(...dailySales.map(d => d.sales), 1);
                const today = new Date().getDate();
                
                return dailySales.map((dayData, idx) => {
                  const heightPercent = maxSales > 0 ? (dayData.sales / maxSales) * 100 : 0;
                  const isToday = dayData.day === today;
                  return (
                    <div
                      key={idx}
                      className={`flex-1 rounded-t ${isToday ? 'bg-yellow-500' : 'bg-black'} hover:opacity-80 transition-opacity cursor-pointer group relative`}
                      style={{ height: `${Math.max(heightPercent, 2)}%` }}
                      title={`${dayData.day}: ${formatCurrency(dayData.sales)} (${dayData.orders} ออเดอร์)`}
                    >
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                        {formatCurrency(dayData.sales)}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              {(data?.dailySales || []).map((dayData, idx) => (
                <span key={idx}>{dayData.day.toString().padStart(2, '0')}</span>
              ))}
            </div>
          </div>

          {/* Sales by Category Donut Chart */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">ยอดขายตามหมวดหมู่</h2>
              <Link href="/analytics" className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                ดูเพิ่มเติม <span className="text-xs">↗</span>
              </Link>
            </div>
            <div className="flex items-center justify-center h-64">
              <div className="relative w-48 h-48">
                <svg viewBox="0 0 100 100" className="transform -rotate-90">
                  {donutSegments.map((segment, idx) => (
                    <circle
                      key={idx}
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke={segment.color}
                      strokeWidth="20"
                      strokeDasharray={`${segment.percentage * 2.51} ${100 * 2.51}`}
                      strokeDashoffset={`-${segment.offset * 2.51}`}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-gray-900">
                    {topCategory ? `${Math.round(topCategory.percentage)}%` : '0%'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 justify-center mt-4">
              {data?.salesByCategory?.slice(0, 4).map((cat, idx) => {
                const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500'];
                return (
                  <div key={cat.categoryId} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${colors[idx % colors.length]}`}></div>
                    <span className="text-sm text-gray-600">
                      {cat.categoryName} - {cat.percentage.toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Row - Table and Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top 5 Products Table */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">สินค้า 5 อันดับที่ขายดีที่สุด</h2>
              <Link href="/products" className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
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
                  {data?.topProducts && data.topProducts.length > 0 ? (
                    data.topProducts.map((product: TopProduct) => (
                      <tr key={product.id} className="border-b border-gray-100">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-8 h-8 rounded object-cover"
                              />
                            ) : (
                              <span className="text-sm">👟</span>
                            )}
                            <span className="text-sm text-gray-900">{product.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatCurrency(product.price)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">{product.sales}</td>
                        <td className="py-3 px-4 text-sm text-gray-900 font-medium">
                          {formatCurrency(product.revenue)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-500">
                        ยังไม่มีข้อมูลสินค้าขายดี
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sales Over Time Line Chart */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">ยอดขายตามช่วงเวลา (วันนี้)</h2>
                <p className="text-sm text-gray-600 mt-1">
                  {formatCurrency(data?.hourlySales?.reduce((sum, h) => sum + h.sales, 0) ?? 0)}
                </p>
                <p className="text-xs text-gray-500">
                  {data?.hourlySales?.reduce((sum, h) => sum + h.orders, 0) ?? 0} ออเดอร์วันนี้
                </p>
              </div>
              <Link href="/orders" className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                ดูเพิ่มเติม <span className="text-xs">↗</span>
              </Link>
            </div>
            <div className="h-64 flex items-end justify-between relative">
              {(() => {
                const hourlySales = data?.hourlySales || [];
                const maxSales = Math.max(...hourlySales.map(h => h.sales), 1);
                
                // Generate SVG polyline points
                const points = hourlySales.map((h, idx) => {
                  const x = (idx / 23) * 400;
                  const y = maxSales > 0 ? 180 - (h.sales / maxSales) * 160 : 180;
                  return `${x},${y}`;
                }).join(' ');
                
                // Get key hour points for circles
                const keyHours = [0, 6, 12, 18, 23];
                const circles = keyHours.map(hour => {
                  const h = hourlySales.find(hs => hs.hour === hour);
                  if (!h) return null;
                  const x = (hour / 23) * 400;
                  const y = maxSales > 0 ? 180 - (h.sales / maxSales) * 160 : 180;
                  return { x, y, hour };
                }).filter(Boolean);
                
                return (
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
                    {points && (
                      <polyline
                        points={points}
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2"
                      />
                    )}
                    {circles.map((c, idx) => c && (
                      <circle key={idx} cx={c.x} cy={c.y} r="4" fill="#3b82f6" />
                    ))}
                  </svg>
                );
              })()}
              <div className="flex justify-between w-full text-xs text-gray-500 mt-auto pt-2">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>23:00</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
