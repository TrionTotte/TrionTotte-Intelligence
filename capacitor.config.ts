import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.triontotte.intelligence',
  appName: 'TrionTotte',
  webDir: 'public',
  server: {
    url: 'https://app.triontotte.com',
    cleartext: false
  }
};

export default config;