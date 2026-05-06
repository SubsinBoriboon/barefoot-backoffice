'use client';

import { withBasePath } from '@/utils/basePath';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { CalendarIcon, ChevronDownIcon } from '../../components/icons';

// Types matching the API response
interface OrderItem {
  id: number;
  productName: string;
  variantDetails: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  product: {
    images: { imageUrl: string }[];
    translations: { name: string }[];
  };
}

interface ShippingInfo {
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  shippingMethod: string;
  trackingNumber: string | null;
  carrier: string | null;
  shippedAt: string | null;
  estimatedDeliveryDate: string | null;
}

interface Order {
  id: number;
  orderNumber: string;
  status: string;
  totalAmount: number;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  taxAmount: number;
  createdAt: string;
  taxId: string | null;
  taxName: string | null;
  taxType: string | null;
  taxEmail: string | null;
  requestTaxInvoice: boolean;
  user: {
    firstName: string | null;
    lastName: string | null;
    companyName: string | null;
    taxId: string | null;
  } | null;
  orderItems: OrderItem[];
  shippingInfo: ShippingInfo | null;
  paymentTransactions: {
    paymentMethod: string;
    paymentIntentId: string | null;
    cardBrand: string | null;
    cardLast4: string | null;
    receiptUrl: string | null;
    status: string;
    paidAt: string | null;
  }[];
  freebie?: string | null;
}

const statusMap: Record<string, { label: string; color: string; bgColor: string; badgeColor: string }> = {
  PENDING: { label: 'รอดำเนินการ', color: '#667085', bgColor: '#F2F4F7', badgeColor: '#667085' },
  CONFIRMED: { label: 'ยืนยันคำสั่งซื้อ', color: '#FF9A00', bgColor: '#FFF9E5', badgeColor: '#FE9A00' },
  PROCESSING: { label: 'เตรียมจัดส่ง', color: '#FF9A00', bgColor: '#FFF9E5', badgeColor: '#FE9A00' },
  SHIPPED: { label: 'จัดส่งแล้ว', color: '#12B76A', bgColor: '#ECFDF3', badgeColor: '#12B76A' },
  DELIVERED: { label: 'สำเร็จ', color: '#12B76A', bgColor: '#ECFDF3', badgeColor: '#12B76A' },
  CANCELLED: { label: 'ยกเลิก', color: '#F04438', bgColor: '#FEF3F2', badgeColor: '#F04438' },
  REFUNDED: { label: 'คืนเงิน', color: '#667085', bgColor: '#F2F4F7', badgeColor: '#667085' },
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states for sidebars
  const [orderStatus, setOrderStatus] = useState('');
  const [carrier, setCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shippedAt, setShippedAt] = useState('');
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState('');
  
  // Freebie states
  const [freebieSearch, setFreebieSearch] = useState('');
  const [freebieVariantId, setFreebieVariantId] = useState<number | null>(null);
  const [freebieQuantity, setFreebieQuantity] = useState<number>(1);
  const [freebieNote, setFreebieNote] = useState('');
  const [publishedProducts, setPublishedProducts] = useState<any[]>([]);
  const [showProductDropdown, setShowProductDropdown] = useState(false);

  // New UI states
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [freebieMode, setFreebieMode] = useState<'note' | 'product'>('note');
  const [freebieProductTypeFilter, setFreebieProductTypeFilter] = useState<string>('');

  useEffect(() => {
    fetchOrder();
    fetchPublishedProducts();
  }, [id]);

  useEffect(() => {
    if (publishedProducts.length > 0 && freebieVariantId && !selectedProductId) {
      for (const p of publishedProducts) {
        const v = p.variants.find((v: any) => v.id === freebieVariantId);
        if (v) {
          setSelectedProductId(p.id);
          setSelectedColor(v.color || '');
          setSelectedSize(v.size || '');
          setFreebieSearch(p.translations[0]?.name || p.sku || '');
          break;
        }
      }
    }
  }, [publishedProducts, freebieVariantId, selectedProductId]);

  const fetchPublishedProducts = async () => {
    try {
      const res = await fetch(withBasePath('/api/products?status=published&limit=100'));
      const data = await res.json();
      if (res.ok && data.data?.items) {
        setPublishedProducts(data.data.items);
      }
    } catch (err) {
      console.error('Failed to fetch published products for freebie', err);
    }
  };

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const response = await fetch(withBasePath(`/api/orders/${id}`));
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch order');
      setOrder(data.data);
      setOrderStatus(data.data.status);
      setCarrier(data.data.shippingInfo?.carrier || '');
      setTrackingNumber(data.data.shippingInfo?.trackingNumber || '');
      setShippedAt(data.data.shippingInfo?.shippedAt ? new Date(data.data.shippingInfo.shippedAt).toISOString().split('T')[0] : '');
      setEstimatedDeliveryDate(data.data.shippingInfo?.estimatedDeliveryDate ? new Date(data.data.shippingInfo.estimatedDeliveryDate).toISOString().split('T')[0] : '');
      
      let parsedName = data.data.freebie || '';
      let parsedVariantId = null;
      let parsedQuantity = 1;
      let parsedNote = '';
      if (parsedName.startsWith('{')) {
        try {
          const parsed = JSON.parse(parsedName);
          parsedName = parsed.name || '';
          parsedVariantId = parsed.variantId || null;
          parsedQuantity = parsed.quantity || 1;
          parsedNote = parsed.note || '';
        } catch(e) {}
      }
      setFreebieSearch(parsedName);
      setFreebieVariantId(parsedVariantId);
      setFreebieQuantity(parsedQuantity);
      setFreebieNote(parsedNote);
      setFreebieMode(parsedVariantId ? 'product' : 'note');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAll = async () => {
    const uneditableStatuses = ["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
    if (order && !uneditableStatuses.includes(order.status) && freebieSearch) {
      const isConfirmed = window.confirm(`คุณแน่ใจใช่ไหม ? คุณได้เลือกของแถม '${freebieSearch}' ให้กับหมายเลขคำสั่งซื้อ ${order.orderNumber} นี้ (สามารถแก้ไขหรือยกเลิกได้ก่อนที่สถานะจะเปลี่ยนเป็น จัดส่งแล้ว)`);
      if (!isConfirmed) return;
    }

    setUpdating(true);
    try {
      const promises = [];

      // Update status
      promises.push(
        fetch(withBasePath(`/api/orders/${id}/status`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: orderStatus }),
        })
      );

      // Create freebie payload (JSON if variantId or note exists, or string)
      let freebiePayload = freebieSearch;
      if (freebieVariantId || freebieNote) {
        let constructedName = freebieSearch;
        if (selectedColor && selectedSize) {
           constructedName = `${freebieSearch} (${selectedColor}, ${selectedSize})`;
        } else if (selectedColor) {
           constructedName = `${freebieSearch} (${selectedColor})`;
        } else if (selectedSize) {
           constructedName = `${freebieSearch} (${selectedSize})`;
        }
        freebiePayload = JSON.stringify({ name: constructedName, variantId: freebieVariantId, quantity: freebieQuantity, note: freebieNote || undefined });
      } else if (!freebieSearch) {
        freebiePayload = '';
      }

      // Update freebie
      promises.push(
        fetch(withBasePath(`/api/orders/${id}/freebie`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ freebie: freebiePayload }),
        })
      );

      // Update shipping
      promises.push(
        fetch(withBasePath(`/api/orders/${id}/shipping`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            carrier,
            trackingNumber,
            shippedAt: shippedAt ? new Date(shippedAt).toISOString() : null,
            estimatedDeliveryDate: estimatedDeliveryDate ? new Date(estimatedDeliveryDate).toISOString() : null,
          }),
        })
      );

      const results = await Promise.all(promises);
      for (const res of results) {
        if (!res.ok) {
           throw new Error('Some updates failed');
        }
      }

      alert('บันทึกข้อมูลทั้งหมดสำเร็จแล้ว');
      fetchOrder();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
    }).format(amount).replace('THB', '฿');
  };

  const handlePrint = () => {
    if (!order?.shippingInfo) {
      alert('ไม่มีข้อมูลที่อยู่จัดส่ง');
      return;
    }
    const s = order.shippingInfo;
    const recipientLines = [
      s.recipientName,
      s.addressLine1,
      s.addressLine2 || '',
      `${s.city} ${s.state} ${s.postalCode}`,
      s.country,
      s.phone,
    ].filter(Boolean);

    const html = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>ใบปะหน้า - ${order.orderNumber}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Anuphan', 'Sarabun', sans-serif; font-size: 14px; color: #000; background: #fff; }
    .label { width: 100mm; min-height: 150mm; padding: 8mm; border: 2px solid #000; margin: auto; }
    .order-number { text-align: center; font-size: 13px; font-weight: bold; margin-bottom: 6mm; letter-spacing: 0.5px; }
    .divider { border: none; border-top: 1.5px solid #000; margin: 4mm 0; }
    .section-title { font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #555; margin-bottom: 2mm; }
    .address { font-size: 13px; line-height: 1.7; }
    .address strong { font-size: 14px; }
    .to-section { margin-top: 4mm; }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="label">
    <div class="order-number">ORDER #${order.orderNumber}</div>
    <hr class="divider" />
    <div class="section-title">ผู้ส่ง</div>
    <div class="address">
      <div>082-649-9235</div>
      <div><strong>บริษัท แบร์ฟุตอิงค์ (ไทยแลนด์) จำกัด</strong></div>
      <div>87/35 อาคารโมเดอร์นทาวน์ สุขุมวิท 63</div>
      <div>แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพ</div>
      <div>10110 คลองตันเหนือ วัฒนา</div>
      <div>กรุงเทพมหานคร 10110</div>
    </div>
    <hr class="divider" />
    <div class="to-section">
      <div class="section-title">ผู้รับ</div>
      <div class="address">
        ${recipientLines.map(l => `<div>${l}</div>`).join('')}
      </div>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); window.onafterprint = function(){ window.close(); }; }<\/script>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=500,height=700');
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  };

  if (loading) return (
    <DashboardLayout>
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    </DashboardLayout>
  );

  if (error || !order) return (
    <DashboardLayout>
      <div className="p-6 text-red-500">Error: {error || 'Order not found'}</div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="p-6 max-w-[1440px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main Content (Left) */}
          <div className="flex-1 bg-white border border-[#e5e5e5] rounded-lg p-[30px] space-y-8">
            {/* Header Area */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-[24px] font-bold text-[#344054] uppercase">
                  หมายเลขที่ #{order.orderNumber}
                </h1>
                <p className="text-[16px] text-[#1d2939] mt-2">
                  วันที่ {formatDate(order.createdAt)}
                </p>
              </div>
              <button onClick={handlePrint} className="bg-[#ffc627] text-[#0a0a0a] px-6 py-2.5 rounded-lg flex items-center gap-2 hover:bg-[#ffb600] transition-colors font-medium">
                <span>พิมพ์ใบปะหน้า</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
              </button>
            </div>

            <hr className="border-[#e5e5e5]" />

            {/* Timeline */}
            <div className="relative pt-[20px] pb-[40px] px-10">
              {/* Progress Line */}
              <div className="absolute top-[63px] left-[16%] right-[16%] h-[2.7px] bg-[#d0d5dd] rounded-[2px]"></div>
              
              <div className="flex justify-between items-start relative z-10 w-full">
                {[
                  { key: 'CONFIRMED', label: 'ยืนยันคำสั่งซื้อ', date: order.createdAt },
                  { key: 'PROCESSING', label: 'เตรียมสินค้า', date: null },
                  { key: 'SHIPPED', label: 'จัดส่ง', date: order.shippingInfo?.shippedAt },
                  { key: 'DELIVERED', label: 'สำเร็จ', date: null },
                ].map((step, idx) => {
                  const statusOrder = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
                  const currentIndex = statusOrder.indexOf(order.status);
                  const stepIndex = statusOrder.indexOf(step.key);
                  const isActive = currentIndex >= stepIndex;

                  return (
                    <div key={idx} className="flex flex-col items-center flex-1 text-center group">
                      <p className={`text-[18px] font-medium leading-[28px] h-[28px] mb-[5px] transition-colors duration-300 ${
                        isActive ? 'text-[#ffc627]' : 'text-[#d0d5dd]'
                      }`}>
                        {step.label}
                      </p>
                      <div className={`w-[22px] h-[22px] rounded-full border-4 border-white shadow-sm transition-all duration-300 ${
                        isActive ? 'bg-[#ffc627]' : 'bg-[#d0d5dd]'
                      }`}></div>
                      <p className="text-[16px] text-[#667085] mt-[5px] leading-[24px]">
                        {step.date 
                          ? new Date(step.date).toLocaleDateString('th-TH', { day: 'numeric', month: 'long' }) 
                          : (idx === 3 ? 'จะถึงเร็วๆ นี้' : '-')}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-5">
              {order.orderItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 pb-5 border-b border-[#e5e5e5] last:border-0 last:pb-0">
                  <div className="w-[124px] h-[124px] relative bg-[#f9f9f9] rounded-lg overflow-hidden border border-gray-100">
                    {item.product.images[0]?.imageUrl ? (
                      <Image
                        src={item.product.images[0].imageUrl}
                        alt={item.productName}
                        fill
                        className="object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">No Image</div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between h-[124px] py-1">
                    <div>
                      <h3 className="text-[20px] font-semibold text-[#0a0a0a] uppercase">{item.productName}</h3>
                      <div className="text-[14px] text-gray-700 mt-1 space-y-0.5">
                        <p><span className="text-[#a3a3a3]">Size: </span>{item.variantDetails.split(',').find(v => v.includes('Size'))?.split(':')[1].trim() || '-'}</p>
                        <p><span className="text-[#a3a3a3]">Color: </span>{item.variantDetails.split(',').find(v => v.includes('Color'))?.split(':')[1].trim() || '-'}</p>
                      </div>
                    </div>
                    <p className="text-[20px] font-semibold text-[#0a0a0a]">{formatPrice(item.unitPrice)}</p>
                  </div>
                </div>
              ))}
            </div>

            <hr className="border-[#e5e5e5]" />

            {/* Shipping & Tax Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-4">
                <h4 className="text-[20px] font-medium text-black">การจัดส่ง</h4>
                <p className="text-[14px] text-[#667085]">รายละเอียด</p>
                <div className="text-[16px] text-[#667085] leading-relaxed">
                  <p className="font-semibold text-gray-900">{order.shippingInfo?.recipientName}</p>
                  <p>{order.shippingInfo?.addressLine1}{order.shippingInfo?.addressLine2 ? ` ${order.shippingInfo.addressLine2}` : ''}</p>
                  <p>{order.shippingInfo?.city} {order.shippingInfo?.state} {order.shippingInfo?.postalCode}</p>
                  <p>{order.shippingInfo?.phone}</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[20px] font-medium text-black">ใบกำกับภาษี</h4>
                {order.requestTaxInvoice ? (
                  <>
                    <span className="inline-block text-[12px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">ขอใบกำกับภาษี</span>
                    <div className="text-[16px] text-[#667085] leading-relaxed">
                      <p className="font-semibold text-gray-900">{order.taxName || '-'}</p>
                      {order.taxType && <p className="text-[13px]">ประเภท: {order.taxType}</p>}
                      {order.taxEmail && <p className="text-[13px]">อีเมล: {order.taxEmail}</p>}
                      <p>เลขประจำตัวผู้เสียภาษี: {order.taxId || '-'}</p>
                    </div>
                  </>
                ) : (
                  <span className="inline-block text-[12px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 font-medium">ไม่ได้ขอใบกำกับภาษี</span>
                )}
              </div>
            </div>

            <hr className="border-[#e5e5e5]" />

            {/* Payment & Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-4">
                <h4 className="text-[20px] font-medium text-black">การชำระเงิน</h4>
                {(() => {
                  const txn = order.paymentTransactions[0];
                  if (!txn) return <p className="text-[14px] text-[#667085]">-</p>;
                  const methodLabel = txn.paymentMethod === 'E_WALLET' ? 'PromptPay' : txn.paymentMethod === 'CREDIT_CARD' ? 'บัตรเครดิต/เดบิต' : txn.paymentMethod;
                  return (
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <p className="text-[14px] text-[#667085]">
                          {txn.cardBrand ? txn.cardBrand.toUpperCase() : methodLabel}
                          {txn.cardLast4 ? ` ••••${txn.cardLast4}` : ''}
                        </p>
                        <span className={`text-[12px] px-2 py-0.5 rounded-full font-medium ${txn.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {txn.status === 'COMPLETED' ? 'ชำระแล้ว' : 'รอชำระ'}
                        </span>
                      </div>
                      {txn.paidAt && (
                        <p className="text-[12px] text-[#a3a3a3]">ชำระเมื่อ {formatDate(txn.paidAt)}</p>
                      )}
                      {txn.paymentIntentId && (
                        <p className="text-[12px] text-[#a3a3a3] font-mono break-all">ID: {txn.paymentIntentId}</p>
                      )}
                      {txn.receiptUrl && (
                        <a
                          href={txn.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[13px] text-[#ffc627] hover:underline font-medium"
                        >
                          ดูใบเสร็จ Stripe →
                        </a>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="space-y-4">
                <h4 className="text-[20px] font-medium text-black">สรุปคำสั่งซื้อ</h4>
                <div className="space-y-3">
                  {order.orderItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[16px]">
                      <span className="font-bold text-[#0a0a0a]">{item.productName} <span className="text-[#a3a3a3] font-normal">x {item.quantity}</span></span>
                      <span className="font-bold">{formatPrice(item.subtotal)}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-[#e5e5e5] space-y-2">
                    <div className="flex justify-between text-[14px] text-[#171717]">
                      <span>การจัดส่ง</span>
                      <span className="font-bold text-[16px]">{formatPrice(order.shippingFee)}</span>
                    </div>
                    <div className="flex justify-between text-[16px] font-bold text-[#0a0a0a] pt-1">
                      <span>รวม</span>
                      <span>{formatPrice(order.totalAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar (Right) */}
          <div className="w-full lg:w-[264px] space-y-6">
            {/* Status Card */}
            <div className="bg-white border border-[#e0e2e7] rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[20px] font-semibold text-[#1a1c21]">สถานะ</h3>
                <span className="text-[14px] px-2 py-1 rounded bg-[#fff9e5] text-[#fe9a00] font-medium border border-[#e5e5e5]">
                  {statusMap[order.status]?.label || order.status}
                </span>
              </div>
              <div className="space-y-1.5">
                <label className="text-[16px] text-[#0a0a0a]">สถานะสินค้า</label>
                <div className="relative">
                  <select 
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    className="w-full h-[36px] px-3 border border-[#e5e5e5] rounded-lg appearance-none bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400"
                  >
                    {Object.keys(statusMap).map(s => (
                      <option key={s} value={s}>{statusMap[s].label}</option>
                    ))}
                  </select>
                  <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Freebie Card */}
            <div className="bg-white border border-[#e0e2e7] rounded-lg p-6 shadow-sm space-y-4">
              <h3 className="text-[20px] font-semibold text-[#1a1c21]">ของแถม</h3>

              {/* Mode Toggle */}
              {(() => {
                const isLocked = ["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(orderStatus);
                return (
                  <div className="flex rounded-lg border border-[#e5e5e5] overflow-hidden w-fit">
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (freebieMode === 'product') {
                          setFreebieMode('note');
                          setFreebieSearch('');
                          setSelectedProductId(null);
                          setSelectedColor('');
                          setSelectedSize('');
                          setFreebieVariantId(null);
                          setFreebieQuantity(1);
                        }
                      }}
                      className={`px-4 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${freebieMode === 'note' ? 'bg-[#1a1c21] text-white' : 'bg-white text-[#667085] hover:bg-gray-50'}`}
                    >
                      หมายเหตุ
                    </button>
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (freebieMode === 'note') {
                          setFreebieMode('product');
                          setFreebieNote('');
                          setFreebieSearch('');
                        }
                      }}
                      className={`px-4 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${freebieMode === 'product' ? 'bg-[#1a1c21] text-white' : 'bg-white text-[#667085] hover:bg-gray-50'}`}
                    >
                      เลือกจาก Product
                    </button>
                  </div>
                );
              })()}

              {freebieMode === 'note' ? (
                /* Note Mode */
                <div className="space-y-1.5">
                  <label className="text-[16px] text-[#0a0a0a]">รายละเอียดของแถม</label>
                  <textarea
                    value={freebieSearch}
                    onChange={(e) => setFreebieSearch(e.target.value)}
                    disabled={["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(orderStatus)}
                    rows={3}
                    className="w-full px-3 py-2 border border-[#e5e5e5] rounded-lg bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 disabled:bg-[#f9fafb] disabled:text-[#667085] disabled:cursor-not-allowed resize-none text-[14px]"
                    placeholder="ระบุรายละเอียดของแถม เช่น ถุงเท้า, ผ้าเช็ดทำความสะอาด..."
                  />
                </div>
              ) : (
                /* Product Mode */
                <div className="space-y-3">
                  {/* Product Type Filter */}
                  {(() => {
                    const productTypes = Array.from(
                      new Map(
                        publishedProducts
                          .filter(p => p.productType?.name)
                          .map(p => [p.productType.name, p.productType.name])
                      ).values()
                    ).sort();
                    if (productTypes.length === 0) return null;
                    const isLocked = ["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(orderStatus);
                    return (
                      <div className="space-y-1.5">
                        <label className="text-[14px] text-[#0a0a0a]">ประเภทสินค้า</label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={isLocked}
                            onClick={() => setFreebieProductTypeFilter('')}
                            className={`px-3 py-1 rounded-full text-sm border transition-colors disabled:cursor-not-allowed ${freebieProductTypeFilter === '' ? 'bg-[#1a1c21] text-white border-[#1a1c21]' : 'bg-white text-[#667085] border-[#e5e5e5] hover:border-gray-400'}`}
                          >
                            ทั้งหมด
                          </button>
                          {productTypes.map(pt => (
                            <button
                              key={pt}
                              type="button"
                              disabled={isLocked}
                              onClick={() => setFreebieProductTypeFilter(pt)}
                              className={`px-3 py-1 rounded-full text-sm border transition-colors disabled:cursor-not-allowed ${freebieProductTypeFilter === pt ? 'bg-[#1a1c21] text-white border-[#1a1c21]' : 'bg-white text-[#667085] border-[#e5e5e5] hover:border-gray-400'}`}
                            >
                              {pt}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="space-y-1.5 relative">
                    <label className="text-[16px] text-[#0a0a0a]">ค้นหาสินค้า</label>
                    <input
                      type="text"
                      value={freebieSearch}
                      onChange={(e) => {
                        setFreebieSearch(e.target.value);
                        setSelectedProductId(null);
                        setSelectedColor('');
                        setSelectedSize('');
                        setFreebieVariantId(null);
                        setShowProductDropdown(true);
                      }}
                      onFocus={() => setShowProductDropdown(true)}
                      onBlur={() => setTimeout(() => setShowProductDropdown(false), 200)}
                      disabled={["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(orderStatus)}
                      className="w-full h-[36px] px-3 border border-[#e5e5e5] rounded-lg bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 placeholder:text-gray-400 disabled:bg-[#f9fafb] disabled:text-[#667085] disabled:cursor-not-allowed"
                      placeholder="พิมพ์ชื่อสินค้าหรือ SKU"
                    />
                    {showProductDropdown && !["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(orderStatus) && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-[#e5e5e5] rounded-xl shadow-lg max-h-[300px] overflow-y-auto overflow-x-hidden">
                        {publishedProducts
                          .filter(p => (!freebieProductTypeFilter || p.productType?.name === freebieProductTypeFilter) && (!freebieSearch || (p.translations[0]?.name || p.sku).toLowerCase().includes(freebieSearch.toLowerCase())))
                          .map(product => {
                            const productName = product.translations[0]?.name || product.sku;
                            return (
                              <div
                                key={product.id}
                                className="p-3 hover:bg-[#fff9e5] cursor-pointer border-b border-[#f2f4f7] last:border-0"
                                onClick={() => {
                                  setFreebieSearch(productName);
                                  setSelectedProductId(product.id);
                                  setSelectedColor('');
                                  setSelectedSize('');
                                  if (product.variants.length === 1 && !product.variants[0].color && !product.variants[0].size) {
                                    setFreebieVariantId(product.variants[0].id);
                                  } else {
                                    setFreebieVariantId(null);
                                  }
                                  setFreebieQuantity(1);
                                  setShowProductDropdown(false);
                                }}
                              >
                                <div className="flex items-center gap-3">
                                  {product.images[0]?.imageUrl && (
                                    <div className="w-10 h-10 relative bg-gray-100 rounded-md overflow-hidden shrink-0">
                                      <Image src={product.images[0].imageUrl} alt="img" fill className="object-cover" />
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-[14px] font-medium text-[#101828] leading-tight">{productName}</p>
                                    <p className="text-[12px] text-[#667085] mt-1">{product.variants.length} ตัวเลือก</p>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        }
                        {publishedProducts.length === 0 && (
                          <div className="p-3 text-sm text-[#667085] text-center">กำลังโหลดสินค้า...</div>
                        )}
                      </div>
                    )}
                  </div>

                  {selectedProductId && (() => {
                    const product = publishedProducts.find(p => p.id === selectedProductId);
                    if (!product) return null;
                    const hasColors = product.variants.some((v: any) => v.color);
                    const hasSizes = product.variants.some((v: any) => v.size);
                    const colors = Array.from(new Set(product.variants.map((v: any) => v.color).filter(Boolean))) as string[];
                    const availableSizes = Array.from(new Set(
                      product.variants
                        .filter((v: any) => !selectedColor || v.color === selectedColor)
                        .map((v: any) => v.size)
                        .filter(Boolean)
                    )) as string[];
                    const isDisabled = ["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(orderStatus);
                    if (!hasColors && !hasSizes) return null;
                    return (
                      <div className="flex gap-3">
                        {hasColors && (
                          <div className="flex-1 space-y-1.5">
                            <label className="text-[14px] text-[#0a0a0a]">สี</label>
                            <div className="relative">
                              <select
                                value={selectedColor}
                                onChange={(e) => {
                                  const color = e.target.value;
                                  setSelectedColor(color);
                                  const newAvailableSizes = Array.from(new Set(
                                    product.variants.filter((v: any) => !color || v.color === color).map((v: any) => v.size).filter(Boolean)
                                  )) as string[];
                                  let nextSize = selectedSize;
                                  if (hasSizes && nextSize && !newAvailableSizes.includes(nextSize)) {
                                    nextSize = '';
                                    setSelectedSize('');
                                  }
                                  const variant = product.variants.find((v: any) =>
                                    v.color === color && (!hasSizes || v.size === nextSize)
                                  );
                                  setFreebieVariantId(variant ? variant.id : null);
                                }}
                                disabled={isDisabled}
                                className="w-full h-[36px] px-3 border border-[#e5e5e5] rounded-lg appearance-none bg-white text-[14px] shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 disabled:bg-[#f9fafb]"
                              >
                                <option value="">เลือกสี</option>
                                {colors.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                              <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            </div>
                          </div>
                        )}
                        {hasSizes && (
                          <div className="flex-1 space-y-1.5">
                            <label className="text-[14px] text-[#0a0a0a]">ขนาด</label>
                            <div className="relative">
                              <select
                                value={selectedSize}
                                onChange={(e) => {
                                  const size = e.target.value;
                                  setSelectedSize(size);
                                  const variant = product.variants.find((v: any) =>
                                    (!hasColors || v.color === selectedColor) && v.size === size
                                  );
                                  setFreebieVariantId(variant ? variant.id : null);
                                }}
                                disabled={isDisabled || (hasColors && !selectedColor)}
                                className="w-full h-[36px] px-3 border border-[#e5e5e5] rounded-lg appearance-none bg-white text-[14px] shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 disabled:bg-[#f9fafb]"
                              >
                                <option value="">เลือกขนาด</option>
                                {availableSizes.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                              <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <div className="space-y-1.5">
                    <label className="text-[16px] text-[#0a0a0a]">จำนวนของแถม</label>
                    <input
                      type="number"
                      min="1"
                      value={freebieQuantity}
                      onChange={(e) => setFreebieQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      disabled={["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(orderStatus) || !freebieSearch}
                      className="w-full h-[36px] px-3 border border-[#e5e5e5] rounded-lg bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 disabled:bg-[#f9fafb] disabled:text-[#667085] disabled:cursor-not-allowed"
                      placeholder="ระบุจำนวน"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[16px] text-[#0a0a0a]">หมายเหตุ</label>
                    <textarea
                      value={freebieNote}
                      onChange={(e) => setFreebieNote(e.target.value)}
                      disabled={["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(orderStatus)}
                      rows={2}
                      className="w-full px-3 py-2 border border-[#e5e5e5] rounded-lg bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 disabled:bg-[#f9fafb] disabled:text-[#667085] disabled:cursor-not-allowed resize-none text-[14px]"
                      placeholder="หมายเหตุเพิ่มเติมสำหรับของแถม"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Tax Invoice Card */}
            <div className="bg-white border border-[#e0e2e7] rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[20px] font-semibold text-[#1a1c21]">ใบกำกับภาษี</h3>
                <span className={`text-[12px] px-2 py-1 rounded-full font-medium ${order.requestTaxInvoice ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                  {order.requestTaxInvoice ? 'ขอใบกำกับ' : 'ไม่ขอ'}
                </span>
              </div>
              {order.requestTaxInvoice ? (
                <div className="space-y-1 text-[14px] text-[#667085]">
                  <p><span className="text-gray-900 font-medium">ชื่อ:</span> {order.taxName || '-'}</p>
                  <p><span className="text-gray-900 font-medium">เลขภาษี:</span> {order.taxId || '-'}</p>
                  {order.taxType && <p><span className="text-gray-900 font-medium">ประเภท:</span> {order.taxType}</p>}
                  {order.taxEmail && <p><span className="text-gray-900 font-medium">อีเมล:</span> {order.taxEmail}</p>}
                </div>
              ) : (
                <p className="text-[14px] text-[#a3a3a3]">ลูกค้าไม่ได้ขอใบกำกับภาษีสำหรับคำสั่งซื้อนี้</p>
              )}
            </div>

            {/* Shipping Details Card */}
            <div className="bg-white border border-[#e0e2e7] rounded-lg p-6 shadow-sm space-y-4">
              <h3 className="text-[20px] font-semibold text-[#1a1c21]">รายละเอียดขนส่ง</h3>
              
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[16px] text-[#0a0a0a]">ชื่อบริษัทขนส่ง</label>
                  <div className="relative">
                    <select 
                      value={carrier}
                      onChange={(e) => setCarrier(e.target.value)}
                      className="w-full h-[36px] px-3 border border-[#e5e5e5] rounded-lg appearance-none bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400"
                    >
                      <option value="">เลือกขนส่ง</option>
                      <option value="Kerry Express">Kerry Express</option>
                      <option value="J&T Express">J&T Express</option>
                      <option value="Flash Express">Flash Express</option>
                      <option value="Thailand Post">Thailand Post</option>
                    </select>
                    <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[16px] text-[#0a0a0a]">เลขพัสดุ</label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="w-full h-[36px] px-3 border border-[#e5e5e5] rounded-lg bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 placeholder:text-gray-400"
                    placeholder="ใส่เลขพัสดุ"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[16px] text-[#0a0a0a]">วันที่จัดส่ง</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={shippedAt}
                      onChange={(e) => setShippedAt(e.target.value)}
                      className="w-full h-[36px] pl-10 pr-3 border border-[#e5e5e5] rounded-lg bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 text-gray-700"
                    />
                    <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[16px] text-[#0a0a0a]">คาดว่าจะถึงภายในวันที่</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={estimatedDeliveryDate}
                      onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
                      className="w-full h-[36px] pl-10 pr-3 border border-[#e5e5e5] rounded-lg bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 text-gray-700"
                    />
                    <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2 pb-6">
              <button 
                onClick={() => router.push('/orders')}
                className="flex-1 py-3 px-4 border border-[#e5e5e5] rounded-lg text-gray-700 font-medium hover:bg-gray-50 bg-white"
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleSaveAll}
                className="flex-1 py-3 px-4 bg-[#ffc627] text-white rounded-lg font-medium hover:bg-[#ffb600] disabled:opacity-50"
                disabled={updating}
              >
                {updating ? 'กำลังบันทึก...' : 'บันทึกทั้งหมด'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
