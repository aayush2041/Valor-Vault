import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const clientDist = path.resolve(rootDir, 'client/dist');
const pkgPath = path.resolve(rootDir, 'package.json');

let version = '1.0.0';
try {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  version = pkg.version || version;
} catch (_) {}

let commit = process.env.RENDER_GIT_COMMIT || process.env.GIT_COMMIT || '';
if (!commit) {
  try {
    commit = execSync('git rev-parse --short HEAD', { cwd: rootDir, encoding: 'utf8' }).trim();
  } catch (_) {
    commit = 'development';
  }
}

const buildInfo = {
  service: 'valorvault-web',
  version,
  commit: commit ? commit.slice(0, 12) : 'unknown',
  buildTime: new Date().toISOString(),
  nodeVersion: process.version
};

if (!fs.existsSync(clientDist)) {
  fs.mkdirSync(clientDist, { recursive: true });
}

fs.writeFileSync(path.join(clientDist, 'version.json'), JSON.stringify(buildInfo, null, 2), 'utf8');
console.log('✅ Generated client/dist/version.json:', buildInfo);
