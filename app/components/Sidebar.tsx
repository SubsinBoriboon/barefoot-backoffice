'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ClockIcon,
  FootprintsIcon,
  FoldersIcon,
  HouseIcon,
  TagIcon,
  PersonIcon,
  DocumentIcon,
  PictureIcon,
  ChatIcon,
  ExternalLinkIcon,
} from './icons';

interface MenuItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  external?: boolean;
}

const menuItems: MenuItem[] = [
  { name: 'Dashboard', href: '/', icon: ClockIcon },
  { name: 'จัดการสินค้า', href: '/products', icon: FootprintsIcon },
  { name: 'จัดการหมวดหมู่', href: '/categories', icon: FoldersIcon },
  { name: 'จัดการคำสั่งซื้อ', href: '/orders', icon: HouseIcon },
  { name: 'จัดการโปรโมชั่น', href: '/promotions', icon: TagIcon },
  { name: 'จัดการลูกค้า', href: '/customers', icon: PersonIcon },
  { name: 'จัดการหน้าหลัก', href: '/homepage', icon: DocumentIcon },
  { name: 'จัดการ Pop up', href: '/popups', icon: PictureIcon },
  { name: 'Chatbot', href: '/chatbot', icon: ChatIcon, external: true },
];

interface SidebarProps {
  mobileMenuOpen?: boolean;
  setMobileMenuOpen?: (open: boolean) => void;
}

export default function Sidebar({ mobileMenuOpen, setMobileMenuOpen }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="bg-gray-100 border-r border-gray-200 transition-all duration-300 hidden md:flex flex-col w-64">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200">
            <div className="text-xl font-bold">
              <span className="text-yellow-500">barefootinc</span>
              <span className="text-black">.th</span>
            </div>
            <p className="text-sm text-gray-600 mt-1">ระบบจัดการ</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-gray-200 text-gray-900 font-medium'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                  <span>{item.name}</span>
                  {item.external && <ExternalLinkIcon className="ml-auto w-4 h-4" />}
                </Link>
              );
            })}
          </nav>

          {/* Footer - User Info */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                <span className="text-white text-xs font-bold">JD</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Admin</p>
                <p className="text-xs text-gray-600">Jai Dee</p>
              </div>
              <button className="text-gray-600 hover:text-gray-900">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-gray-100 border-r border-gray-200 transition-transform duration-300 z-50 md:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } w-64`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <div className="text-xl font-bold">
                <span className="text-yellow-500">barefootinc</span>
                <span className="text-black">.th</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">ระบบจัดการ</p>
            </div>
            <button
              onClick={() => setMobileMenuOpen?.(false)}
              className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <span className="text-xl">✕</span>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen?.(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-gray-200 text-gray-900 font-medium'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                  <span>{item.name}</span>
                  {item.external && <ExternalLinkIcon className="ml-auto w-4 h-4" />}
                </Link>
              );
            })}
          </nav>

          {/* Footer - User Info */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                <span className="text-white text-xs font-bold">JD</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Admin</p>
                <p className="text-xs text-gray-600">Jai Dee</p>
              </div>
              <button className="text-gray-600 hover:text-gray-900">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
