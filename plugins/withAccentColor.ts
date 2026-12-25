import { AndroidConfig, withAndroidStyles, type ConfigPlugin } from 'expo/config-plugins';

/** Colors the native dialogs: alerts, date picker and time picker. */
export const withAccentColor: ConfigPlugin<string> = (config, color) =>
  withAndroidStyles(config, (modConfig) => {
    modConfig.modResults = AndroidConfig.Styles.assignStylesValue(modConfig.modResults, {
      add: true,
      parent: AndroidConfig.Styles.getAppThemeGroup(),
      name: 'colorAccent',
      value: color,
    });
    return modConfig;
  });
