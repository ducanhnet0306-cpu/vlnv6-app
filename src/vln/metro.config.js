const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require("nativewind/metro");


const config = getDefaultConfig(__dirname);
//config.resolver.sourceExts.push('jsx', 'js', 'ts', 'tsx'); // Ensure JSX is supported

module.exports = withNativeWind(config, { input: "./global.css" });
//module.exports = config;
