/**
 * Lọc bỏ các khóa rác trong `specs` của sản phẩm trước khi hiển thị.
 *
 * Dữ liệu sản phẩm được cào từ web nên `specs` lẫn một số khóa chỉ phục vụ
 * quá trình cào, không được cho khách thấy:
 *   - "Nguồn dữ liệu" / "Nguồn ảnh" : lộ link website đối thủ ra trang sản phẩm
 *   - "Tình trạng kho"              : giá trị cũ, mâu thuẫn với tồn kho thật từ API
 *   - "GIÁ BÁN"                     : giá cũ (có bản bằng yên Nhật), sai hoàn toàn
 *   - "Danh mục nguồn" / "Ghi chú ảnh" : ghi chú nội bộ
 *
 * Database đã được dọn một lần, nhưng giữ bộ lọc này để nếu chạy lại script cào
 * thì các khóa đó cũng không quay lại giao diện. Giá và tồn kho luôn lấy từ API.
 */

const JUNK_SPEC_KEYS = [
  "Nguồn dữ liệu",
  "Nguồn ảnh",
  "Danh mục nguồn",
  "Ghi chú ảnh",
  "Tình trạng kho",
  "GIÁ BÁN",
];

const flatten = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

const JUNK_FLAT = new Set(JUNK_SPEC_KEYS.map(flatten));

/** Khóa này có phải rác từ quá trình cào không? */
export const isJunkSpecKey = (key: string) => {
  const flat = flatten(key);
  // Chặn cả khóa lạ mà giá trị là một đường link
  return JUNK_FLAT.has(flat) || flat.startsWith("nguon ");
};

/** Trả về danh sách [khóa, giá trị] đã sạch, bỏ cả giá trị rỗng và giá trị là link. */
export const visibleSpecs = (
  specs?: Record<string, unknown> | null
): [string, string][] => {
  if (!specs) return [];
  return Object.entries(specs)
    .filter(([key, value]) => {
      if (isJunkSpecKey(key)) return false;
      const text = String(value ?? "").trim();
      if (!text) return false;
      // Không bao giờ hiện một đường link trong bảng thông số
      if (/^https?:\/\//i.test(text)) return false;
      return true;
    })
    .map(([key, value]) => [key, String(value).trim()]);
};
