# Thứ tự ưu tiên khi sử dụng icon

## 1. lucide-react-native
npx expo install lucide-react-native
https://lucide.dev/icons/

## 2. @heroicons/react
npx expo install @heroicons/react
https://heroicons.com/outline


## 3. File svg
```javascript
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer');
config.resolver.assetExts = config.resolver.assetExts.filter(ext => ext !== 'svg');
config.resolver.sourceExts = [...config.resolver.sourceExts, 'svg'];

module.exports = config;
```
```javascript
import HomeIcon from '@/assets/icons/home.svg';

<HomeIcon width={24} height={24} fill="#084ab9" />
```

## 4. react-native-svg

## 5. @expo/vector-icons

## Tools
+ https://transform.tools/svg-to-react-native