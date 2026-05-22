const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// React Native has native WebSocket — the Node.js 'ws' package is not needed
// and pulls in Node built-ins (stream) that don't exist in RN.
// @opentelemetry uses dynamic import(variable) which Hermes cannot compile.
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    moduleName === 'ws' ||
    moduleName === 'stream' ||
    moduleName.startsWith('@opentelemetry/')
  ) {
    return { type: 'empty' };
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: './global.css' });
