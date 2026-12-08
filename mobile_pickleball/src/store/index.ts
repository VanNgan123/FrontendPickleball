import { configureStore } from '@reduxjs/toolkit';

import authReducer from './auth-slice';
import cartReducer from './cart-slice';
import productsReducer from './products-slice';
import wishlistReducer from './wishlist-slice';
import ordersReducer from './orders-slice';
import notificationsReducer from './notifications-slice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    products: productsReducer,
    wishlist: wishlistReducer,
    orders: ordersReducer,
    notifications: notificationsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
