import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { api, getApiError } from '@/lib/api';
import type { Product, WishlistResponse } from '@/types/commerce';

interface WishlistState {
  products: Product[];
  loading: boolean;
  actionLoading: string | null;
  error: string | null;
}

const initialState: WishlistState = { products: [], loading: false, actionLoading: null, error: null };
const productsFrom = (response: WishlistResponse) => response.data?.products ?? [];

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<WishlistResponse>('/api/wishlist');
    return productsFrom(response.data);
  } catch (error) {
    return rejectWithValue(getApiError(error, 'Không thể tải danh sách yêu thích'));
  }
});

export const addWishlist = createAsyncThunk('wishlist/add', async (productId: string, { rejectWithValue }) => {
  try {
    const response = await api.post<WishlistResponse>('/api/wishlist', { productId });
    return productsFrom(response.data);
  } catch (error) {
    return rejectWithValue(getApiError(error, 'Không thể thêm vào yêu thích'));
  }
});

export const removeWishlist = createAsyncThunk('wishlist/remove', async (productId: string, { rejectWithValue }) => {
  try {
    const response = await api.delete<WishlistResponse>(`/api/wishlist/${productId}`);
    return productsFrom(response.data);
  } catch (error) {
    return rejectWithValue(getApiError(error, 'Không thể xóa khỏi yêu thích'));
  }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: { resetWishlist: () => initialState },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchWishlist.fulfilled, (state, action) => { state.loading = false; state.products = action.payload; })
      .addCase(fetchWishlist.rejected, (state, action) => { state.loading = false; state.error = String(action.payload || 'Không thể tải yêu thích'); })
      .addCase(addWishlist.pending, (state, action) => { state.actionLoading = action.meta.arg; })
      .addCase(addWishlist.fulfilled, (state, action) => { state.actionLoading = null; state.products = action.payload; })
      .addCase(addWishlist.rejected, (state, action) => { state.actionLoading = null; state.error = String(action.payload || 'Không thể cập nhật yêu thích'); })
      .addCase(removeWishlist.pending, (state, action) => { state.actionLoading = action.meta.arg; })
      .addCase(removeWishlist.fulfilled, (state, action) => { state.actionLoading = null; state.products = action.payload; })
      .addCase(removeWishlist.rejected, (state, action) => { state.actionLoading = null; state.error = String(action.payload || 'Không thể cập nhật yêu thích'); });
  },
});

export const { resetWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
