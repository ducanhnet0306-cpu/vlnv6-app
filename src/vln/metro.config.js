const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require("nativewind/metro");


const config = getDefaultConfig(__dirname);

// Configure SVG transformer
config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer');
config.resolver.assetExts = config.resolver.assetExts.filter(ext => ext !== 'svg');
config.resolver.sourceExts = [...config.resolver.sourceExts, 'svg'];

config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer');
config.resolver.assetExts = config.resolver.assetExts.filter(ext => ext !== 'svg');
config.resolver.sourceExts = [...config.resolver.sourceExts, 'svg'];

module.exports = withNativeWind(config, { input: "./global.css" });

// Bắt Metro coi .svg là SOURCE CODE (React component), không phải asset ảnh
// import LightningFill from "./lightning-fill.svg"
//         ↓
// Metro thấy ".svg"
//         ↓
// .svg KHÔNG phải asset
//         ↓
// .svg là source code
//         ↓
// react-native-svg-transformer
//         ↓
// React Component (Svg)