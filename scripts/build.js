import { dirname } from 'node:path';
import { _ } from 'golgoth';
import {
  absolute,
  consoleSuccess,
  copy,
  packageRoot,
  read,
  write,
} from 'firost';
import { transform } from 'lightningcss';
import { compile } from 'tailwindcss';

/**
 * Build the site by copying HTML and compiling CSS
 */
export async function build() {
  const root = packageRoot();
  const sourceHtml = absolute(`${root}/src/index.html`);

  // HTML
  await copy(sourceHtml, `${root}/dist/index.html`);

  // Scan HTML file for class names
  const htmlContent = await read(sourceHtml);
  const rawClasses = htmlContent.matchAll(/class="([^"]*)"/g);
  const candidates = _.chain(Array.from(rawClasses))
    .map((rawClass) => {
      return _.chain(rawClass).get(1).split(/\s+/).value();
    })
    .flatten()
    .compact()
    .uniq()
    .sort()
    .value();

  // Build CSS with Tailwind
  const inputCss = await read(`${root}/src/style.css`);
  const compiler = await compile(inputCss, {
    base: root,
    // Resolve `@import 'tailwindcss'` (and its sub-files) from node_modules
    loadStylesheet: async (id) => {
      const filepath =
        id === 'tailwindcss'
          ? `${root}/node_modules/tailwindcss/index.css`
          : `${root}/node_modules/${id}`;
      return {
        path: filepath,
        base: dirname(filepath),
        content: await read(filepath),
      };
    },
  });
  const outputCss = compiler.build(candidates);

  // Minify CSS with LightningCSS
  const minified = transform({
    filename: 'style.css',
    code: Buffer.from(outputCss),
    minify: true,
  });

  await write(minified.code.toString(), `${root}/dist/style.css`);
  consoleSuccess('✓ Build complete');
}

// If called directly (not imported)
if (import.meta.url === `file://${process.argv[1]}`) {
  await build();
}
