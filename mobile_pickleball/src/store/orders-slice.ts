import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { api, getApiError } from '@/lib/api';
import type { Order, OrderListResponse, OrderResponse } from '@/types/commerce';

interface OrdersState {
  orders: Order[];
  loading: boolean;
  actionLoading: string | null;
  error: string | null;
}

const initialState: OrdersState = { orders: [], loading: false, actionLoading: null, error: null };

export const fetchOrders = createAsyncThunk('orders/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<OrderListResponse>('/api/orders/my-orders');
    return response.data.data ?? [];
  } catch (error) {
    return rejectWithValue(getApiError(error, 'Không thể tải đơn hàng'));
  }
});

export const cancelOrder = createAsyncThunk('orders/cancel', async (orderId: string, { rejectWithValue }) => {
  try {
    const response = await api.put<OrderResponse>(`/api/orders/my-orders/${orderId}/cancel`);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(getApiError(error, 'Không thể hủy đơn hàng'));
  }
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: { resetOrders: () => initialState },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchOrders.fulfilled, (state, action) => { state.loading = false; state.orders = action.payload; })
      .addCase(fetchOrders.rejected, (state, action) => { state.loading = false; state.error = String(action.payload || 'Không thể tải đơn hàng'); })
      .addCase(cancelOrder.pending, (state, action) => { state.actionLoading = action.meta.arg; })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.actionLoading = null;
        const index = state.orders.findIndex((order) => order._id === action.payload._id);
        if (index >= 0) state.orders[index] = action.payload;
      })
      .addCase(cancelOrder.rejected, (state, action) => { state.actionLoading = null; state.error = String(action.payload || 'Không thể hủy đơn'); });
  },
});

export const { resetOrders } = ordersSlice.actions;
export default ordersSlice.reducer;
