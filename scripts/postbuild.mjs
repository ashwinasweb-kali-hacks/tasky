// Strips files the uploader refuses (hidden files, source maps) from the build
// output, so `deploy.json` can point straight at dist/. A removed .map also
// loses its `//# sourceMappingURL=` comment in the file next to it: wrangler
// deploy fails if a .js file points at a map that is not there.
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

function clean(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (name.endsWith('.map')) {
      rmSync(path, { force: true })
      const src = path.slice(0, -4)
      try {
        const text = readFileSync(src, 'utf8')
        const stripped = text.replace(/\n?\/\/# sourceMappingURL=[^\n]*\.map\s*$/, '')
        if (stripped !== text) writeFileSync(src, stripped)
      } catch {
        // No file next to the map: nothing to strip.
      }
      continue
    }
    if (name.startsWith('.')) {
      rmSync(path, { recursive: true, force: true })
      continue
    }
    if (statSync(path).isDirectory()) clean(path)
  }
}

// fileURLToPath, not .pathname: on Windows .pathname is "/C:/…" and join turns
// that into "C:\\C:\\…".
clean(fileURLToPath(new URL('../dist', import.meta.url)))
