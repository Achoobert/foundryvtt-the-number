import { defineConfig } from 'cypress';
import { resolveAdminPassword, resolveFoundryWorld } from './cypress/load-repo-env.js';
import { applyChromeLaunchArgs } from './cypress/chrome-launch-args.js';
import developmentOptions from './fvtt.config.js';

const baseURL = developmentOptions.baseURL || 'http://localhost:30000';

export default defineConfig({
  e2e: {
    baseUrl: baseURL,
    setupNodeEvents(on, config) {
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.name === 'chrome' || browser.name === 'chromium') {
          applyChromeLaunchArgs(launchOptions);
        }
        return launchOptions;
      });
      return config;
    },
  },
  env: {
    ADMIN_PASSWORD: resolveAdminPassword(developmentOptions),
    FOUNDRY_WORLD: resolveFoundryWorld(developmentOptions),
  },
  viewportWidth: 1366,
  viewportHeight: 768,
});
