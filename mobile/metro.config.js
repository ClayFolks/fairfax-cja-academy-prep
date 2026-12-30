const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);
// Bundle the handbook PDF as an asset.
if (!config.resolver.assetExts.includes("pdf")) config.resolver.assetExts.push("pdf");
module.exports = config;
