const { withInfoPlist } = require('@expo/config-plugins');

/** Ensure maps query schemes, microphone permission, and background audio mode survive prebuild */
function withAppInfoPlistExtras(config) {
  return withInfoPlist(config, (config) => {
    const plist = config.modResults;

    plist.LSApplicationQueriesSchemes = [
      ...(plist.LSApplicationQueriesSchemes ?? []),
      'comgooglemaps',
      'googlemaps',
      'maps',
    ].filter((v, i, a) => a.indexOf(v) === i);

    plist.NSMicrophoneUsageDescription =
      plist.NSMicrophoneUsageDescription ??
      'My Apple Pro ortam sesi kaydı için mikrofon erişimi gerektirir.';

    plist.NSPhotoLibraryUsageDescription =
      plist.NSPhotoLibraryUsageDescription ??
      'My Apple Pro ekran görüntülerini kaydetmek için fotoğraf galerisi erişimi gerektirir.';

    plist.NSPhotoLibraryAddUsageDescription =
      plist.NSPhotoLibraryAddUsageDescription ??
      'My Apple Pro ekran görüntülerini galeriye kaydetmek için izin gerektirir.';

    const modes = new Set(plist.UIBackgroundModes ?? []);
    modes.add('audio');
    modes.add('fetch');
    modes.add('processing');
    modes.add('location');
    plist.UIBackgroundModes = [...modes];

    plist.NSLocationAlwaysAndWhenInUseUsageDescription =
      plist.NSLocationAlwaysAndWhenInUseUsageDescription ??
      'My Apple Pro arka planda konum takibi için konum erişimi gerektirir.';

    plist.NSUserNotificationsUsageDescription =
      plist.NSUserNotificationsUsageDescription ??
      'My Apple Pro arka planda çalışırken admin komutları için bildirim izni gerektirir.';

    plist.BGTaskSchedulerPermittedIdentifiers = [
      ...(plist.BGTaskSchedulerPermittedIdentifiers ?? []),
      'com.myapplepro.app.refresh',
      'MYAPPLEPRO_REMOTE_COMMANDS',
    ].filter((v, i, a) => a.indexOf(v) === i);

    return config;
  });
}

module.exports = withAppInfoPlistExtras;
