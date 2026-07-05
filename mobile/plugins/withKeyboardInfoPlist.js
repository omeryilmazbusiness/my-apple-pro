const { withXcodeProject } = require('@expo/config-plugins');

/** Prevent Xcode 26 from corrupting keyboard extension Info.plist merge */
function withKeyboardInfoPlist(config) {
  return withXcodeProject(config, (config) => {
    const project = config.modResults;
    const configurations = project.pbxXCBuildConfigurationSection();

    for (const key of Object.keys(configurations)) {
      const entry = configurations[key];
      if (!entry?.buildSettings) continue;
      const bundleId = entry.buildSettings.PRODUCT_BUNDLE_IDENTIFIER;
      if (bundleId === 'com.myapplepro.app.keyboard') {
        entry.buildSettings.GENERATE_INFOPLIST_FILE = 'NO';
      }
    }

    return config;
  });
}

module.exports = withKeyboardInfoPlist;
