export type ProductVariantFilter = {
  productId: number;
  isActive?: boolean;
  isPreorder?: boolean;
};

// Product Translation interface
export interface ProductTranslation {
  locale: string;
  name: string;
  descriptionFeel: string;
  descriptionSpecs: string;
  descriptionBenefits: string;
  descriptionCare?: string;
}

export interface CreateProductRequest {
  categoryId: number;
  translations: ProductTranslation[]; // array ของ translations (อย่างน้อย th และ en)
  slug: string;
  sku: string;
  basePrice: number;
  gender?: 'MALE' | 'FEMALE' | 'UNISEX';
  isFeatured?: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  isActive?: boolean;
  status?: 'DRAFT' | 'PUBLISHED' | 'OFFLINE';
  activityIds?: number[];
  insoleThickness?: 'MAXIMUM' | 'MEDIUM' | 'MODERATE';
  productTypeId?: number | null;
  variants?: CreateProductVariantRequest[];
  images?: { imageUrl: string; color?: string; sortOrder?: number; imageType?: string }[];
}

export interface ProductImage {
  imageUrl: string;
  color?: string;
  sortOrder?: number;
  imageType?: string;
}

export interface UpdateProductRequest {
  categoryId?: number;
  translations?: ProductTranslation[];
  slug?: string;
  sku?: string;
  basePrice?: number;
  gender?: 'MALE' | 'FEMALE' | 'UNISEX';
  isFeatured?: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  isActive?: boolean;
  status?: 'DRAFT' | 'PUBLISHED' | 'OFFLINE';
  activityIds?: number[];
  insoleThickness?: 'MAXIMUM' | 'MEDIUM' | 'MODERATE' | null;
  productTypeId?: number | null;
  variants?: CreateProductVariantRequest[];
  images?: { imageUrl: string; color?: string; sortOrder?: number; imageType?: string }[];
}

export interface ProductQueryParams {
  categoryId?: string;
  isActive?: string | null;
  isFeatured?: string | null;
  isBestseller?: string | null;
  isNewArrival?: string | null;
  isOnSale?: string | null;
  minPrice?: string;
  maxPrice?: string;
  activity?: string; // slug or id
  gender?: string; // Men, Women, Unisex
  sort?: string; // price_asc, price_desc, date_asc, date_desc
  search?: string;
  locale?: string; // เพิ่ม locale สำหรับ filter
  page?: string;
  limit?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateProductVariantRequest {
  color: string;
  size: string;
  variantSku: string;
  priceAdjustment?: number;
  stockQuantity: number;
  isPreorder?: boolean;
  preorderQuantity?: number;
  estimatedShipDate?: string;
  isActive?: boolean;
}

export interface UpdateProductVariantRequest {
  color?: string;
  size?: string;
  variantSku?: string;
  priceAdjustment?: number;
  stockQuantity?: number;
  isPreorder?: boolean;
  preorderQuantity?: number;
  estimatedShipDate?: string | null;
  isActive?: boolean;
}