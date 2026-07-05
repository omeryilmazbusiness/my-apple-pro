/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = () => ({
  type: 'keyboard',
  name: 'AppleProKeyboard',
  displayName: 'Apple Pro Keyboard',
  deploymentTarget: '16.4',
  entitlements: {
    'com.apple.security.application-groups': ['group.com.myapplepro.shared'],
  },
});
