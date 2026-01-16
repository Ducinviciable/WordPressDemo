# Firebase Studio

This is a NextJS starter in Firebase Studio with WordPress Headless CMS integration using **WPGraphQL**.

## Cấu hình WordPress Headless với WPGraphQL

Dự án này sử dụng **WPGraphQL** (GraphQL API cho WordPress) thay vì REST API. Để kết nối với WordPress site của bạn:

### 1. Cài đặt WPGraphQL Plugin trên WordPress

1. Đăng nhập vào WordPress Admin
2. Vào **Plugins** → **Add New**
3. Tìm kiếm "WPGraphQL"
4. Cài đặt và kích hoạt plugin **WPGraphQL**

### 2. Tìm WPGraphQL Endpoint URL

WPGraphQL endpoint có định dạng: `https://your-wordpress-site.com/graphql`

**Với LocalWP:**
- LocalWP thường chạy trên: `http://yoursite.local` hoặc `http://localhost`
- GraphQL endpoint sẽ là: `http://yoursite.local/graphql` hoặc `http://localhost/graphql`
- Để xem URL chính xác, vào LocalWP → chọn site → xem thông tin site

**Với WordPress production:**
- Nếu domain là `example.com`, endpoint sẽ là: `https://example.com/graphql`

**Kiểm tra GraphQL có hoạt động:**
- Mở trình duyệt và truy cập endpoint (ví dụ: `http://yoursite.local/graphql`)
- Nếu thấy GraphQL Playground hoặc GraphiQL interface → WPGraphQL đang hoạt động ✅
- Hoặc thử query đơn giản trong GraphQL Playground:
  ```graphql
  {
    posts {
      nodes {
        title
        slug
      }
    }
  }
  ```

### 3. Tạo file `.env.local`

Tạo file `.env.local` trong thư mục gốc của dự án với nội dung:

**Với LocalWP:**
```env
NEXT_PUBLIC_WP_GRAPHQL_URL=http://yoursite.local/graphql
```

**Với WordPress production:**
```env
NEXT_PUBLIC_WP_GRAPHQL_URL=https://your-wordpress-site.com/graphql
```

Thay `yoursite.local` hoặc `your-wordpress-site.com` bằng domain WordPress của bạn.

### 4. Cập nhật Next.js Image Config

Mở file `next.config.ts` và thêm domain WordPress của bạn vào `remotePatterns`:

**Với LocalWP (localhost):**
```typescript
{
  protocol: 'http',
  hostname: 'localhost',
  port: '',
  pathname: '/**',
},
{
  protocol: 'http',
  hostname: 'yoursite.local',
  pathname: '/**',
},
```

**Với WordPress production:**
```typescript
{
  protocol: 'https',
  hostname: 'your-wordpress-site.com',
  pathname: '/**',
}
```

### 5. Chạy dự án

```bash
npm run dev
```

Dự án sẽ tự động fetch và hiển thị các bài viết từ WPGraphQL API của bạn.

## Cấu trúc

- `src/lib/wordpress.ts` - GraphQL client và functions để fetch data từ WPGraphQL
- `src/app/page.tsx` - Trang chủ hiển thị danh sách bài viết
- `src/app/posts/[slug]/page.tsx` - Trang chi tiết bài viết
- `src/components/post-card.tsx` - Component hiển thị card bài viết

## GraphQL Queries

Dự án sử dụng các GraphQL queries sau:

- `GET_POSTS_QUERY` - Lấy danh sách bài viết với pagination
- `GET_POST_BY_SLUG_QUERY` - Lấy chi tiết một bài viết theo slug

Bạn có thể xem và test các queries này trong GraphQL Playground tại endpoint của WordPress.

## Lưu ý

- WPGraphQL sử dụng cursor-based pagination, nhưng dự án này đã được cấu hình để tương thích với page-based pagination
- Đảm bảo WordPress site của bạn có ít nhất một số bài viết đã publish để test
- Nếu gặp lỗi CORS khi chạy local, có thể cần cấu hình CORS headers trong WordPress
