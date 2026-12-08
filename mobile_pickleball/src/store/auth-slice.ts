import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { api, getApiError } from '@/lib/api';
import { authStorage } from '@/lib/auth-storage';
import type { AuthUser, LoginResponse } from '@/types/commerce';

interface AuthState {
  user: AuthUser | null;
  ready: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  ready: false,
  loading: false,
  error: null,
};

export const restoreSession = createAsyncThunk('auth/restore', async () => {
  const [token, savedUser] = await Promise.all([authStorage.getToken(), authStorage.getUser()]);
  if (!token || !savedUser) return null;
  try {
    return JSON.parse(savedUser) as AuthUser;
  } catch {
    await authStorage.clear();
    return null;
  }
});

export const login = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await api.post<LoginResponse>('/api/users/login', payload);
      await authStorage.saveSession(response.data.accessToken, response.data.refreshToken, JSON.stringify(response.data.user));
      return response.data.user;
    } catch (error) {
      return rejectWithValue(getApiError(error, 'Đăng nhập không thành công'));
    }
  },
);

export const registerAccount = createAsyncThunk(
  'auth/register',
  async (payload: { name: string; phone: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      await api.post('/api/users/register', payload);
      const response = await api.post<LoginResponse>('/api/users/login', { email: payload.email, password: payload.password });
      await authStorage.saveSession(response.data.accessToken, response.data.refreshToken, JSON.stringify(response.data.user));
      return response.data.user;
    } catch (error) {
      return rejectWithValue(getApiError(error, 'Không thể tạo tài khoản'));
    }
  },
);

const normalizeProfile = (profile: AuthUser & { _id?: string }) => ({
  ...profile,
  id: profile.id || profile._id || '',
});

export const fetchProfile = createAsyncThunk('auth/profile', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<{ status: string; data: AuthUser & { _id?: string } }>('/api/users/profile');
    const user = normalizeProfile(response.data.data);
    const token = await authStorage.getToken();
    const refreshToken = await authStorage.getRefreshToken();
    if (token) await authStorage.saveSession(token, refreshToken || undefined, JSON.stringify(user));
    return user;
  } catch (error) {
    return rejectWithValue(getApiError(error, 'Không thể tải hồ sơ'));
  }
});

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (payload: { name: string; phone: string; address?: string[] }, { rejectWithValue }) => {
    try {
      const response = await api.put<{ status: string; data: AuthUser & { _id?: string } }>('/api/users/profile', payload);
      const user = normalizeProfile(response.data.data);
      const token = await authStorage.getToken();
      const refreshToken = await authStorage.getRefreshToken();
      if (token) await authStorage.saveSession(token, refreshToken || undefined, JSON.stringify(user));
      return user;
    } catch (error) {
      return rejectWithValue(getApiError(error, 'Không thể cập nhật hồ sơ'));
    }
  },
);

export const updateAvatar = createAsyncThunk(
  'auth/updateAvatar',
  async (asset: { uri: string; name: string; type: string }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('avatar', asset as unknown as Blob);
      const response = await api.put<{ status: string; data: AuthUser & { _id?: string } }>('/api/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const user = normalizeProfile(response.data.data);
      const token = await authStorage.getToken();
      const refreshToken = await authStorage.getRefreshToken();
      if (token) await authStorage.saveSession(token, refreshToken || undefined, JSON.stringify(user));
      return user;
    } catch (error) {
      return rejectWithValue(getApiError(error, 'Không thể cập nhật ảnh đại diện'));
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  const refreshToken = await authStorage.getRefreshToken();
  try {
    await api.post('/api/users/logout', { refreshToken });
  } finally {
    await authStorage.clear();
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.ready = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.ready = true;
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Đăng nhập không thành công');
      })
      .addCase(registerAccount.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerAccount.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(registerAccount.rejected, (state, action) => { state.loading = false; state.error = String(action.payload || 'Không thể tạo tài khoản'); })
      .addCase(fetchProfile.fulfilled, (state, action) => { state.user = action.payload; })
      .addCase(updateProfile.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateProfile.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(updateProfile.rejected, (state, action) => { state.loading = false; state.error = String(action.payload || 'Không thể cập nhật hồ sơ'); })
      .addCase(updateAvatar.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateAvatar.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(updateAvatar.rejected, (state, action) => { state.loading = false; state.error = String(action.payload || 'Không thể cập nhật ảnh'); })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
