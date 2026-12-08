export interface Category {
  _id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  image?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  salePrice?: number;
  brand?: string;
  categories?: (Category | string)[];
  image: string[];
  stock: number;
  /** Danh sach size ban. Rong = san pham khong co size. */
  sizes?: string[];
  specs?: Record<string, unknown>;
  createdAt?: string;
  soldCount?: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ProductResponse {
  status: string;
  message: string;
  data: Product[];
  pagination?: Pagination;
}

export interface ProductDetailResponse {
  status: string;
  message: string;
  data: Product;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'staff' | 'admin';
  avatar?: string;
  phone?: string;
  address?: string[];
}

export interface LoginResponse {
  status: string;
  message: string;
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

export interface CartProduct {
  _id: string;
  name: string;
  price: number;
  salePrice?: number;
  image: string[];
  stock: number;
  sizes?: string[];
}

export interface CartItem {
  _id?: string;
  productId: CartProduct;
  qty: number;
  /** Size khach da chon; rong neu san pham khong co size. */
  size?: string;
}

export interface CartResponse {
  status: string;
  message?: string;
  data: {
    userId: string;
    items: CartItem[];
  };
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  ward: string;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipping' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Unpaid' | 'Paid' | 'Failed' | 'Refunded';

export interface Order {
  _id: string;
  userId: string | { _id: string; name?: string; email?: string };
  items: {
    productId: CartProduct;
    qty: number;
    price: number;
    /** Size khach da chon luc dat; rong neu san pham khong co size. */
    size?: string;
  }[];
  shippingAddress: ShippingAddress;
  paymentMethod: 'COD' | 'ZaloPay';
  paymentStatus: PaymentStatus;
  paidAt?: string | null;
  subtotal?: number;
  shippingFee?: number;
  discountAmount?: number;
  couponCode?: string | null;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  status: string;
  message?: string;
  data: Order;
}

export interface OrderListResponse {
  status: string;
  data: Order[];
}

export interface WishlistResponse {
  status: string;
  message?: string;
  data: { userId: string; products: Product[] } | null;
}

export interface AppNotification {
  _id: string;
  type: 'order_status' | 'new_order' | 'coupon';
  title: string;
  message: string;
  orderId?: string | null;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface NotificationListResponse {
  status: string;
  notifications: AppNotification[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ProductReview {
  _id: string;
  productId: string;
  userId: { _id: string; name: string; email?: string };
  rating: number;
  comment: string;
  images: string[];
  helpful: number;
  adminReply?: { text?: string; replyAt?: string };
  createdAt: string;
}

export interface RatingSummary {
  avgRating: number;
  totalReviews: number;
}

export interface DiscountResult {
  couponCode: string;
  discountAmount: number;
  finalAmount: number;
  originalAmount: number;
}
