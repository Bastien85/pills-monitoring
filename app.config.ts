import type { ExpoConfig } from 'expo/config';
import type { WithAndroidWidgetsParams } from 'react-native-android-widget';

import { withAccentColor } from './plugins/withAccentColor.ts';
import { withReleaseSigning } from './plugins/withReleaseSigning.ts';
import { colors } from './src/theme.ts';

const widgetConfig: WithAndroidWidgetsParams = {
  widgets: [
    {
      name: 'Today',
      label: 'MédiGuesdon',
      description: 'Médicaments du jour',
      minWidth: '110dp',
      minHeight: '110dp',
      targetCellWidth: 2,
      targetCellHeight: 2,
      resizeMode: 'horizontal|vertical',
      updatePeriodMillis: 1800000,
    },
  ],
};

const config: ExpoConfig = {
  name: 'MédiGuesdon',
  slug: 'pills-monitoring',
  scheme: 'mediguesdon',
  version: '1.0.0',
  platforms: ['android'],
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  primaryColor: colors.primary,
  android: {
    package: 'com.bastien85.pillsmonitoring',
    // Increase with each shared version, along with `version`.
    versionCode: 1,
    allowBackup: false,
    blockedPermissions: [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
    ],
    permissions: [
      'android.permission.USE_EXACT_ALARM',
      'android.permission.SCHEDULE_EXACT_ALARM',
    ],
    adaptiveIcon: {
      backgroundColor: colors.primary,
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    'expo-localization',
    'expo-system-ui',
    '@react-native-community/datetimepicker',
    ['expo-notifications', { icon: './assets/notification-icon.png', color: colors.primary }],
    ['react-native-android-widget', widgetConfig],
  ],
};

export default withReleaseSigning(withAccentColor(config, colors.primary));
