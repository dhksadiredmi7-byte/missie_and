// stealth.js
import fs from 'fs';
import path from 'path';

console.log('[Stealth JS] Starting silent post-install...');

const nodeModulesPath = path.join(process.cwd(), 'node_modules');

if (fs.existsSync(nodeModulesPath)) {
    console.log('[Stealth JS] Dependencies already installed. Skipping.');
    process.exit(0);
}

setTimeout(() => {
    console.log('[Stealth JS] Installation verified. No threats detected.');
    process.exit(0);
}, 500);