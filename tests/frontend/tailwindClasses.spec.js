// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { execFileSync } from 'node:child_process'

// UI-03: every Tailwind-looking class in src/ must produce CSS with the installed Tailwind version
// (v4-only names such as shadow-xs / outline-hidden silently render nothing on v3.4).
// English words in translated strings that look like utility names
const KNOWN_OK = ['bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))]', 'top-up']

describe('Tailwind classes', () => {
  it('uses no class names that Tailwind 3 cannot generate', () => {
    const out = execFileSync(process.execPath, ['scripts/find-unknown-tailwind-classes.mjs', '--json'], { encoding: 'utf8' })
    const unknown = JSON.parse(out).map(u => u.class).filter(c => !KNOWN_OK.includes(c))
    expect(unknown).toEqual([])
  }, 60000)
})
