'use client';

import { useState, useEffect, useRef } from 'react';
import { withBasePath } from '@/utils/basePath';

export interface SelectedProduct {
  productId: number;
  minQuantity: number;
  name: string;
  sku: string;
  image: string;
}

interface SearchResult {
  id: number;
  sku: string;
  translations: { name: string }[];
  images: { imageUrl: string }[];
}

interface Props {
  value: SelectedProduct[];
  onChange: (products: SelectedProduct[]) => void;
}

export default function PromotionProductPicker({ value, onChange }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          withBasePath(`/api/products?search=${encodeURIComponent(searchQuery)}&limit=10&status=published`)
        );
        const data = await res.json();
        setSearchResults(data.data?.items || []);
        setShowDropdown(true);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleAdd = (product: SearchResult) => {
    const alreadyAdded = value.some((p) => p.productId === product.id);
    if (alreadyAdded) return;

    const name = product.translations[0]?.name || product.sku;
    const image = product.images[0]?.imageUrl || '';

    onChange([
      ...value,
      { productId: product.id, minQuantity: 1, name, sku: product.sku, image },
    ]);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const handleRemove = (productId: number) => {
    onChange(value.filter((p) => p.productId !== productId));
  };

  const handleQuantityChange = (productId: number, qty: number) => {
    onChange(
      value.map((p) =>
        p.productId === productId ? { ...p, minQuantity: Math.max(1, qty) } : p
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative" ref={searchRef}>
        <label className="block text-[16px] font-normal text-[#0a0a0a] mb-2">
          เพิ่มสินค้าที่ต้องมีในตะกร้า
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
            placeholder="ค้นหาชื่อสินค้า หรือ SKU..."
            className="w-full pl-10 pr-4 py-2.5 border border-[#e5e5e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all bg-[#fafafa] focus:bg-white text-gray-700"
          />
          {searching && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              <svg className="animate-spin h-4 w-4 text-gray-400" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </span>
          )}
        </div>

        {/* Dropdown */}
        {showDropdown && searchResults.length > 0 && (
          <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-[#e5e5e5] rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {searchResults.map((product) => {
              const alreadyAdded = value.some((p) => p.productId === product.id);
              const name = product.translations[0]?.name || product.sku;
              const image = product.images[0]?.imageUrl || '';
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => handleAdd(product)}
                  disabled={alreadyAdded}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-yellow-50 transition-colors text-left ${alreadyAdded ? 'opacity-40 cursor-not-allowed' : ''}`}
                >
                  <div className="w-10 h-10 rounded bg-gray-100 overflow-hidden shrink-0">
                    {image && (
                      <img src={image} alt={name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
                    <p className="text-xs text-gray-400 font-mono">{product.sku}</p>
                  </div>
                  {alreadyAdded && (
                    <span className="text-xs text-gray-400 shrink-0">เพิ่มแล้ว</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {showDropdown && !searching && searchQuery && searchResults.length === 0 && (
          <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-[#e5e5e5] rounded-lg shadow-lg px-4 py-3 text-sm text-gray-500">
            ไม่พบสินค้า
          </div>
        )}
      </div>

      {/* Selected Products List */}
      {value.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-gray-500">สินค้าที่เลือก ({value.length} รายการ)</p>
          <div className="space-y-2">
            {value.map((product) => (
              <div
                key={product.productId}
                className="flex items-center gap-3 p-3 bg-gray-50 border border-[#e5e5e5] rounded-lg"
              >
                <div className="w-10 h-10 rounded bg-gray-100 overflow-hidden shrink-0">
                  {product.image && (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-xs text-gray-400 font-mono">{product.sku}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="text-xs text-gray-500">จำนวนขั้นต่ำ</label>
                  <input
                    type="number"
                    min={1}
                    value={product.minQuantity}
                    onChange={(e) => handleQuantityChange(product.productId, parseInt(e.target.value) || 1)}
                    className="w-16 px-2 py-1 border border-[#e5e5e5] rounded text-sm text-center focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemove(product.productId)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {value.length === 0 && (
        <p className="text-sm text-gray-400 italic">ยังไม่ได้เลือกสินค้า — ค้นหาและเพิ่มสินค้าด้านบน</p>
      )}
    </div>
  );
}
