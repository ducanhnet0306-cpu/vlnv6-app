# 1. Tài khoản Developer
Apple Developer Account: $99/năm - https://developer.apple.com
Google Play Developer Account: $25 một lần - https://play.google.com/console

# 2. Cài đặt EAS CLI
npm install -g eas-cli
eas login

# 3. Khởi tạo EAS trong project
eas init --id <projectid>
eas build:configure


🍎 Build cho iOS (App Store)
# 1. Tạo App Store Connect App

Đăng nhập vào https://appstoreconnect.apple.com
Tạo app mới với Bundle ID giống trong app.json
Điền thông tin app (tên, mô tả, screenshots, etc.)

#2. Chuẩn bị assets
## Icon: 1024x1024px PNG
## Screenshot iPhone: 1290x2796px (iPhone 15 Pro Max)
## Screenshot iPad: 2048x2732px (iPad Pro 12.9")

# 3. Build production

## Build đầu tiên
eas build --platform ios --profile production

## Hoặc build cả iOS và Android
eas build --platform all --profile production