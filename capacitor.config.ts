import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.su.health',
  appName: '溯 SÙ',
  webDir: 'www',
  ios: {
    contentInset: 'automatic',
    backgroundColor: '#eef5fe',
    scheme: 'SU Health',
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 1600,
      backgroundColor: '#eef5fe',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#eef5fe',
    },
  },
};

export default config;
