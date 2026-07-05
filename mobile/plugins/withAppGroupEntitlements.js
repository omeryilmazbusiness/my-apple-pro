const { withEntitlementsPlist } = require('@expo/config-plugins');

const APP_GROUP = 'group.com.myapplepro.shared';

/** Ensure main app can read keyboard extension logs from shared App Group container */
function withAppGroupEntitlements(config) {
  return withEntitlementsPlist(config, (config) => {
    config.modResults['com.apple.security.application-groups'] = [APP_GROUP];
    return config;
  });
}

module.exports = withAppGroupEntitlements;
