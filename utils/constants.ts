export enum ProductDisplayStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  OFFLINE = 'OFFLINE',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
  LOW_STOCK = 'LOW_STOCK',
}

export const STATUS_LABELS: Record<ProductDisplayStatus, string> = {
  [ProductDisplayStatus.DRAFT]: 'ฉบับร่าง',
  [ProductDisplayStatus.LOW_STOCK]: 'สต็อกใกล้หมด',
  [ProductDisplayStatus.PUBLISHED]: 'เผยแพร่แล้ว',
  [ProductDisplayStatus.OUT_OF_STOCK]: 'สินค้าหมด',
  [ProductDisplayStatus.OFFLINE]: 'สินค้าออฟไลน์',
};

export const STATUS_COLORS: Record<ProductDisplayStatus, string> = {
  [ProductDisplayStatus.DRAFT]: 'bg-gray-100 text-gray-700',
  [ProductDisplayStatus.LOW_STOCK]: 'bg-orange-100 text-orange-700',
  [ProductDisplayStatus.PUBLISHED]: 'bg-green-100 text-green-700',
  [ProductDisplayStatus.OUT_OF_STOCK]: 'bg-red-100 text-red-700',
  [ProductDisplayStatus.OFFLINE]: 'bg-gray-200 text-gray-600',
};
