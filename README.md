# Vieclamnet (vlnv6-app)

## 1. Cấu Trúc Thư Mục Và Ý Nghĩa

```
c:\LamViec\Project\vlnv6-app/
├── README.md                          # File này
├── doc/                               # Tài liệu: hướng dẫn deploy, icon, submit
│   ├── deploy.md
│   ├── icon.md
│   └── submit.md
│
└── src/vln/                           # THỰC THỂ CHÍNH - TẤT CẢ CODE NẰM TRONG ĐÂY
    ├── app/                           # EXPO ROUTER - TẤT CẢ CÁC MÀNSN HÌ
    │   ├── _layout.tsx                # Root layout: providers, fonts, SplashScreen, AuthGuard, header
    │   ├── +html.tsx                  # Web wrapper (Expo Web)
    │   ├── +not-found.tsx             # 404 page
    │   ├── modal1.tsx                 # Modal sample
    │   │
    │   ├── (auth)/                    # Auth group - routes khi chưa login
    │   │   ├── _layout.tsx            # Stack layout cho auth screens
    │   │   ├── login.tsx              # Trang login
    │   │   └── signup.tsx             # Trang đăng ký
    │   │
    │   ├── (jobseeker)/               # JobSeeker tab group
    │   │   ├── _layout.tsx            # Bottom tab layout cho jobseeker (Home, CV, Favorites, Chat, Profile)
    │   │   ├── index.tsx              # Tab home - danh sách công việc
    │   │   ├── cv.tsx                 # Tab CV - quản lý hồ sơ
    │   │   ├── favorite.tsx           # Tab Favorites - công việc yêu thích
    │   │   ├── jobseeker-chat.tsx     # Chat giữa jobseeker và employer
    │   │   └── jobseeker-profile.tsx  # Tab Profile - hồ sơ cá nhân jobseeker
    │   │
    │   ├── (employer)/                # Employer tab group
    │   │   ├── _layout.tsx            # Bottom tab layout cho employer (Home, Post, Chat, Profile)
    │   │   ├── employer-index.tsx     # Tab home - danh sách tin đã đăng + ứng viên
    │   │   ├── post-ad.tsx            # Tab Post - tạo/sửa tin tuyển dụng
    │   │   ├── post-list.tsx          # Danh sách chi tiết tin đã đăng
    │   │   ├── employer-chat.tsx      # Chat giữa employer và jobseeker
    │   │   └── employer-profile.tsx   # Tab Profile - hồ sơ công ty
    │   │
    │   ├── (modals)/                  # Modal stack (cố định hoặc dynamic)
    │   │   ├── _layout.tsx            # Modal stack layout
    │   │   ├── login.tsx              # Modal login
    │   │   └── modal.tsx              # Modal generic
    │   │
    │   ├── chat/                      # Chat screens (shared)
    │   │   ├── _layout.tsx            # Stack layout cho chat
    │   │   ├── index.tsx              # Danh sách conversation
    │   │   └── [id].tsx               # Chi tiết 1 conversation (dynamic route)
    │   │
    │   ├── dashboard/                 # Payment & Subscription
    │   │   ├── index.tsx              # Dashboard tổng quan
    │   │   ├── deposit.tsx            # Nạp tiền
    │   │   ├── payment.tsx            # Quản lý thanh toán
    │   │   └── checkout.tsx           # Checkout
    │   │
    │   ├── jobs/                      # Job listing detail
    │   │   ├── _layout.tsx            # Stack layout
    │   │   └── [jobtype]/
    │   │       ├── index.tsx          # Danh sách theo loại công việc
    │   │       └── [detail].tsx       # Chi tiết 1 công việc (dynamic route)
    │   │
    │   └── profile/                   # Profile
    │       └── index.tsx              # Chỉnh sửa hồ sơ
    │
    ├── assets/                        # FONTS, IMAGES, LOCALES
    │   ├── fonts/                     # Các font custom (Inter, Roboto, ...)
    │   ├── images/                    # Hình ảnh PNG, SVG, ...
    │   └── locales/                   # Dữ liệu i18n
    │       ├── en/                    # Tiếng Anh
    │       │   └── translation.json   # Key-value translations
    │       └── vi/                    # Tiếng Việt
    │           └── translation.json
    │
    ├── components/                    # REUSABLE COMPONENTS
    │   ├── auth-guard.tsx             # Bảo vệ route - check token, redirect login/jobseeker/employer
    │   ├── demo/
    │   │   └── edit-screen-info.tsx   # Demo component
    │   ├── icons/                     # Icon components (SVG as components)
    │   │   ├── icon-props.ts          # IconProps interface
    │   │   ├── home-icon.tsx
    │   │   ├── user-icon.tsx
    │   │   ├── chat-icon.tsx
    │   │   ├── cv-icon.tsx
    │   │   ├── heart-icon.tsx
    │   │   └── post-ad-icon.tsx
    │   ├── layout/                    # Layout components
    │   │   ├── header.tsx             # Header chung (title, back button)
    │   │   └── back-button.tsx        # Nút quay lại
    │   ├── listing/                   # Listing components
    │   │   ├── job-list.tsx           # Danh sách công việc
    │   │   └── job-detail.tsx         # Chi tiết công việc
    │   └── ui/                        # Base UI components
    │       ├── button.tsx             # Button component
    │       ├── screen.tsx             # Safe screen wrapper
    │       ├── themed.tsx             # Theme-aware component
    │       ├── icon.tsx               # Generic icon wrapper
    │       ├── external-link.tsx      # External link component
    │       └── spacing.ts             # Spacing constants
    │
    ├── constants/                     # CÁC HẰNG SỐ
    │   └── colors.ts                  # Bảng màu (primary, secondary, neutral, ...)
    │
    ├── hooks/                         # CUSTOM REACT HOOKS
    │   ├── use-app-update.ts          # Kiểm tra OTA updates (expo-updates)
    │   ├── use-interval.ts            # Interval hook
    │   ├── use-safe-area.ts           # Safe area inset hook
    │   ├── use-safe-back.ts           # Safe back navigation hook
    │   ├── use-client-only-value.ts   # SSR: client-only value hook
    │   ├── use-client-only-value.web.ts # Web variant
    │   └── services/
    │       └── use-job-service.ts     # Custom hook để query job service
    │
    ├── i18n/                          # INTERNATIONALIZATION
    │   └── index.ts                   # i18next initialization và config
    │
    ├── lib/                           # UTILITIES & CONFIG
    │   ├── config/                    # Runtime config
    │   │   ├── index.ts               # Load config từ .env + app.json extra
    │   │   └── check-version.ts       # Version check logic
    │   └── utils/                     # Helper utilities
    │       ├── cn.ts                  # Class name utility (NativeWind)
    │       ├── create-query-client.ts # TanStack React Query client setup
    │       ├── device-info.ts         # Device information
    │       ├── notification.ts        # Notification helpers
    │       ├── open-link.ts           # Open URL/deep link
    │       ├── platform.ts            # Platform detection (iOS, Android, Web)
    │       └── query-string.ts        # Query string helpers
    │
    ├── services/                      # API SERVICES LAYER
    │   ├── fetch-base.ts              # Base HTTP client (Axios, error handling)
    │   ├── job-service.ts             # API calls: job listing, detail, apply
    │   ├── user-service.ts            # API calls: login, signup, profile
    │   └── storage-service.ts         # Local storage (SecureStore for token)
    │
    ├── store/                         # ZUSTAND STATE STORES
    │   ├── use-auth-store.ts          # Auth state (token, user, role)
    │   └── use-job-store.ts           # Job state (filters, cache local)
    │
    ├── styles/                        # GLOBAL STYLES
    │   └── global.css                 # Tailwind + global CSS
    │
    ├── types/                         # TYPESCRIPT TYPES & DTO
    │    └── job-dto.ts                 # Data transfer objects (Job, User, Application, ...)
    │    
    ├── app.json                       # Cấu hình Expo (permissions, plugins, runtimeVersion)
    ├── eas.json                       # Cấu hình EAS build profiles (dev, preview, staging, prod)
    ├── package.json                   # Dependencies, scripts
    ├── tsconfig.json                  # TypeScript config
    ├── tailwind.config.js             # Tailwind CSS config
    ├── postcss.config.js              # PostCSS config
    ├── metro.config.js                # Metro bundler config
    ├── babel.config.js                # Babel config
    ├── nativewind-env.d.ts            # NativeWind type definitions
    ├── expo-env.d.ts                  # Expo env type definitions
    ├── i18next.d.ts                   # i18next type definitions
    ├── global.d.ts                    # Global TypeScript definitions
    ├── global.css                     # Global styles
    └── .env.*                         # Biến môi trường (development, preview, staging, production)
    
```

### Giải Thích Thêm Ý Nghĩa Folder:

| Folder | Mục Đích | Quy Tắc |
|--------|----------|---------|
| `app/` | Tất cả màn hình & routing | File = URL route (Expo Router file-based) |
| `(auth)`, `(jobseeker)`, `(employer)` | Route groups | `()` không ảnh hưởng URL, chỉ group logic |
| `[jobtype]`, `[detail].tsx`, `[id].tsx` | Route dynamic | `[]` ảnh hưởng URL, thay thế bởi giá trị param|

---

## 2. Hướng Dẫn Cài Đặt Và Chạy Dự Án

### Yêu Cầu Tiên Quyết
- **Node.js:** v18+ (khuyến nghi v20)
- **npm:** v10+ (có `package-lock.json`)
- **Expo CLI:** `npm install -g expo-cli`
- **Git:** để clone repo

### Bước 1: Clone Repo và Vào Thư Mục

```bash
git clone <repo-url>
cd .\src\vln
```

### Bước 2: Cài Đặt Dependencies

```bash
npm install
```

Hoặc nếu gặp vấn đề:
```bash
rm -r node_modules package-lock.json
npm install
```

### Bước 3: Tạo File Môi Trường

```bash
# Copy từ template
cp .env.development .env
```

Sau đó chỉnh sửa `.env` với các giá trị cần thiết:

```env
# API
EXPO_PUBLIC_API_URL=http://localhost:3000/api
WS_URL=ws://localhost:3000

# External Services
AGORA_APP_ID=your_agora_id
STREAM_CHAT_KEY=your_stream_key
GOOGLE_MAPS_API_KEY=your_maps_key

...
```

### Bước 4: Chạy Ứng Dụng

#### Dev Server (Expo Go)
```bash
npm run start
# Hoặc
expo start
# Hoặc để clean cache
npx expo start --clear
```

Sau đó:
- **Android:** Quét mã QR hoặc nhấn `a` → Expo Go app
- **iOS:** Quét mã QR hoặc nhấn `i`
- **Web:** Nhấn `w` hoặc vào `http://localhost:19000`

#### Trực tiếp trên Thiết Bị/Emulator
```bash
npm run android    # Android emulator/device
npm run ios        # iOS simulator (macOS only)
npm run web        # Web browser
```

## 3. Quy Trình Phát Triển (Development Workflow)

### Vòng Đời Chạy App (App Lifecycle)

1. **Expo Entry Point** (khai báo trong `package.json` → `"expo-router/entry"`)
   - Điểm khởi đầu của ứng dụng

2. **Root Layout (`app/_layout.tsx`)**
   - Hệ thống đọc và chạy file `app/_layout.tsx`
   - Hiển thị **SplashScreen** (màn hình chờ)
   - Bắt đầu load fonts (FontAwesome, Inter, ...)
     - Nếu load fonts **lỗi** → Hiển thị lỗi
     - Nếu load fonts **thành công** → Tiếp tục
   - Sau khi load fonts xong → **Ẩn SplashScreen**
   - Setup các providers:
     - `SafeAreaProvider` (xử lý safe area cho notch, status bar)
     - `GestureHandlerRootView` (xử lý gesture: swipe, long-press)
     - `QueryClientProvider` (TanStack React Query - quản lý API cache)
     - `DevTools` (React Query DevTools - chỉ hiển thị ở dev mode)
   - Render `<Slot />` (children routes)

3. **AuthGuard (`components/auth-guard.tsx`)**
   - Đọc token từ `store/use-auth-store.ts`
     - Token được lưu trong SecureStore qua `services/storage-service.ts`
   - **Kiểm tra token:**
     - **Không có token** → Redirect đến `(auth)/login` (màn hình đăng nhập)
     - **Có token** → Tiếp tục kiểm tra role

4. **Kiểm tra Role (từ token decoded)**
   - `role === "EMPLOYER"` → Navigate đến `(employer)/_layout.tsx`
     - Hiển thị Bottom Tab: **Home | Post | Chat | Profile**
   - `role === "JOBSEEKER"` → Navigate đến `(jobseeker)/_layout.tsx`
     - Hiển thị Bottom Tab: **Home | CV | Favorites | Chat | Profile**

5. **Active Screen (Màn hình hoạt động)**
   - Component gọi API qua:
     - `services/job-service.ts`, `services/user-service.ts`
     - Sử dụng TanStack React Query (`useQuery`, `useMutation`)
     - Request qua `lib/utils/create-query-client.ts` (Axios)
   - Lưu trữ state:
     - **Client state** (auth, user, role) → `store/use-auth-store.ts` (Zustand)
     - **Server state** (API cache) → React Query cache
   - Render UI:
     - Styling qua NativeWind/Tailwind (`global.css` + `className`)
     - i18n labels từ `assets/locales/[lang]/translation.json`
     - Colors từ `constants/colors.ts`

6. **Background Updates (chạy liên tục)**
   - `hooks/use-app-update.ts` kiểm tra:
     - OTA updates (expo-updates)
     - Background tasks (expo-task-manager)
     - Notifications (expo-notifications)

### Tóm tắt flow:

1. **Khởi động** → Expo entry point → Load `app/_layout.tsx`

2. **Setup** → Hiển thị SplashScreen → Load fonts → Setup providers → Ẩn SplashScreen

3. **Xác thực** → AuthGuard kiểm tra token
   - Không có token → Đăng nhập
   - Có token → Kiểm tra role (EMPLOYER/JOBSEEKER)

4. **Điều hướng** → Navigate đến tab tương ứng theo role

5. **Hoạt động** → Màn hình gọi API, quản lý state (Zustand + React Query), 
render UI

6. **Background** → Kiểm tra updates, notifications liên tục

## 4. Quy Tắc Coding

### 4.1 Quy Tắc Đặt Tên (Naming Convention)
- **File & Thư Mục:** `kebab-case` → `card-product.tsx`, `use-job-service.ts`, `job-dto.ts`
  - Route files: `kebab-case` → `jobseeker-profile.tsx`, `post-ad.tsx`, `my-applications.tsx`
  - Components: `kebab-case` → `card-product.tsx`, `job-list.tsx`
  - Hooks: `kebab-case` → `use-app-update.ts`, `use-safe-area.ts`
  - Services: `kebab-case` → `job-service.ts`, `user-service.ts`
  - Utils: `kebab-case` → `device-info.ts`, `query-string.ts`

### 4.2 Quy Tắc CSS & Styling
- **CSS Tĩnh (Static styles):** Dùng **Tailwind CSS** (`className` attribute)
  ```typescript
  // ✅ ĐÚNG - Dùng Tailwind CSS cho styling tĩnh
  <View className="flex-1 bg-white p-4 rounded-lg">
    <Text className="text-lg font-bold text-gray-900">Tiêu đề</Text>
  </View>
  ```

- **CSS Động (Dynamic styles):** Dùng **StyleSheet** từ React Native
  ```typescript
  // ✅ ĐÚNG - Dùng StyleSheet cho styling động
  import { StyleSheet } from 'react-native';
  
  const styles = StyleSheet.create({
    container: {
      paddingHorizontal: padding,  // Dynamic value
      marginTop: isFocused ? 20 : 10,  // Phụ thuộc vào state
    },
  });
  
  return <View style={styles.container} />;
  ```

- **Không dùng inline styles:**
  ```typescript
  // ❌ SAI - Không dùng inline style
  <View style={{ padding: 16, backgroundColor: 'white' }}>
    <Text>Nội dung</Text>
  </View>
  
  // ✅ ĐÚNG - Dùng className hoặc StyleSheet
  <View className="p-4 bg-white">
    <Text>Nội dung</Text>
  </View>
  ```

- **Kết hợp Tailwind + StyleSheet:**
  ```typescript
  import { StyleSheet } from 'react-native';
  
  export default function MyComponent({ isActive }: { isActive: boolean }) {
    const styles = StyleSheet.create({
      dynamicContainer: {
        opacity: isActive ? 1 : 0.5,  // Dynamic
        paddingBottom: isActive ? 16 : 0,  // Dynamic
      },
    });
    
    return (
      <View className="flex-1 bg-gray-100" style={styles.dynamicContainer}>
        <Text className="text-base font-semibold text-gray-900">Nội dung</Text>
      </View>
    );
  }
  ```

### 4.3 Import Alias
- Alias `@` trỏ vào root `src/vln`
- Ví dụ:
  ```typescript
  // ✅ ĐÚNG
  import { useCVList } from '@/hooks/services/use-cv-service';
  import { CVCard } from '@/components/listing/cv-card';
  import { JobDTO } from '@/types/job-dto';
  
  // ❌ SAI
  import { useCVList } from '../../../hooks/services/use-cv-service';
  import { CVCard } from '../../../components/listing/cv-card';
  ```
- Xem cấu hình: [tsconfig.json](tsconfig.json), [babel.config.js](babel.config.js)


## 5. Quy Trình Xử Lý Task Mới (9 Bước)

#### **Bước 1: Hiểu Requirement**
- Đọc issue/task description
- Xem Figma/design mock (nếu có)
- Xác định user role có thể access: JobSeeker, Employer, hoặc cả 2

#### **Bước 2: Xác Định Màn Hình Liên Quan**
- Task liên quan đến màn hình nào trong `app/`?
- Có cần tạo route mới không?
- Ví dụ: Task "Hiển thị danh sách CV" → `app/(jobseeker)/cv.tsx`

#### **Bước 3: Cập Nhật Data Types** (`types/job-dto.ts`)
```typescript
// Nếu task liên quan đến object mới, thêm DTO
export interface CVDetail {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}
```

#### **Bước 4: Viết API Service** (`services/`)
```typescript
// services/job-service.ts - Thêm các hàm gọi API
export async function getCVList(): Promise<CVDetail[]> {
  const response = await fetchBase.get<CVDetail[]>('/cv/list');
  return response.data;
}
```

#### **Bước 5: Tạo Hook/Service bọc API bằng React Query** (`hooks/services/`)
```typescript
// hooks/services/use-cv-service.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCVList, updateCV } from '@/services/job-service';

// Hook để lấy danh sách CV
export function useCVList() {
  return useQuery({
    queryKey: ['cvList'],
    queryFn: getCVList,
  });
}

```

#### **Bước 6: Chỉnh Sửa/Thêm State trong Store** (`store/`)
```typescript
// store/use-cv-store.ts - Thêm state toàn cục nếu cần
import { create } from 'zustand';

interface CVStore {
  selectedCVId: string | null;
  filterStatus: 'all' | 'draft' | 'published';
  setSelectedCVId: (id: string | null) => void;
  setFilterStatus: (status: 'all' | 'draft' | 'published') => void;
}

export const useCVStore = create<CVStore>((set) => ({
  selectedCVId: null,
  filterStatus: 'all',
  setSelectedCVId: (id) => set({ selectedCVId: id }),
  setFilterStatus: (status) => set({ filterStatus: status }),
}));
```

#### **Bước 7: Sử Dụng Store và Hook trong Component để Hoàn Thiện UI**
```typescript
// app/(jobseeker)/cv.tsx
import { useCVList, useUpdateCV } from '@/hooks/services/use-cv-service';
import { useCVStore } from '@/store/use-cv-store';
import { CVCard } from '@/components/listing/cv-card';

export default function CVScreen() {
  // Lấy data từ React Query hook
  const { data: cvList, isLoading, error } = useCVList();
  
  // Lấy mutation hook
  const updateMutation = useUpdateCV();
  
  // Lấy state từ Zustand store
  const { selectedCVId, setSelectedCVId } = useCVStore();
  
  const handleUpdate = (id: string, data: Partial<CVDetail>) => {
    updateMutation.mutate({ id, data });
  };
  
  return (
    <View className="flex-1 bg-white p-4">
      {isLoading && <Text>Đang tải...</Text>}
      {error && <Text className="text-red-500">Lỗi: {error.message}</Text>}
      {cvList?.map(cv => (
        <CVCard 
          key={cv.id} 
          cv={cv} 
          isSelected={selectedCVId === cv.id}
          onSelect={() => setSelectedCVId(cv.id)}
          onUpdate={handleUpdate}
        />
      ))}
    </View>
  );
}
```


#### **Bước 8: Thêm UI Component vào Route** (`app/`)
- Tạo hoặc cập nhật file trong `app/` theo quy tắc Expo Router
- Nếu cần route động: `app/(jobseeker)/cv/[id].tsx`
```typescript
// app/(jobseeker)/cv/[id].tsx
import { useLocalSearchParams } from 'expo-router';
import { useCVDetail } from '@/hooks/services/use-cv-service';

export default function CVDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: cv, isLoading } = useCVDetail(id);
  
  return (
    <View className="flex-1">
      {isLoading ? <Text>Đang tải...</Text> : <CVDetailView cv={cv} />}
    </View>
  );
}
```
- Cập nhật `_layout.tsx` nếu cần thêm Stack/Tab mới
- Cập nhật `components/auth-guard.tsx` nếu route cần bảo vệ
---

Ví dụ tạo screen mới cho jobseeker tại app/(jobseeker)/my-feature.tsx:

```typescript
import React from 'react';
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/screen';
import { Text, View } from '@/components/ui/themed';

export default function MyFeatureScreen() {
  const { t } = useTranslation('common');

  return (
    <>
      <Stack.Screen options={{ title: t('myFeature') }} />
      <Screen preset="auto" headerShown>
        <View>
          <Text>{t('myFeature')}</Text>
        </View>
      </Screen>
    </>
  );
}
```

Nếu là tab mới, thêm vào layout tab tương ứng:
```typescript
<Tabs.Screen name="my-feature" options={{ title: t('myFeature') }} />
```

Nếu là stack mới, tạo folder app/my-feature/_layout.tsx:
```typescript
import React from 'react';
import { Stack } from 'expo-router';

export default function MyFeatureLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```



