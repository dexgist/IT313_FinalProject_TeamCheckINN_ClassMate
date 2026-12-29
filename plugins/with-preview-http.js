const { withAndroidManifest } = require('expo/config-plugins');

module.exports = (config) => {
  if (process.env.CLASSMATE_ALLOW_LAN_HTTP !== '1') return config;
  return withAndroidManifest(config, (result) => {
    const application = result.modResults.manifest.application?.[0];
    if (application) application.$['android:usesCleartextTraffic'] = 'true';
    return result;
  });
};
