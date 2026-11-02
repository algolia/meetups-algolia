import { consoleInfo, consoleSuccess, run, watch } from 'firost';
import { build } from './build.js';

/**
 * Serve the site with live reload
 */
async function serve() {
  // Initial build
  await build();

  // Watch for changes in src/ directory
  consoleInfo('Starting file watcher...');
  await watch('./src/**/*', async (filepath) => {
    consoleInfo(`File changed: ${filepath}`);
    // await build();
  });

  // // Start live-server
  // consoleSuccess('Starting server at http://localhost:8080');
  // consoleInfo('Watching for changes...');
  // await run('yarn run live-server ./dist --port=8080');
}

await serve();
