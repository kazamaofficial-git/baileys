#!/usr/bin/env node
/**
 * Static integrity check for the package layout.
 *
 * - Every relative import/export specifier in `lib/**` must resolve to a real file.
 * - Every `.js` module must ship a matching `.d.ts` declaration.
 *
 * Usage: node scripts/verify-imports.mjs
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE_DIRS = ['lib']
const SPECIFIER = /(?:from|import)\s*\(?\s*(['"])(\.{1,2}\/[^'"]+)\1/g

const walk = (dir) =>
   readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name)
      return entry.isDirectory() ? walk(path) : [path]
   })

const problems = []
let checked = 0

for (const sourceDir of SOURCE_DIRS) {
   for (const file of walk(join(ROOT, sourceDir))) {
      if (!/\.(js|d\.ts)$/.test(file)) continue
      checked++

      const text = readFileSync(file, 'utf8')
      for (const [, , specifier] of text.matchAll(SPECIFIER)) {
         if (!existsSync(resolve(dirname(file), specifier))) {
            problems.push(`${relative(ROOT, file)} -> missing "${specifier}"`)
         }
      }

      if (file.endsWith('.js') && !existsSync(file.replace(/\.js$/, '.d.ts'))) {
         problems.push(`${relative(ROOT, file)} -> missing .d.ts declaration`)
      }
   }
}

if (problems.length) {
   console.error(`✖ ${problems.length} problem(s) found:\n  ${problems.join('\n  ')}`)
   process.exit(1)
}
console.log(`✔ ${checked} files checked, all relative imports resolve.`)
