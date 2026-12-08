import axiosPickleball from "../api/axiosPickleball";

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  ward: string;
}

export interface CreateOrderPayload {
  items: {
    productId: string;
    qty: number;
    price?: number;
    /** Bắt buộc nếu sản phẩm có size; backend từ chối đơn thiếu size. */
    size?: string;
  }[];
  shippingAddress: ShippingAddress;
  paymentMethod: "COD" | "ZaloPay";
  total?: number;
  couponCode?: string | null;
}

export interface CreateOrderFromCartPayload {
  shippingAddress: ShippingAddress;
  paymentMethod: "COD" | "ZaloPay";
  couponCode?: string | null;
}

export interface Order {
  _id: string;
  userId: string;
  items: {
    productId: {
      _id: string;
      name: string;
      image: string[];
      price: number;
    };
    qty: number;
    price: number;
    /** Size khách đã chọn lúc đặt; rỗng nếu sản phẩm không có size. */
    size?: string;
  }[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  paymentStatus?: "Unpaid" | "Paid" | "Failed" | "Refunded";
  paidAt?: string | null;
  total: number;
  status: "Pending" | "Confirmed" | "Shipping" | "Completed" | "Cancelled";
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  status: string;
  message: string;
  data: Order;
}

export interface OrderListResponse {
  status: string;
  data: Order[];
}

const orderService = {
  // Tao don hang tu gio hang
  createOrderFromCart: async (
    payload: CreateOrderFromCartPayload
  ): Promise<OrderResponse> => {
    const response = await axiosPickleball.post(
      "/api/orders/from-cart",
      payload
    );
    return response as unknown as OrderResponse;
  },

  // Tao don hang truc tiep
  createOrder: async (
    payload: CreateOrderPayload
  ): Promise<OrderResponse> => {
    const response = await axiosPickleball.post("/api/orders", payload);
    return response as unknown as OrderResponse;
  },

  // Lay don hang cua user hien tai
  getMyOrders: async (): Promise<OrderListResponse> => {
    const response = await axiosPickleball.get("/api/orders/my-orders");
    return response as unknown as OrderListResponse;
  },

  // Lay chi tiet don hang theo ID
  getOrderById: async (id: string): Promise<OrderResponse> => {
    const response = await axiosPickleball.get(`/api/orders/${id}`);
    return response as unknown as OrderResponse;
  },
};

export default orderService;
