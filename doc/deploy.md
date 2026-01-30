# Development Workflow:

## 1. Local development
npm start

## 2. Build development client for testing
npm run build:dev:ios
npm run build:dev:android

## 3. Test on device with dev client
## Install the built .ipa or .apk
## Then run: npx expo start --dev-client

## 4. Push OTA update to dev channel
npm run update:dev


# Staging Workflow:

## 1. Build staging version for QA
npm run build:staging

## 2. QA team tests the build

## 3. Bug fixes - push OTA updates
npm run update:staging

## 4. Major changes - rebuild
npm run build:staging

# Production Workflow:

## 1. Build production version
npm run build:prod

## 2. Test build thoroughly

## 3. Submit to stores
npm run submit:prod

## 4. After store approval, monitor

## 5. Hot fixes via OTA
npm run update:prod

## 6. For multi-version support
npm run build:prod:v1  # For legacy users
npm run build:prod:v2  # For latest version

npm run update:prod:v1  # Update only V1 users
npm run update:prod:v2  # Update only V2 users