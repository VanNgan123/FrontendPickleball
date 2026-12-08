import type { Category, Product } from '@/types/commerce';

import { API_BASE_URL } from '@/lib/api';

export const formatPrice = (value: number) =>
  `${Math.max(0, value || 0).toLocaleString('vi-VN')}₫`;

export const getProductPrice = (product: Product) => product.salePrice ?? product.price;

export const getDiscountPercent = (product: Product) => {
  if (!product.salePrice || product.salePrice >= product.price) return 0;
  return Math.round(((product.price - product.salePrice) / product.price) * 100);
};

export const resolveImageUrl = (path?: string | null) => {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.replace(/\\/g, '/');
  return `${API_BASE_URL.replace(/\/$/, '')}/${normalized.replace(/^\//, '')}`;
};

export const productHasCategory = (product: Product, categoryId: string) =>
  product.categories?.some((category) =>
    typeof category === 'string' ? category === categoryId : category._id === categoryId,
  ) ?? false;

export const getCategoryName = (category: Category) => category.name.trim();
