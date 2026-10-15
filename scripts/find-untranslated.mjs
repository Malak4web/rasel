// Lists Arabic UI strings that are not inside an { ar, en } translation (langStore.t / tr()).
// Usage: node scripts/find-untranslated.mjs [path ...] [--list]
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const args = process.argv.slice(2).filter(a => !a.startsWith('--'))
const list = process.argv.includes('--list')
const walk = (p) => statSync(p).isDirectory() ? readdirSync(p).flatMap(n => walk(join(p, n))) : (/\.(vue|js)$/.test(p) ? [p] : [])
const files = (args.length ? args : ['src']).flatMap(walk)

const ARABIC = /[؀-ۿ][؀-ۿ\s،؟.!?:()0-9%\-]{2,}/g
// Already translated: the Arabic side of { ar: '...', en: '...' } and tr('ar', 'en')
const TRANSLATED = [/ar:\s*(["'`])(?:\\.|(?!\1).)*\1/g, /\btr\(\s*(["'`])(?:\\.|(?!\1).)*\1/g]
// Not UI text: comments, and Arabic legacy values the code compares against (status normalisation)
// (a // right after ':' is a URL, not a comment)
const IGNORE = [/(?<!:)\/\/[^\n]*/g, /<!--[\s\S]*?-->/g, /\/\*[\s\S]*?\*\//g]

let total = 0
const rows = []
for (const f of files) {
  let s = readFileSync(f, 'utf8')
  for (const re of [...IGNORE, ...TRANSLATED]) s = s.replace(re, '')
  const found = s.match(ARABIC) || []
  if (found.length) rows.push([found.length, f.replace(/\\/g, '/'), found])
  total += found.length
}
rows.sort((a, b) => b[0] - a[0])
for (const [n, f, found] of rows) {
  console.log(String(n).padStart(4), f)
  if (list) for (const x of found) console.log('       ', x.trim().slice(0, 80))
}
console.log(`\n${total} untranslated strings in ${rows.length} files`)
