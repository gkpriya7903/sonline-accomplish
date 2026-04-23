/**
 * Download FFmpeg standalone binaries for bundling with the Electron app.
 *
 * Usage: node scripts/download-ffmpeg.cjs [--platform=darwin-x64|darwin-arm64|win32-x64]
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PLATFORMS = [
  {
    name: 'darwin-x64',
    url: 'https://evermeet.cx/ffmpeg/get/zip/7.1',
    file: 'ffmpeg-darwin-x64.zip',
    extract: 'zip',
  },
  {
    name: 'darwin-arm64',
    url: 'https://evermeet.cx/ffmpeg/get/zip/7.1',
    file: 'ffmpeg-darwin-arm64.zip',
    extract: 'zip',
  },
  {
    name: 'win32-x64',
    url: 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip',
    file: 'ffmpeg-release-essentials.zip',
    extract: 'zip',
  }
];

const platformFlag = process.argv.find((a) => a.startsWith('--platform='));
const platformArg = platformFlag?.split('=')[1];
const filteredPlatforms = platformArg
  ? PLATFORMS.filter((p) => p.name === platformArg)
  : PLATFORMS.filter(p => p.name === 'win32-x64' || p.name === 'darwin-x64' || p.name === 'darwin-arm64');

const RESOURCES_DIR = path.join(__dirname, '..', 'resources', 'ffmpeg');

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    console.log(`Downloading: ${url}`);
    const file = fs.createWriteStream(destPath);
    
    https.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301 || response.statusCode === 303) {
        file.close();
        fs.unlinkSync(destPath);
        return downloadFile(response.headers.location, destPath).then(resolve).catch(reject);
      }

      if (response.statusCode !== 200) {
        file.close();
        fs.unlinkSync(destPath);
        reject(new Error(`Failed to download: HTTP ${response.statusCode}`));
        return;
      }

      response.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log(' Done');
        resolve();
      });
    }).on('error', (err) => {
      file.close();
      fs.unlinkSync(destPath);
      reject(err);
    });
  });
}

function extractArchive(archivePath, destDir, type) {
  console.log(`  Extracting to ${destDir}...`);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  if (type === 'zip') {
    if (process.platform === 'win32') {
      execSync(`powershell -NoProfile -Command "Expand-Archive -Path '${archivePath}' -DestinationPath '${destDir}' -Force"`, { stdio: 'inherit' });
    } else {
      execSync(`unzip -o "${archivePath}" -d "${destDir}"`, { stdio: 'inherit' });
    }
  }
}

async function main() {
  if (!fs.existsSync(RESOURCES_DIR)) {
    fs.mkdirSync(RESOURCES_DIR, { recursive: true });
  }

  const tempDir = path.join(RESOURCES_DIR, '.temp');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  for (const platform of filteredPlatforms) {
    const archivePath = path.join(tempDir, platform.file);
    const destDir = path.join(RESOURCES_DIR, platform.name);

    if (fs.existsSync(destDir) && fs.readdirSync(destDir).length > 0) {
      console.log(`  Already exists: ${destDir}`);
      continue;
    }

    await downloadFile(platform.url, archivePath);
    extractArchive(archivePath, destDir, platform.extract);
    
    // Cleanup: find the binary and move to platform root
    const findBinary = (dir) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          const found = findBinary(fullPath);
          if (found) return found;
        } else if (entry.name === 'ffmpeg' || entry.name === 'ffmpeg.exe') {
          return fullPath;
        }
      }
      return null;
    };

    const binaryPath = findBinary(destDir);
    if (binaryPath) {
      const finalPath = path.join(destDir, path.basename(binaryPath));
      if (binaryPath !== finalPath) {
        fs.renameSync(binaryPath, finalPath);
      }
    }
    
    // Remove nested folders
    const entries = fs.readdirSync(destDir);
    for (const entry of entries) {
      const fullPath = path.join(destDir, entry.name);
      if (fs.lstatSync(fullPath).isDirectory()) {
        fs.rmSync(fullPath, { recursive: true, force: true });
      }
    }
  }

  fs.rmSync(tempDir, { recursive: true, force: true });
  console.log('FFmpeg setup complete');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
