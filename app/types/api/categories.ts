export interface CreateCategoryRequest {
  name: string;
  slug: string;
  description?: string;
  type: string;
  sortOrder?: number;
  isActive?: boolean;
  imgUrl?: string | null;
}

export interface UpdateCategoryRequest {
  name?: string;
  slug?: string;
  description?: string | null;
  type?: string;
  sortOrder?: number;
  isActive?: boolean;
  imgUrl?: string | null;
}

export type CategoryQueryParams = {
  isActive?: string | null;
  type?: string | null;
} & Record<string, string | number | boolean | null | undefined>;
