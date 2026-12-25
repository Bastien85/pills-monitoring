import { withAppBuildGradle, type ConfigPlugin } from 'expo/config-plugins';

const RELEASE_CONFIG = `    signingConfigs {
        release {
            def password = findProperty('MEDIGUESDON_PASSWORD')
            if (password) {
                storeFile file(findProperty('MEDIGUESDON_STORE_FILE') ?: "\${System.getProperty('user.home')}/.android/mediguesdon.jks")
                storePassword password
                keyAlias 'mediguesdon'
                keyPassword password
            }
        }`;

const DEBUG_SIGNING = 'signingConfig signingConfigs.debug';
const RELEASE_SIGNING = `if (!findProperty('MEDIGUESDON_PASSWORD')) logger.warn('MEDIGUESDON_PASSWORD is not set: the release APK is signed with the debug key.')
            signingConfig findProperty('MEDIGUESDON_PASSWORD') ? signingConfigs.release : signingConfigs.debug`;

function replaceOnce(contents: string, pattern: RegExp, replacement: string) {
  if (!pattern.test(contents)) throw new Error(`Release signing: ${pattern} not found`);
  return contents.replace(pattern, () => replacement);
}

/** Signs the release APK with the keystore and password kept outside the repository. */
export const withReleaseSigning: ConfigPlugin = (config) =>
  withAppBuildGradle(config, (modConfig) => {
    const { modResults } = modConfig;
    const releaseStart = modResults.contents.lastIndexOf(DEBUG_SIGNING);
    if (releaseStart < 0) throw new Error('Release signing: release build type not found');

    const contents =
      modResults.contents.slice(0, releaseStart) +
      RELEASE_SIGNING +
      modResults.contents.slice(releaseStart + DEBUG_SIGNING.length);
    modResults.contents = replaceOnce(contents, / {4}signingConfigs \{/, RELEASE_CONFIG);
    return modConfig;
  });
