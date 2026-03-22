// Dashboard API response types

export interface TopProduct {
  id: number;
  name: string;
  price: number;
  sales: number;
  revenue: number;
  imageUrl?: string;
}

export interface CategorySales {
  categoryId: number;
  categoryName: string;
  sales: number;
  percentage: number;
}

export interface RecentOrder {
  id: number;
  orderNumber: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface DailySales {
  date: string;
  day: number;
  sales: number;
  orders: number;
}

export interface HourlySales {
  hour: number;
  sales: number;
  orders: number;
}

export interface DashboardData {
  totalSales: number;
  totalOrders: number;
  conversionRate: number;
  totalVisitors: number;
  salesChange: number;
  ordersChange: number;
  conversionChange: number;
  visitorsChange: number;
  topProducts: TopProduct[];
  salesByCategory: CategorySales[];
  recentOrders: RecentOrder[];
  dailySales: DailySales[];
  hourlySales: HourlySales[];
}
