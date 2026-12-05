/**
 * Adds to app.json what depends on files that may not be there yet.
 * Push notifications on Android need google-services.json from a (free) Firebase project in this folder;
 * until that file exists the app still builds and runs, it just cannot receive push notifications.
 */
const fs = require("fs");
const path = require("path");

module.exports = ({ config }) => {
  const hasFirebase = fs.existsSync(path.join(__dirname, "google-services.json"));
  return {
    ...config,
    android: { ...config.android, ...(hasFirebase ? { googleServicesFile: "./google-services.json" } : {}) },
    plugins: [...(config.plugins ?? []).filter((p) => (Array.isArray(p) ? p[0] : p) !== "expo-notifications"), ["expo-notifications", { icon: "./assets/notification-icon.png", color: "#2F4BFF", defaultChannel: "default" }]],
  };
};
