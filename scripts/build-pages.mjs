import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const rootDir = process.cwd();
const apiDir = path.join(rootDir, "src", "app", "api");
const backupDir = path.join(rootDir, ".api_pages_backup");
const nextTypesDir = path.join(rootDir, ".next");

let backedUp = false;

try {
  if (fs.existsSync(apiDir)) {
    if (fs.existsSync(backupDir)) {
      fs.rmSync(backupDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    }
    fs.cpSync(apiDir, backupDir, { recursive: true });
    fs.rmSync(apiDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    backedUp = true;
  }

  if (fs.existsSync(nextTypesDir)) {
    fs.rmSync(nextTypesDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }

  execSync("npx next build", {
    cwd: rootDir,
    stdio: "inherit",
    env: {
      ...process.env,
      GITHUB_PAGES: "true",
    },
  });

  const outDir = path.join(rootDir, "out");
  if (fs.existsSync(outDir)) {
    fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");
  }
} finally {
  if (backedUp && fs.existsSync(backupDir)) {
    if (fs.existsSync(apiDir)) {
      fs.rmSync(apiDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    }
    fs.cpSync(backupDir, apiDir, { recursive: true });
    fs.rmSync(backupDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
}
