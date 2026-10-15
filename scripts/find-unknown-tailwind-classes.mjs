// Lists class names used in src/ that Tailwind (the installed version) generates no CSS for.
// Usage: node scripts/find-unknown-tailwind-classes.mjs [--json]
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import postcss from 'postcss'
import tailwind from 'tailwindcss'
import config from '../tailwind.config.js'

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const p = join(dir, name)
  return statSync(p).isDirectory() ? walk(p) : (/\.(vue|js)$/.test(name) ? [p] : [])
})

const files = walk('src')
const tokens = new Map() // token -> count

for (const file of files) {
  const src = readFileSync(file, 'utf8')
  // class="..." and :class bindings / string literals that look like class lists
  for (const m of src.matchAll(/class(?:Name)?="([^"]+)"|'([^'\n]{2,})'|`([^`\n]{2,})`/g)) {
    const text = (m[1] || m[2] || m[3] || '').replace(/\$\{[^}]*\}/g, ' ')
    for (const t of text.split(/\s+/)) {
      if (/^-?(?:[a-z0-9]+:)*[a-z][a-z0-9-]*(?:-\[[^\]]+\]|\/[0-9.]+|-[0-9./]+)?(?:\/[0-9]+)?$/.test(t) && t.includes('-')) {
        tokens.set(t, (tokens.get(t) || 0) + 1)
      }
    }
  }
}

const candidates = [...tokens.keys()]
const result = await postcss([tailwind({ ...config, content: [{ raw: candidates.join(' ') }], safelist: [] })])
  .process('@tailwind base; @tailwind components; @tailwind utilities;', { from: undefined })

const css = result.css
// Tailwind escapes commas as a code point (\2c ), other specials with a backslash
const escape = (c) => c.replace(/([:./\[\]#%()])/g, '\\$1').replace(/,/g, '\\2c ')
// Utility families that only exist in Tailwind v4, or values outside the v3 default scale
const looksTailwind = /^(-?(?:[a-z]+:)*)(bg|text|border|ring|shadow|rounded|p[xytrbl]?|m[xytrbl]?|w|h|min-w|min-h|max-w|max-h|gap|space-[xy]|flex|grid|col|row|inset|top|bottom|left|right|z|opacity|outline|backdrop|blur|from|via|to|font|leading|tracking|translate|scale|rotate|divide|fill|stroke|line-clamp|aspect|object|overflow|justify|items|self|place|order|duration|ease|delay|animate|cursor|select|pointer|underline|decoration|truncate|shrink|grow)(-|$)/

const unknown = candidates
  .filter(c => looksTailwind.test(c))
  .filter(c => !css.includes('.' + escape(c)))
  .sort((a, b) => tokens.get(b) - tokens.get(a))

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(unknown.map(c => ({ class: c, uses: tokens.get(c) }))))
} else {
  for (const c of unknown) console.log(String(tokens.get(c)).padStart(4), c)
  console.log(`\n${unknown.length} unknown classes in ${files.length} files`)
}
