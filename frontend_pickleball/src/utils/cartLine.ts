import type { CartItem } from "../types";

/**
 * Khóa định danh một dòng giỏ hàng.
 *
 * Từ khi có size, `productId` KHÔNG còn là duy nhất: cùng một đôi giày ở size 40
 * và size 42 là hai dòng riêng. Mọi chỗ chọn/lọc/đối chiếu dòng giỏ hàng phải
 * dùng khóa này thay cho productId, nếu không chọn một dòng sẽ chọn nhầm cả hai.
 */
export const cartLineKey = (
  productId?: string | null,
  size?: string | null
): string => `${productId ?? ""}__${(size ?? "").trim()}`;

/** Khóa dòng lấy trực tiếp từ một CartItem. */
export const cartItemKey = (item: CartItem): string =>
  cartLineKey(item.productId?._id, item.size);

/** Nhãn hiển thị cho size, rỗng nếu sản phẩm không có size. */
export const sizeLabel = (size?: string | null): string =>
  size && size.trim() ? `Size ${size.trim()}` : "";
