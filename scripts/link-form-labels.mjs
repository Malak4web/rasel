// Links every <label> in src/**/*.vue templates to the form control that follows it (for/id).
// Labels that wrap their control are already associated and are left alone; labels inside a
// v-for are reported instead of changed, since a static id there would repeat.
// Usage: node scripts/link-form-labels.mjs [--write]
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join, basename } from 'node:path'

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? walk(p) : (n.endsWith('.vue') ? [p] : [])
})

const VOID = new Set(['input', 'img', 'br', 'hr', 'meta', 'link', 'source', 'col', 'area', 'wbr'])
const CONTROL = /^(input|select|textarea)$/
const write = process.argv.includes('--write')
let linked = 0
const skipped = []

for (const file of walk('src')) {
  const src = readFileSync(file, 'utf8')
  const start = src.indexOf('<template>')
  const end = src.lastIndexOf('</template>')
  if (start < 0) continue

  // Tokenise tags in the template (attribute values may contain '>' inside quotes)
  const tagRe = /<(\/?)([a-zA-Z][\w-]*)((?:\s+(?:[^\s"'>/=]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g
  tagRe.lastIndex = start
  const tags = []
  let m
  while ((m = tagRe.exec(src)) && m.index < end) {
    tags.push({ close: !!m[1], name: m[2].toLowerCase(), attrs: m[3], selfClose: !!m[4], index: m.index, length: m[0].length })
  }

  const stack = []
  const edits = [] // { index, insert }
  const slug = basename(file, '.vue').replace(/View$/, '').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
  const used = new Set([...src.matchAll(/\sid="([^"]+)"/g)].map(x => x[1]))
  let n = 0

  for (let i = 0; i < tags.length; i++) {
    const t = tags[i]
    if (t.close) {
      const at = stack.map(s => s.name).lastIndexOf(t.name)
      if (at >= 0) stack.length = at
      continue
    }
    const inVFor = stack.some(s => /\sv-for=/.test(s.attrs)) || /\sv-for=/.test(t.attrs)
    if (!t.selfClose && !VOID.has(t.name)) stack.push(t)
    if (t.name !== 'label' || /\s:?for=/.test(t.attrs)) continue

    // Does the label wrap a control (implicit association)? Find its closing tag.
    let j = i + 1, depth = 0, wraps = false
    for (; j < tags.length; j++) {
      const u = tags[j]
      if (u.name === 'label') { if (u.close) { if (depth === 0) break; depth-- } else depth++ }
      else if (!u.close && CONTROL.test(u.name)) wraps = true
    }
    if (wraps) continue

    // The next control inside the label's parent (and before the next label) is the one it describes.
    let target = null
    for (let k = j + 1, d = 0; k < tags.length; k++) {
      const u = tags[k]
      if (u.close) { if (d === 0) break; d--; continue }
      if (u.name === 'label') break
      if (CONTROL.test(u.name) && !/type="(hidden|checkbox|radio)"/.test(u.attrs)) { target = u; break }
      if (!u.selfClose && !VOID.has(u.name)) d++
    }
    const line = src.slice(0, t.index).split('\n').length
    if (!target) { skipped.push(`${file}:${line} no control after label`); continue }
    if (inVFor || stack.some(s => /\sv-for=/.test(s.attrs))) { skipped.push(`${file}:${line} inside v-for`); continue }

    let id = (target.attrs.match(/\sid="([^"]+)"/) || [])[1]
    if (!id) {
      do { id = `${slug}-field-${++n}` } while (used.has(id))
      used.add(id)
      edits.push({ index: target.index + 1 + target.name.length, insert: ` id="${id}"` })
    }
    edits.push({ index: t.index + '<label'.length, insert: ` for="${id}"` })
    linked++
  }

  if (write && edits.length) {
    let out = src
    for (const e of edits.sort((a, b) => b.index - a.index)) out = out.slice(0, e.index) + e.insert + out.slice(e.index)
    writeFileSync(file, out)
  }
}

console.log(`${write ? 'linked' : 'would link'} ${linked} labels`)
for (const s of skipped) console.log('  skipped', s)
