import fs from 'fs';
import path from 'path';

function scanAll(dir) {
  try {
    const list = fs.readdirSync(dir);
    for (const item of list) {
      const fullPath = path.join(dir, item);
      let stat;
      try {
        stat = fs.statSync(fullPath);
      } catch (e) {
        continue;
      }
      if (item === 'node_modules' || item === '.git' || item === 'dist') {
        continue;
      }
      if (stat.isDirectory()) {
        scanAll(fullPath);
      } else {
        console.log(`FILE: ${fullPath} (${(stat.size / 1024).toFixed(1)} KB)`);
      }
    }
  } catch (e) {
    console.log(`Error reading ${dir}: ${e.message}`);
  }
}

console.log("--- Scanning /app/applet ---");
scanAll('/app/applet');
