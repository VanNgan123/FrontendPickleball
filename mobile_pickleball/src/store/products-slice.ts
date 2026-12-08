import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { api, getApiError } from '@/lib/api';
import type { Category, Pagination, Product, ProductDetailResponse, ProductResponse } from '@/types/commerce';

interface ProductsState {
  products: Product[];
  categories: Category[];
  currentProduct: Product | null;
  pagination: Pagination | null;
  loading: boolean;
  detailLoading: boolean;
  error: string | null;
}

const initialState: ProductsState = {
  products: [],
  categories: [],
  currentProduct: null,
  pagination: null,
  loading: false,
  detailLoading: false,
  error: null,
};

export const fetchCatalog = createAsyncThunk(
  'products/fetchCatalog',
  async (_, { rejectWithValue }) => {
    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        api.get<ProductResponse>('/api/products', { params: { page: 1, limit: 0 } }),
        api.get<Category[]>('/api/category'),
      ]);
      return {
        products: productsResponse.data.data ?? [],
        pagination: productsResponse.data.pagination ?? null,
        categories: Array.isArray(categoriesResponse.data) ? categoriesResponse.data : [],
      };
    } catch (error) {
      return rejectWithValue(getApiError(error, 'Không thể tải danh mục sản phẩm'));
    }
  },
);

export const fetchProductDetail = createAsyncThunk(
  'products/fetchDetail',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ProductDetailResponse>(`/api/products/${id}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getApiError(error, 'Không thể tải sản phẩm'));
    }
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCatalog.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCatalog.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.categories = action.payload.categories;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCatalog.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Không thể tải sản phẩm');
      })
      .addCase(fetchProductDetail.pending, (state) => {
        state.detailLoading = true;
      })
      .addCase(fetchProductDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchProductDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = String(action.payload || 'Không thể tải sản phẩm');
      });
  },
});

export const { clearCurrentProduct } = productsSlice.actions;
export default productsSlice.reducer;
