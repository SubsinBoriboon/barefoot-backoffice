'use client';

import { useState, useEffect } from 'react';

interface Category {
  id: number;
  name: string;
}

interface Translation {
  locale: string;
  name: string;
  descriptionFeel: string;
  descriptionSpecs: string;
  descriptionBenefits: string;
}

interface ProductImage {
  id: number;
  imageUrl: string;
}

interface ProductVariant {
  id: number;
  color: string;
  size: string;
  stockQuantity: number;
  isActive: boolean;
}

interface Product {
  id: number;
  sku: string;
  slug: string;
  basePrice: number;
  isActive: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  category: Category;
  translations: Translation[];
  images: ProductImage[];
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

interface ProductPreviewModalProps {
  isOpen: boolean;
  productId: number | null;
  onClose: () => void;
  onEdit: (id: number) => void;
}

export default function ProductPreviewModal({ isOpen, productId, onClose, onEdit }: ProductPreviewModalProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeLocale, setActiveLocale] = useState<'th' | 'en'>('th');

  useEffect(() => {
    if (isOpen && productId) {
      fetchProduct(productId);
    }
  }, [isOpen, productId]);

  const fetchProduct = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
      const response = await fetch(`${basePath}/api/products/${id}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch product');
      }

      const data = await response.json();
      setProduct(data.data);
    } catch (err) {
      console.error('Error fetching product:', err);
      setError('ไม่สามารถโหลดข้อมูลสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const getTranslation = (locale: string) => {
    return product?.translations.find(t => t.locale === locale);
  };

  const formatPrice = (price: number) => {
    return `฿${price.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTotalStock = () => {
    return product?.variants.reduce((sum, v) => sum + v.stockQuantity, 0) || 0;
  };

  if (!isOpen) return null;

  const translation = getTranslation(activeLocale);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">รายละเอียดสินค้า</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => productId && onEdit(productId)}
                  className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-medium"
                >
                  ✏️ แก้ไข
                </button>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 text-2xl px-2"
                >
                  ×
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading && (
              <div className="text-center py-8 text-gray-500">
                กำลังโหลดข้อมูล...
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
                {error}
              </div>
            )}

            {product && !loading && (
              <div className="space-y-6">
                {/* Product Images */}
                <div className="flex gap-4">
                  <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                    {product.images[0] ? (
                      <img
                        src={product.images[0].imageUrl}
                        alt={translation?.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-4xl">👟</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900">{translation?.name}</h3>
                    <p className="text-gray-500 mt-1">SKU: {product.sku}</p>
                    <p className="text-2xl font-bold text-yellow-600 mt-2">
                      {formatPrice(Number(product.basePrice))}
                    </p>
                  </div>
                </div>

                {/* Quick Info */}
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-500">หมวดหมู่</p>
                    <p className="font-medium text-gray-900">{product.category.name}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-500">คงคลัง</p>
                    <p className="font-medium text-gray-900">{getTotalStock()} ชิ้น</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-500">Variants</p>
                    <p className="font-medium text-gray-900">{product.variants.length}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-500">สถานะ</p>
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      product.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {product.isActive ? 'เผยแพร่' : 'ปิดใช้งาน'}
                    </span>
                  </div>
                </div>

                {/* Flags */}
                <div className="flex gap-2">
                  {product.isFeatured && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                      ⭐ สินค้าแนะนำ
                    </span>
                  )}
                  {product.isBestseller && (
                    <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                      🔥 ขายดี
                    </span>
                  )}
                  {product.isNewArrival && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                      🆕 สินค้าใหม่
                    </span>
                  )}
                </div>

                {/* Language Toggle */}
                <div className="flex gap-2 border-b border-gray-200">
                  <button
                    onClick={() => setActiveLocale('th')}
                    className={`px-4 py-2 font-medium ${
                      activeLocale === 'th'
                        ? 'border-b-2 border-yellow-500 text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    🇹🇭 ภาษาไทย
                  </button>
                  <button
                    onClick={() => setActiveLocale('en')}
                    className={`px-4 py-2 font-medium ${
                      activeLocale === 'en'
                        ? 'border-b-2 border-yellow-500 text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    🇺🇸 English
                  </button>
                </div>

                {/* Description */}
                {translation && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-2">Feel</h4>
                      <p className="text-gray-600 bg-gray-50 rounded-lg p-3">
                        {translation.descriptionFeel}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-2">Specs</h4>
                      <p className="text-gray-600 bg-gray-50 rounded-lg p-3">
                        {translation.descriptionSpecs}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-2">Benefits</h4>
                      <p className="text-gray-600 bg-gray-50 rounded-lg p-3">
                        {translation.descriptionBenefits}
                      </p>
                    </div>
                  </div>
                )}

                {/* Variants */}
                {product.variants.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3">Variants</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left">สี</th>
                            <th className="px-4 py-2 text-left">ไซส์</th>
                            <th className="px-4 py-2 text-right">คงคลัง</th>
                          </tr>
                        </thead>
                        <tbody>
                          {product.variants.map((variant) => (
                            <tr key={variant.id} className="border-t border-gray-100">
                              <td className="px-4 py-2">{variant.color}</td>
                              <td className="px-4 py-2">{variant.size}</td>
                              <td className="px-4 py-2 text-right">{variant.stockQuantity}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Timestamps */}
                <div className="text-sm text-gray-500 pt-4 border-t border-gray-200">
                  <p>สร้างเมื่อ: {formatDate(product.createdAt)}</p>
                  <p>แก้ไขล่าสุด: {formatDate(product.updatedAt)}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
