'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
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
import { withBasePath } from '@/utils/basePath';

interface MenuItem {
  name: string;
  href?: string;
  icon?: React.ComponentType<{ className?: string }>;
  external?: boolean;
  subItems?: { name: string; href: string }[];
}

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  imgUrl: string | null;
}

const CHATBOT_URL = process.env.NEXT_PUBLIC_CHATBOT_URL || '';

const menuItems: MenuItem[] = [
  { name: 'Dashboard', href: '/', icon: ClockIcon },
  { name: 'จัดการสินค้า', href: '/products', icon: FootprintsIcon },
  {
    name: 'จัดการหมวดหมู่และกิจกรรม',
    icon: FoldersIcon,
    subItems: [
      { name: 'จัดการหมวดหมู่', href: '/categories' },
      { name: 'จัดการกิจกรรม', href: '/activities' },
      { name: 'จัดการประเภทสินค้า', href: '/product-types' }
    ]
  },
  { name: 'จัดการคำสั่งซื้อ', href: '/orders', icon: HouseIcon },
  { name: 'จัดการโปรโมชั่น', href: '/promotions', icon: TagIcon },
  { name: 'จัดการลูกค้า', href: '/customers', icon: PersonIcon },
  { name: 'จัดการหน้าหลัก', href: '/homepage', icon: DocumentIcon },
  { name: 'จัดการ Pop up', href: '/popups', icon: PictureIcon },
  { name: 'Chatbot', href: CHATBOT_URL, icon: ChatIcon, external: true },
];

interface SidebarProps {
  mobileMenuOpen?: boolean;
  setMobileMenuOpen?: (open: boolean) => void;
}

export default function Sidebar({ mobileMenuOpen, setMobileMenuOpen }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(withBasePath('/api/auth/me'));
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch(withBasePath('/api/auth/logout'), {
        method: 'POST',
      });
      if (res.ok) {
        router.push('/login');
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="bg-gray-100 border-r border-gray-200 transition-all duration-300 hidden md:flex flex-col w-64 font-['Anuphan',sans-serif]">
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
              if (item.subItems) {
                const IconComponent = item.icon;
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 font-medium select-none">
                      {IconComponent && <IconComponent className="w-5 h-5" />}
                      <span>{item.name}</span>
                    </div>
                    <div className="pl-12 space-y-1">
                      {item.subItems.map(sub => {
                        const isSubActive = pathname === sub.href || (sub.href !== '/' && pathname?.startsWith(sub.href));
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className={`flex items-center gap-3 px-4 py-2 text-sm rounded-lg transition-colors ${
                              isSubActive
                                ? 'bg-gray-200 text-gray-900 font-medium'
                                : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                            }`}
                          >
                            <span>{sub.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              const isActive = item.href && (pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href)));
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.href || item.name}
                  href={item.href || '#'}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-gray-200 text-gray-900 font-medium'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {IconComponent && <IconComponent className="w-5 h-5" />}
                  <span>{item.name}</span>
                  {item.external && <ExternalLinkIcon className="ml-auto w-4 h-4" />}
                </Link>
              );
            })}
          </nav>

          {/* Footer - User Info */}
          <div className="p-4 border-t border-gray-200">
            {user && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                  {user.imgUrl ? (
                     <img src={user.imgUrl} alt="Profile" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <span className="text-white text-xs font-bold">{getInitials(user.firstName, user.lastName)}</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{user.role}</p>
                  <p className="text-xs text-gray-600">{user.firstName} {user.lastName}</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="text-gray-600 hover:text-gray-900"
                  title="ออกจากระบบ"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            )}
            {!user && (
               <div className="flex items-center justify-center p-2">
                 <div className="animate-pulse bg-gray-200 h-8 w-full rounded"></div>
               </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-gray-100 border-r border-gray-200 transition-transform duration-300 z-50 md:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } w-64 font-['Anuphan',sans-serif]`}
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
              if (item.subItems) {
                const IconComponent = item.icon;
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 font-medium select-none">
                      {IconComponent && <IconComponent className="w-5 h-5" />}
                      <span>{item.name}</span>
                    </div>
                    <div className="pl-12 space-y-1">
                      {item.subItems.map(sub => {
                        const isSubActive = pathname === sub.href || (sub.href !== '/' && pathname?.startsWith(sub.href));
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setMobileMenuOpen?.(false)}
                            className={`flex items-center gap-3 px-4 py-2 text-sm rounded-lg transition-colors ${
                              isSubActive
                                ? 'bg-gray-200 text-gray-900 font-medium'
                                : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                            }`}
                          >
                            <span>{sub.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              const isActive = item.href && (pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href)));
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.href || item.name}
                  href={item.href || '#'}
                  onClick={() => setMobileMenuOpen?.(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-gray-200 text-gray-900 font-medium'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {IconComponent && <IconComponent className="w-5 h-5" />}
                  <span>{item.name}</span>
                  {item.external && <ExternalLinkIcon className="ml-auto w-4 h-4" />}
                </Link>
              );
            })}
          </nav>

          {/* Footer - User Info */}
          <div className="p-4 border-t border-gray-200">
            {user && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                  {user.imgUrl ? (
                     <img src={user.imgUrl} alt="Profile" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <span className="text-white text-xs font-bold">{getInitials(user.firstName, user.lastName)}</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{user.role}</p>
                  <p className="text-xs text-gray-600">{user.firstName} {user.lastName}</p>
                </div>
                <button 
                   onClick={handleLogout}
                   className="text-gray-600 hover:text-gray-900"
                   title="ออกจากระบบ"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
