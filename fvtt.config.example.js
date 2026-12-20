/**
 * Copy to fvtt.config.js (gitignored) and fill in.
 *
 * userDataPath: folder that contains Data/ (Foundry -> Configure Settings -> User Data Path).
 *   `npm run build` / `npm run watch` copy dist/ into <userDataPath>/Data/modules/delta-green-number.
 * baseURL / testWorldName / adminPassword: used by Cypress to launch the world and run Quench.
 */
const developmentOptions = {
  userDataPath: '/Users/YOUR_USERNAME/foundrydata',
  baseURL: 'http://localhost:30000',
  testWorldName: 'delta-green',
  adminPassword: '',
};

export default developmentOptions;
