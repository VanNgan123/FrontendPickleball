import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { api, getApiError } from '@/lib/api';
import type { CartItem, CartResponse } from '@/types/commerce';

interface CartState {
  items: CartItem[];
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  loading: false,
  actionLoading: false,
  error: null,
};

const getItems = (response: CartResponse) => response.data?.items ?? [];

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<CartResponse>('/api/cart/me');
    return getItems(response.data);
  } catch (error) {
    return rejectWithValue(getApiError(error, 'Không thể tải giỏ hàng'));
  }
});

export const addCartItem = createAsyncThunk(
  'cart/add',
  async (payload: { productId: string; qty: number; size?: string }, { rejectWithValue }) => {
    try {
      const response = await api.post<CartResponse>('/api/cart', payload);
      return getItems(response.data);
    } catch (error) {
      return rejectWithValue(getApiError(error, 'Không thể thêm vào giỏ hàng'));
    }
  },
);

export const updateCartItem = createAsyncThunk(
  'cart/update',
  async (payload: { productId: string; qty: number; size?: string }, { rejectWithValue }) => {
    try {
      const response = await api.put<CartResponse>('/api/cart', payload);
      return getItems(response.data);
    } catch (error) {
      return rejectWithValue(getApiError(error, 'Không thể cập nhật giỏ hàng'));
    }
  },
);

export const removeCartItem = createAsyncThunk(
  'cart/remove',
  async (payload: string | { productId: string; size?: string }, { rejectWithValue }) => {
    try {
      // Chap nhan ca dang cu (chuoi productId) va dang moi (co size)
      const productId = typeof payload === 'string' ? payload : payload.productId;
      const size = typeof payload === 'string' ? undefined : payload.size;
      const query = size ? `?size=${encodeURIComponent(size)}` : '';
      const response = await api.delete<CartResponse>(`/api/cart/${productId}${query}`);
      return getItems(response.data);
    } catch (error) {
      return rejectWithValue(getApiError(error, 'Không thể xóa sản phẩm'));
    }
  },
);

export const clearCart = createAsyncThunk('cart/clear', async (_, { rejectWithValue }) => {
  try {
    const response = await api.delete<CartResponse>('/api/cart/clear/all');
    return getItems(response.data);
  } catch (error) {
    return rejectWithValue(getApiError(error, 'Không thể xóa toàn bộ giỏ hàng'));
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    resetCart: (state) => {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Không thể tải giỏ hàng');
      });

    for (const thunk of [addCartItem, updateCartItem, removeCartItem, clearCart]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.actionLoading = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.actionLoading = false;
          state.items = action.payload;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.actionLoading = false;
          state.error = String(action.payload || 'Không thể cập nhật giỏ hàng');
        });
    }
  },
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;
