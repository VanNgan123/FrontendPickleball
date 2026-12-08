import axiosPickleball from "../api/axiosPickleball";
import type { CartResponse } from "../types";

// `size` là tùy chọn: sản phẩm không có size thì bỏ qua, backend sẽ lưu rỗng.
// Sản phẩm có size mà không gửi size sẽ bị backend từ chối kèm thông báo rõ ràng.
const cartService = {
  // Lấy giỏ hàng của user đang đăng nhập
  getCart: async (): Promise<CartResponse> => {
    const response = await axiosPickleball.get("/api/cart/me");
    return response as unknown as CartResponse;
  },

  // Thêm sản phẩm vào giỏ
  addToCart: async (
    productId: string,
    qty: number,
    size?: string
  ): Promise<CartResponse> => {
    const response = await axiosPickleball.post("/api/cart", {
      productId,
      qty,
      ...(size ? { size } : {}),
    });
    return response as unknown as CartResponse;
  },

  // Cập nhật số lượng của đúng một dòng (sản phẩm + size)
  updateCartItem: async (
    productId: string,
    qty: number,
    size?: string
  ): Promise<CartResponse> => {
    const response = await axiosPickleball.put("/api/cart", {
      productId,
      qty,
      ...(size ? { size } : {}),
    });
    return response as unknown as CartResponse;
  },

  // Xóa đúng một dòng. Không truyền size = xóa mọi size của sản phẩm đó.
  removeFromCart: async (
    productId: string,
    size?: string
  ): Promise<CartResponse> => {
    const query = size ? `?size=${encodeURIComponent(size)}` : "";
    const response = await axiosPickleball.delete(`/api/cart/${productId}${query}`);
    return response as unknown as CartResponse;
  },

  // Xóa toàn bộ giỏ
  clearCart: async (): Promise<CartResponse> => {
    const response = await axiosPickleball.delete("/api/cart/clear/all");
    return response as unknown as CartResponse;
  },
};

export default cartService;
