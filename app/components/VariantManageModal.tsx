'use client';

import { useState, useEffect, useCallback } from 'react';
import Input from './ui/Input';
import Button from './ui/Button';

interface Variant {
  id: number;
  color: string;
  size: string;
  variantSku: string;
  stockQuantity: number;
  priceAdjustment: number;
  isActive: boolean;
}

interface Product {
  id: number;
  sku: string;
  translations: { name: string; locale: string }[];
  variants: Variant[];
}

interface VariantManageModalProps {
  isOpen: boolean;
  productId: number | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function VariantManageModal({ isOpen, productId, onClose, onSuccess }: VariantManageModalProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New variant form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newColor, setNewColor] = useState('');
  const [newSize, setNewSize] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newStock, setNewStock] = useState('');
  const [newPriceAdj, setNewPriceAdj] = useState('0');

  const fetchProduct = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
      const response = await fetch(`${basePath}/api/products/${productId}`, { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch product');
      const data = await response.json();
      setProduct(data.data);
      setVariants(data.data.variants || []);
    } catch (err) {
      console.error('Error:', err);
      setError('ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (isOpen && productId) {
      fetchProduct();
    }
  }, [isOpen, productId, fetchProduct]);

  const handleAddVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
      const response = await fetch(`${basePath}/api/products/${productId}/variants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          color: newColor,
          size: newSize,
          variantSku: newSku,
          stockQuantity: Number(newStock),
          priceAdjustment: Number(newPriceAdj),
          isActive: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || data.message || 'เกิดข้อผิดพลาด');
        setSaving(false);
        return;
      }

      // Reset form and refresh
      setNewColor('');
      setNewSize('');
      setNewSku('');
      setNewStock('');
      setNewPriceAdj('0');
      setShowAddForm(false);
      fetchProduct();
    } catch (err) {
      console.error('Error:', err);
      setError('ไม่สามารถเพิ่ม variant ได้');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVariant = async (variantId: number) => {
    if (!confirm('ต้องการลบ variant นี้หรือไม่?')) return;

    try {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
      const response = await fetch(`${basePath}/api/products/${productId}/variants/${variantId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'ไม่สามารถลบได้');
        return;
      }

      fetchProduct();
    } catch (err) {
      console.error('Error:', err);
      setError('ไม่สามารถลบ variant ได้');
    }
  };

  const getProductName = () => {
    const th = product?.translations.find(t => t.locale === 'th');
    const en = product?.translations.find(t => t.locale === 'en');
    return th?.name || en?.name || 'ไม่มีชื่อ';
  };

  const generateVariantSku = () => {
    if (product && newColor && newSize) {
      const colorCode = newColor.substring(0, 3).toUpperCase();
      const sizeCode = newSize.toUpperCase();
      setNewSku(`${product.sku}-${colorCode}-${sizeCode}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">จัดการ Variants</h2>
                {product && (
                  <p className="text-sm text-gray-500">{getProductName()} ({product.sku})</p>
                )}
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading && (
              <div className="text-center py-8 text-gray-500">กำลังโหลดข้อมูล...</div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600 mb-4">{error}</div>
            )}

            {!loading && product && (
              <div className="space-y-6">
                {/* Summary */}
                <div className="bg-yellow-50 rounded-lg p-4">
                  <p className="text-sm">
                    <span className="font-medium">รวม {variants.length} variants</span>
                    <span className="mx-2">•</span>
                    <span>Stock รวม: {variants.reduce((sum, v) => sum + v.stockQuantity, 0)} ชิ้น</span>
                  </p>
                </div>

                {/* Variants Table */}
                {variants.length > 0 ? (
                  <div className="overflow-x-auto border border-gray-200 rounded-lg">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium text-gray-700">สี</th>
                          <th className="px-4 py-3 text-left font-medium text-gray-700">ไซส์</th>
                          <th className="px-4 py-3 text-left font-medium text-gray-700">SKU</th>
                          <th className="px-4 py-3 text-right font-medium text-gray-700">Stock</th>
                          <th className="px-4 py-3 text-right font-medium text-gray-700">ราคาเพิ่ม</th>
                          <th className="px-4 py-3 text-center font-medium text-gray-700">สถานะ</th>
                          <th className="px-4 py-3"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {variants.map((variant) => (
                          <tr key={variant.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3">{variant.color}</td>
                            <td className="px-4 py-3">{variant.size}</td>
                            <td className="px-4 py-3 font-mono text-xs">{variant.variantSku}</td>
                            <td className="px-4 py-3 text-right">{variant.stockQuantity}</td>
                            <td className="px-4 py-3 text-right">
                              {Number(variant.priceAdjustment) > 0 ? `+฿${variant.priceAdjustment}` : '-'}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`px-2 py-1 rounded text-xs ${
                                variant.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                              }`}>
                                {variant.isActive ? 'เปิด' : 'ปิด'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => handleDeleteVariant(variant.id)}
                                className="text-red-500 hover:text-red-700"
                                title="ลบ"
                              >
                                🗑️
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                    ยังไม่มี variants - เพิ่มสี/ไซส์เพื่อเริ่มขาย
                  </div>
                )}

                {/* Add Variant Form */}
                {showAddForm ? (
                  <form onSubmit={handleAddVariant} className="border border-gray-200 rounded-lg p-4 space-y-4 bg-gray-50">
                    <h3 className="font-semibold text-gray-900">เพิ่ม Variant ใหม่</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="สี"
                        id="color"
                        value={newColor}
                        onChange={(e) => setNewColor(e.target.value)}
                        onBlur={generateVariantSku}
                        placeholder="เช่น Black, White"
                        required
                      />
                      <Input
                        label="ไซส์"
                        id="size"
                        value={newSize}
                        onChange={(e) => setNewSize(e.target.value)}
                        onBlur={generateVariantSku}
                        placeholder="เช่น 40, 41, 42"
                        required
                      />
                      <Input
                        label="Variant SKU"
                        id="variantSku"
                        value={newSku}
                        onChange={(e) => setNewSku(e.target.value)}
                        placeholder="Auto-generated"
                        required
                      />
                      <Input
                        label="จำนวน Stock"
                        id="stock"
                        type="number"
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        placeholder="0"
                        required
                      />
                      <Input
                        label="ราคาเพิ่ม (บาท)"
                        id="priceAdj"
                        type="number"
                        value={newPriceAdj}
                        onChange={(e) => setNewPriceAdj(e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                      >
                        ยกเลิก
                      </button>
                      <Button type="submit" disabled={saving}>
                        {saving ? 'กำลังบันทึก...' : 'เพิ่ม Variant'}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-yellow-500 hover:text-yellow-600 font-medium"
                  >
                    + เพิ่ม Variant ใหม่
                  </button>
                )}

                {/* Close Button */}
                <div className="pt-4 border-t border-gray-200">
                  <button
                    onClick={() => {
                      onSuccess?.();
                      onClose();
                    }}
                    className="w-full px-4 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-medium"
                  >
                    เสร็จสิ้น
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
