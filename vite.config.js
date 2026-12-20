import { defineConfig } from 'vite';
import fs from 'fs-extra';
import path from 'path';

const MODULE_ID = 'delta-green-number';

async function loadUserDataPath() {
  if (!(await fs.pathExists('fvtt.config.js'))) return null;
  const { default: options } = await import(path.resolve('fvtt.config.js'));
  const p = options?.userDataPath;
  if (!p || p.includes('YOUR_USERNAME')) return null;
  return p;
}

export default defineConfig({
  build: {
    lib: {
      entry: 'src/main.ts',
      fileName: MODULE_ID,
      formats: ['es'],
    },
    minify: false,
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      '~': path.resolve(__dirname, 'src'),
    },
  },
  plugins: [
    {
      name: 'copy-static-files',
      closeBundle: async () => {
        await fs.copy('src/module.json', 'dist/module.json');
        await fs.copy('src/lang', 'dist/lang');

        const userDataPath = await loadUserDataPath();
        if (!userDataPath) {
          console.log('No usable fvtt.config.js: build left in dist/ only.');
          return;
        }
        const dest = path.join(userDataPath, 'Data', 'modules', MODULE_ID);
        await fs.copy('dist', dest);
        console.log(`Copied dist/ to ${dest}`);
      },
    },
  ],
});
