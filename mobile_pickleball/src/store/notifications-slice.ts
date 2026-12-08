import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { api, getApiError } from '@/lib/api';
import type { AppNotification, NotificationListResponse } from '@/types/commerce';

interface NotificationsState {
  notifications: AppNotification[];
  unread: number;
  loading: boolean;
  error: string | null;
}

const initialState: NotificationsState = { notifications: [], unread: 0, loading: false, error: null };

export const fetchNotifications = createAsyncThunk('notifications/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<NotificationListResponse>('/api/notifications', { params: { page: 1, limit: 50 } });
    return response.data.notifications ?? [];
  } catch (error) {
    return rejectWithValue(getApiError(error, 'Không thể tải thông báo'));
  }
});

export const markNotificationRead = createAsyncThunk('notifications/read', async (id: string) => {
  await api.put(`/api/notifications/${id}/read`);
  return id;
});

export const markAllNotificationsRead = createAsyncThunk('notifications/readAll', async () => {
  await api.put('/api/notifications/read-all');
});

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: { resetNotifications: () => initialState },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload;
        state.unread = action.payload.filter((item) => !item.isRead).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => { state.loading = false; state.error = String(action.payload || 'Không thể tải thông báo'); })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const item = state.notifications.find((notification) => notification._id === action.payload);
        if (item && !item.isRead) { item.isRead = true; state.unread = Math.max(0, state.unread - 1); }
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.notifications.forEach((item) => { item.isRead = true; });
        state.unread = 0;
      });
  },
});

export const { resetNotifications } = notificationsSlice.actions;
export default notificationsSlice.reducer;
