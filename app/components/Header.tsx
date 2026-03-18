'use client';

import { usePathname } from 'next/navigation';
import { SearchIcon, CalendarIcon } from './icons';

interface HeaderProps {
  onMenuClick?: () => void;
}

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/products': 'จัดการสินค้า',
  '/products/create': 'จัดการสินค้า',
  '/categories': 'หมวดหมู่สินค้า',
  '/categories/new': 'หมวดหมู่สินค้า',
  '/activities': 'จัดการกิจกรรม',
  '/orders': 'จัดการคำสั่งซื้อ',
  '/promotions': 'จัดการโปรโมชั่น',
  '/promotions/new': 'จัดการโปรโมชั่น',
  '/customers': 'จัดการลูกค้า',
  '/homepage': 'จัดการหน้าหลัก',
  '/popups': 'จัดการ POP UP',
  '/chatbot': 'Chatbot',
};

export default function Header({ onMenuClick }: HeaderProps) {
  const pathname = usePathname();
  let pageTitle = pageTitles[pathname || '/'];
  if (!pageTitle) {
    if (pathname?.startsWith('/products')) pageTitle = 'จัดการสินค้า';
    else if (pathname?.startsWith('/categories')) pageTitle = 'หมวดหมู่สินค้า';
    else if (pathname?.startsWith('/activities')) pageTitle = 'จัดการกิจกรรม';
    else if (pathname?.startsWith('/orders')) pageTitle = 'จัดการคำสั่งซื้อ';
    else if (pathname?.startsWith('/promotions')) pageTitle = 'จัดการโปรโมชั่น';
    else if (pathname?.startsWith('/customers')) pageTitle = 'จัดการลูกค้า';
    else pageTitle = 'Dashboard';
  }

  return (
    <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 font-['Anuphan',sans-serif]">
      <div className="flex items-center justify-between gap-4">
        {/* Page Title */}
        <div className="flex items-center gap-4">
          {/* Mobile menu button */}
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <span className="text-xl">☰</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
        </div>

        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="hidden md:block">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for something..."
                className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
