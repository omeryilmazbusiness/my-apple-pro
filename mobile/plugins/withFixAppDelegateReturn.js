const { withAppDelegate } = require('@expo/config-plugins');

function withFixAppDelegateReturn(config) {
  return withAppDelegate(config, (config) => {
    if (config.modResults.language === 'swift') {
      config.modResults.contents = config.modResults.contents.replace(
        /override func sourceURL\(for bridge: RCTBridge\) -> URL\? \{[^}]+\}/s,
        `override func sourceURL(for bridge: RCTBridge) -> URL? {
    return bridge.bundleURL ?? bundleURL()
  }`
      );
    }
    return config;
  });
}

module.exports = withFixAppDelegateReturn;
