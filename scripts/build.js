/**
 * Build script for Selective CORS Unblocker — dist/ production.
 *
 * Layers applied in order:
 *   1. Clean dist/
 *   2. Selective copy (repo root → dist/, skipping tooling/config)
 *   3. JavaScript minification (terser) for eligible files
 *   4. Zip archive (optional, with --zip)
 *
 * Minification only — no obfuscation. The Chrome Web Store Code Readability
 * policy prohibits obfuscation, control-flow flattening, dead-code injection,
 * and string encryption.  Only whitespace removal, identifier shortening, and
 * comment removal are permitted.
 *
 * Usage:
 *   node scripts/build.js              # full build
 *   node scripts/build.js --clean-only # only remove dist/
 *   node scripts/build.js --zip        # build + create .zip
 */

const fs = require("fs/promises");
const path = require("path");
const { minify } = require("terser");

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

const ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT, "dist");

// ---------------------------------------------------------------------------
// Exclusions — entries we NEVER copy into dist/
// ---------------------------------------------------------------------------

const EXCLUDED_TOP_LEVEL = new Set([
  "dist",
  "node_modules",
  ".git",
  "scripts",
  "package.json",
  "package-lock.json",
  "npm-shrinkwrap.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  // Private docs (not shipped)
  "docs",
  "README.md",
  "STORE_PUBLISHING.md",
  "IMPROVEMENTS.md",
  "ARQUITECTURA_DE_EXTENSIONES.md",
  "INSTALL_CHROME_UNPACKED.md",
  // Public README source (copied as dist/README.md by selectiveCopy)
  "README.dist.md",
]);

// ---------------------------------------------------------------------------
// Minification options (terser)
//
// These options comply with the Chrome Web Store Code Readability policy:
//   ✅ Removal of whitespace, newlines, code comments, block delimiters
//   ✅ Shortening of variable and function names
//   ❌ No control-flow flattening, dead-code injection, or string encryption
// ---------------------------------------------------------------------------

/** Options for files loaded via <script> tags (popup, options, i18n).
 *  Top-level names are NOT mangled so globals remain accessible across
 *  <script> tags. */
const MINIFY_OPTIONS_HTML_SCRIPT = {
  compress: true,
  mangle: { toplevel: false },
  format: { comments: false },
};

/** Options for the service worker (background.js).
 *  Top-level names CAN be mangled — the worker runs in its own isolated
 *  scope.  The output is wrapped in an IIFE as a safety net. */
const MINIFY_OPTIONS_SERVICE_WORKER = {
  compress: true,
  mangle: { toplevel: true },
  format: { comments: false },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Files loaded via <script> tags in HTML pages (popup, options) share a
 * global scope with i18n bundles.  Wrapping them in an IIFE would trap
 * global declarations (`const EN = {...}`, helper functions, etc.) and
 * break cross-file references.  These files keep their top-level scope.
 */
const NO_IIFE_DIRS = new Set(["i18n", "popup", "options"]);

function needsIifeWrap(filePath) {
  const rel = path.relative(DIST_DIR, filePath);
  const topDir = rel.split(path.sep)[0];
  return !NO_IIFE_DIRS.has(topDir);
}

// ---------------------------------------------------------------------------
// Step 1 — Clean dist/
// ---------------------------------------------------------------------------

async function rmDist() {
  await fs.rm(DIST_DIR, { recursive: true, force: true });
  console.log("🧹 dist/ cleaned.");
}

// ---------------------------------------------------------------------------
// Step 2 — Selective copy
// ---------------------------------------------------------------------------

/**
 * Recursively copy a directory tree.
 */
async function copyDir(srcDir, destDir) {
  await fs.mkdir(destDir, { recursive: true });
  const entries = await fs.readdir(srcDir, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, destPath);
    } else if (entry.isSymbolicLink()) {
      const resolved = await fs.readlink(srcPath);
      await fs.symlink(resolved, destPath);
    }
  }
}

/**
 * Check whether `src/` is the extension root (contains manifest.json).
 */
async function srcIsExtensionRoot() {
  try {
    await fs.access(path.join(ROOT, "src", "manifest.json"));
    return true;
  } catch {
    return false;
  }
}

/**
 * Copy only relevant top-level entries from the repo root into dist/.
 *
 * Special case: when `src/` contains `manifest.json`, the build treats
 * `src/` as the extension root and flattens its *contents* directly into
 * `dist/` (so `dist/manifest.json` exists).  Otherwise `src/` is copied
 * as a normal subdirectory.
 */
async function selectiveCopy() {
  const entries = await fs.readdir(ROOT, { withFileTypes: true });
  const flattenSrc = await srcIsExtensionRoot();

  const toCopy = entries.filter(
    (entry) =>
      !entry.name.startsWith(".") &&
      !EXCLUDED_TOP_LEVEL.has(entry.name)
  );

  await fs.mkdir(DIST_DIR, { recursive: true });

  for (const entry of toCopy) {
    const srcPath = path.join(ROOT, entry.name);

    if (entry.name === "src" && flattenSrc) {
      // Flatten: copy src/ contents directly into dist/
      const srcEntries = await fs.readdir(srcPath, { withFileTypes: true });
      for (const child of srcEntries) {
        const childSrc = path.join(srcPath, child.name);
        const childDest = path.join(DIST_DIR, child.name);
        if (child.isDirectory()) {
          await copyDir(childSrc, childDest);
        } else if (child.isFile()) {
          await fs.copyFile(childSrc, childDest);
        }
      }
      console.log("📁 src/ flattened as extension root (manifest.json detected inside).");
    } else if (entry.isDirectory()) {
      await copyDir(srcPath, path.join(DIST_DIR, entry.name));
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, path.join(DIST_DIR, entry.name));
    }
  }

  console.log(`📁 Selective copy complete: ${toCopy.length} top-level entries processed.`);

  // Copy public README if it exists
  const publicReadme = path.join(ROOT, "README.dist.md");
  try {
    await fs.access(publicReadme);
    await fs.copyFile(publicReadme, path.join(DIST_DIR, "README.md"));
    console.log("📄 README.dist.md → dist/README.md (public version)");
  } catch {
    // No public README source — that's fine
  }
}

// ---------------------------------------------------------------------------
// Step 3 — Collect all .js files under dist/
// ---------------------------------------------------------------------------

async function collectJsFiles() {
  const files = [];

  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile() && entry.name.endsWith(".js")) {
        files.push(full);
      }
    }
  }

  await walk(DIST_DIR);
  return files;
}

// ---------------------------------------------------------------------------
// Step 4 — Minification (terser)
// ---------------------------------------------------------------------------

async function processJsFiles(jsFiles) {
  let minifiedCount = 0;
  let keptCount = 0;

  for (const filePath of jsFiles) {
    const originalCode = await fs.readFile(filePath, "utf8");
    const wrapIife = needsIifeWrap(filePath);
    const options = wrapIife
      ? MINIFY_OPTIONS_SERVICE_WORKER
      : MINIFY_OPTIONS_HTML_SCRIPT;

    try {
      const result = await minify(originalCode, options);

      if (result.error) {
        throw result.error;
      }

      const outputCode = wrapIife
        ? `(function(){\n${result.code}\n})();`
        : result.code;

      await fs.writeFile(filePath, outputCode, "utf8");
      minifiedCount++;
      console.log(`  📦 minified: ${path.relative(ROOT, filePath)}`);
    } catch (err) {
      console.error(
        `  ⚠ minification failed for ${path.relative(ROOT, filePath)}: ${err.message} — keeping original`
      );
      keptCount++;
    }
  }

  return { minifiedCount, keptCount };
}

// ---------------------------------------------------------------------------
// Step 5 — Zip archive for Chrome Web Store / sharing
// ---------------------------------------------------------------------------

async function createZip() {
  const manifestPath = path.join(DIST_DIR, "manifest.json");
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  const version = manifest.version || "0.0.0";

  const zipName = `selective-cors-ext-v${version}.zip`;
  const zipPath = path.join(ROOT, zipName);

  // Try archiver (CJS) first, fall back to system zip CLI
  try {
    const archiver = require("archiver");
    const { createWriteStream } = require("fs");

    await new Promise((resolve, reject) => {
      const output = createWriteStream(zipPath);
      const archive = archiver("zip", { zlib: { level: 9 } });

      output.on("close", resolve);
      archive.on("error", reject);
      archive.pipe(output);
      archive.directory(DIST_DIR, false);
      archive.finalize();
    });

    const stat = await fs.stat(zipPath);
    console.log(`  📦 ${zipName} (${(stat.size / 1024).toFixed(0)} KB)`);
  } catch {
    // Fallback: use system zip CLI
    console.log("  ⚠ archiver unavailable, trying system 'zip' CLI…");
    const { execSync } = require("child_process");
    try {
      execSync(`zip -r "${zipPath}" . -x "*.DS_Store"`, {
        cwd: DIST_DIR,
        stdio: "pipe",
      });
      const stat = await fs.stat(zipPath);
      console.log(`  📦 ${zipName} (${(stat.size / 1024).toFixed(0)} KB)`);
    } catch {
      console.error(
        "  ❌ Cannot create zip. Install 'zip' CLI or run: npm install --save-dev archiver"
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const cleanOnly = args.includes("--clean-only");
  const createZipFlag = args.includes("--zip");

  // Step 1 — Clean
  await rmDist();

  if (cleanOnly) {
    console.log("✅ Clean-only mode — stopping after dist/ removal.");
    return;
  }

  // Step 2 — Copy
  await selectiveCopy();

  // Step 3 — Collect JS files
  const jsFiles = await collectJsFiles();
  console.log(`📝 JS files found: ${jsFiles.length}`);

  // Step 4 — Minify
  const { minifiedCount, keptCount } = await processJsFiles(jsFiles);

  // Summary
  console.log(
    `\n✅ Build complete in dist/. JS total: ${jsFiles.length}, minified: ${minifiedCount}${keptCount > 0 ? `, kept as-is: ${keptCount}` : ""}.`
  );

  // Step 5 — Optional zip
  if (createZipFlag) {
    await createZip();
  }
}

main().catch((err) => {
  console.error("Build failed:", err);
  process.exit(1);
});
