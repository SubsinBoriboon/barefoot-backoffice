import { Gender, CategoryType } from "@prisma/client";

export interface CreateCategoryRequest {
  name: string;
  slug: string;
  description?: string;
  gender: Gender;
  type: CategoryType;
  sortOrder?: number;
  isActive?: boolean;
  imgUrl?: string | null;
}

export interface UpdateCategoryRequest {
  name?: string;
  slug?: string;
  description?: string | null;
  gender?: Gender;
  type?: CategoryType;
  sortOrder?: number;
  isActive?: boolean;
  imgUrl?: string | null;
}

export type CategoryQueryParams = {
  isActive?: string | null;
  gender?: string | null;
  type?: string | null;
} & Record<string, string | number | boolean | null | undefined>;
