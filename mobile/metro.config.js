const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);
// Bundle the handbook PDF and shared offline academy videos as assets.
if (!config.resolver.assetExts.includes("pdf")) config.resolver.assetExts.push("pdf");
config.watchFolders = Array.from(new Set([
  ...(config.watchFolders || []),
  path.resolve(__dirname, "../shared"),
  path.resolve(__dirname, "../pwa/videos"),
]));
module.exports = config;
