'use client';

import React from 'react';

export type ProductStatus = 'DRAFT' | 'PUBLISHED' | 'OFFLINE';

interface StatusHeaderProps {
  status: ProductStatus;
  setStatus: (status: ProductStatus) => void;
  disabled?: boolean;
}

const statusLabels: Record<ProductStatus, string> = {
  DRAFT: 'ฉบับร่าง',
  PUBLISHED: 'เผยแพร่แล้ว',
  OFFLINE: 'สินค้าออฟไลน์',
};

export default function StatusHeader({ status, setStatus, disabled = false }: StatusHeaderProps) {
  const statuses: { value: ProductStatus; label: string; icon: React.ReactNode }[] = [
    { 
      value: 'DRAFT', 
      label: 'ฉบับร่าง', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13.5V4a2 2 0 0 1 2-2h8.5L20 7.5V20a2 2 0 0 1-2 2h-5.5"/><polyline points="14 2 14 8 20 8"/><path d="M10.42 12.61a2.1 2.1 0 1 1 2.97 2.97L7.95 21 4 22l1-3.95 5.42-5.44Z"/></svg>
      )
    },
    { 
      value: 'PUBLISHED', 
      label: 'เผยแพร่แล้ว', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
      )
    },
    { 
      value: 'OFFLINE', 
      label: 'สินค้าออฟไลน์', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
      )
    },
  ];

  return (
    <div className="flex flex-col gap-6 mb-8 mt-2 items-start">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">สถานะสินค้า</h2>
        <div className="inline-flex p-1 bg-gray-100/80 backdrop-blur-sm rounded-xl border border-gray-200/50 shadow-inner">
          {statuses.map((s) => (
            <button
              key={s.value}
              type="button"
              disabled={disabled}
              onClick={() => setStatus(s.value)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200
                ${status === s.value 
                  ? `bg-white text-gray-900 shadow-md transform scale-105 z-10` 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'}
                ${disabled ? 'opacity-70 cursor-not-allowed' : ''}
              `}
            >
              <span className={`${status === s.value ? 'text-yellow-500' : 'text-gray-400'} transition-colors`}>
                {s.icon}
              </span>
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
