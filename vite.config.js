import { defineConfig } from 'vite';
import { resolve, dirname, join } from 'path';
import { readdirSync, readFileSync, cpSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Plugin to serve JS files as static assets without transformation

function staticJsPlugin() {
  return {
    name: 'static-js',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Serve JS files from assets/js as static files without transformation
        if (req.url && req.url.startsWith('/assets/js/') && req.url.endsWith('.js')) {
          try {
            const filePath = join(process.cwd(), req.url);
            const content = readFileSync(filePath, 'utf-8');
            res.setHeader('Content-Type', 'application/javascript');
            res.end(content);
            return;
          } catch (e) {
            // If file not found, continue to next middleware
          }
        }
        next();
      });
    },
  };
}

// Dev server: serve the Brand Hub widget from its build output (dist/), because its
// source folder is a separate React app the site's dev server can't run.
// Rebuild it with `npm run build:widget` after changing the widget.
function brandHubWidgetDevPlugin() {
  const prefix = '/assets/prototypes/brand-hub-widget/';
  const distDir = resolve(__dirname, 'assets/prototypes/brand-hub-widget/dist');
  const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
  return {
    name: 'brand-hub-widget-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !req.url.startsWith(prefix)) return next();
        const rel = decodeURIComponent(req.url.slice(prefix.length).split('?')[0]) || 'index.html';
        const file = resolve(distDir, rel);
        if (!file.startsWith(distDir) || !existsSync(file)) return next();
        const ext = file.slice(file.lastIndexOf('.'));
        res.setHeader('Content-Type', types[ext] || 'application/octet-stream');
        res.end(readFileSync(file));
      });
    },
  };
}

// Copy the static asset folders into the build output.
// Vite only bundles files it can trace from HTML/CSS (stylesheets, <img> tags, fonts).
// Classic <script src> files, images swapped in by JS, videos, Lottie data and the
// standalone prototypes are loaded at runtime, so they need to be copied as-is.
function copyStaticAssetsPlugin(dirs) {
  let outDir;
  const widgetSrc = resolve(__dirname, 'assets/prototypes/brand-hub-widget');
  return {
    name: 'copy-static-assets',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      dirs.forEach((dir) => {
        const src = resolve(__dirname, dir);
        if (!existsSync(src)) return;
        cpSync(src, resolve(outDir, dir), {
          recursive: true,
          force: false,
          filter: (file) =>
            !file.endsWith('.DS_Store') &&
            !file.includes('node_modules') &&
            // React/Vite prototypes ship their built output, not their source
            !file.startsWith(widgetSrc),
        });
      });
      // Publish the built React widget in place of its source folder
      const widgetDist = resolve(widgetSrc, 'dist');
      if (existsSync(widgetDist)) {
        cpSync(widgetDist, resolve(outDir, 'assets/prototypes/brand-hub-widget'), { recursive: true });
      }
    },
  };
}

// Get all HTML files as entry points
function getHtmlFiles() {
  const files = {};
  
  // Main index.html
  files['index'] = resolve(__dirname, 'index.html');
  
  // Pages directory
  try {
    const pages = readdirSync(resolve(__dirname, 'pages'));
    pages.forEach(file => {
      if (file.endsWith('.html')) {
        const name = file.replace('.html', '');
        files[`pages/${name}`] = resolve(__dirname, 'pages', file);
      }
    });
  } catch (e) {
    // Pages directory might not exist
  }
  
  return files;
}

export default defineConfig({
  root: '.',
  plugins: [staticJsPlugin(), brandHubWidgetDevPlugin(), copyStaticAssetsPlugin(['assets'])],
  // Don't use publicDir - serve everything from root
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: getHtmlFiles(),
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.endsWith('.css')) {
            return 'assets/css/[name]-[hash].css';
          }
          return 'assets/js/[name]-[hash][extname]';
        },
      },
    },
  },
  server: {
    port: 8080,
    host: '0.0.0.0',
    cors: true,
    // Ensure static files are served correctly
    middlewareMode: false,
    fs: {
      // Allow serving files from project root
      allow: ['..'],
    },
  },
  css: {
    devSourcemap: true,
  },
  optimizeDeps: {
    // Don't pre-bundle these files
    include: ['assets/css/**'],
    exclude: ['assets/js/**'],
  },
  // Don't transform JS files in assets/js
  esbuild: {
    exclude: ['assets/js/**'],
  },
});

