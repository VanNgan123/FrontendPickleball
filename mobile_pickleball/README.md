# Bạch Đằng Pickleball Mobile

Ứng dụng thương mại điện tử cho iOS và Android, xây dựng bằng React Native, Expo Router và TypeScript. Ứng dụng sử dụng chung backend, dữ liệu sản phẩm, tài khoản, đơn hàng và chatbot với website Bạch Đằng Pickleball.

## Chức năng chính

- Trang chủ, danh mục, tìm kiếm, lọc và chi tiết sản phẩm.
- Đăng ký, đăng nhập, refresh token bảo mật và quản lý hồ sơ.
- Giỏ hàng, coupon, checkout COD/ZaloPay và theo dõi đơn hàng.
- Yêu thích, thông báo, đánh giá sản phẩm có ảnh.
- Chatbot tư vấn sản phẩm, giỏ hàng và đơn hàng.

## Chạy dự án

```bash
npm install
npm run check
```

- Android Emulator: chạy `chay-android.bat`.
- iPhone với Expo Go: chạy `chay-iphone.bat`, sau đó quét QR bằng đúng tài khoản Expo.
- Chạy Expo thủ công: `npm start`.

Backend mặc định chạy cổng `3001`, chatbot chạy cổng `8001`. Khi chạy qua Expo, ứng dụng tự lấy IP của Metro. Bản build độc lập có thể cấu hình:

```env
EXPO_PUBLIC_API_URL=https://api.example.com
EXPO_PUBLIC_AGENT_URL=https://agent.example.com
```

Không đưa file chứa URL riêng hoặc bí mật vào Git.

## Kiểm tra và build

```bash
npm run check
npm run build:preview:android
npm run build:production
```

- `preview`: tạo APK nội bộ để cài thử Android.
- `production`: tạo AAB Android và bản iOS production.
- Trước lần cloud build đầu tiên, tài khoản Expo phải có quyền tạo/liên kết EAS project cho ứng dụng.
