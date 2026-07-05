const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const POST_INSTALL_SNIPPET = `
    # Xcode 26 / Swift 6 compatibility
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |config|
        config.build_settings['SWIFT_STRICT_CONCURRENCY'] = 'minimal'
      end
    end`;

function withPodfilePostInstall(config) {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const podfilePath = path.join(config.modRequest.platformProjectRoot, 'Podfile');
      if (fs.existsSync(podfilePath)) {
        let contents = fs.readFileSync(podfilePath, 'utf8');
        if (!contents.includes('SWIFT_STRICT_CONCURRENCY')) {
          contents = contents.replace(
            /react_native_post_install\([\s\S]*?\)\n/,
            (match) => match + POST_INSTALL_SNIPPET + '\n'
          );
          fs.writeFileSync(podfilePath, contents);
        }
      }
      return config;
    },
  ]);
}

module.exports = withPodfilePostInstall;
