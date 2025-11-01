
import { defineConfig } from 'vite';
import vituum from 'vituum'
import twig from '@vituum/vite-plugin-twig'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url';
import prettier from 'prettier';
import fs from 'fs/promises';
const __dirname = dirname(fileURLToPath(import.meta.url))


async function formatHtml(dir) {
  const files = await fs.readdir(dir, { withFileTypes: true });
  for (const file of files) {
    const filePath = resolve(dir, file.name);
    if (file.isDirectory()) {
      await formatHtml(filePath);
    } else if (file.name.endsWith('.html')) {
      const content = await fs.readFile(filePath, 'utf-8');

      // добавляем await на случай, если Prettier возвращает Promise
      const formatted = await prettier.format(content, {
        parser: 'html',
        tabWidth: 2,
        useTabs: false,
        printWidth: 120,
        htmlWhitespaceSensitivity: 'ignore',
        endOfLine: 'lf'
      });

      await fs.writeFile(filePath, formatted, 'utf-8');
    }
  }
}

export default defineConfig({

    plugins: [
        vituum({
            root: resolve(__dirname, "html"),
            pages: {
                dir: resolve(__dirname, "html/pages")
            }
        }),
        twig({
            root: resolve(__dirname, "html"),
        }),
        {
            name: 'format-html',
            enforce: 'post',
            apply: 'build',
            closeBundle: async () => {
                await formatHtml(resolve(__dirname, 'dist'));
                console.log('✅ HTML отформатирован');
            },
        },

    ],
    build: {
        minify: false, // HTML, CSS, JS остаются читаемыми
        rollupOptions: {
            input: [
                './html/pages/**/*.{json,latte,twig,liquid,njk,hbs,pug,html}',
                '!./html/pages/**/*.{latte,twig,liquid,njk,hbs,pug,html}.json'
            ]
        }
    }


})
