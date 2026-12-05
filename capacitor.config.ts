
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {

  appId: 'com.situ.universidad',

  appName: 'SITU',

  webDir: 'www',

  plugins: {

    CapacitorHttp: {
      enabled: true
    },

    CapacitorCookies: {
      enabled: true
    }

  }

};

export default config;
