import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.join(__dirname, 'dist');
const clientDir = path.join(distDir, 'client');

const shellPath = path.join(clientDir, '_shell.html');
const indexPath = path.join(clientDir, 'index.html');
const redirectsPath = path.join(clientDir, '_redirects');

try {
  // 1. Copy _shell.html to index.html inside client folder
  if (fs.existsSync(shellPath)) {
    fs.copyFileSync(shellPath, indexPath);
    console.log('Successfully copied _shell.html to index.html in client folder');
  } else {
    console.warn('Warning: _shell.html not found, index.html not created.');
  }

  // 2. Create _redirects file for Netlify SPA routing
  fs.writeFileSync(redirectsPath, '/*    /index.html   200\n');
  console.log('Successfully created _redirects for Netlify in client folder');

  // 3. Promote client assets up to dist/ root for Vercel/Netlify default directories
  if (fs.existsSync(clientDir)) {
    const items = fs.readdirSync(clientDir);
    for (const item of items) {
      const srcPath = path.join(clientDir, item);
      const destPath = path.join(distDir, item);
      
      // Skip copying client folder into itself
      if (item === 'client') continue;

      const stat = fs.statSync(srcPath);
      if (stat.isDirectory()) {
        fs.cpSync(srcPath, destPath, { recursive: true });
        console.log(`Promoted directory: ${item}`);
      } else {
        fs.copyFileSync(srcPath, destPath);
        console.log(`Promoted file: ${item}`);
      }
    }
    console.log('Successfully promoted client assets to dist/ root');
  }
} catch (err) {
  console.error('Failed in postbuild execution:', err);
}
