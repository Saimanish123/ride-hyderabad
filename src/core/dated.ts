// Files under public/ keep their names from one version of the game to the next, so a browser could not keep them without asking: a second visit asked the server about 330 times "is this still the same?".
// The finished build therefore writes into each address what is in the file's folder (vite.config.ts), and public/_headers lets browsers keep those for a week. A new bake gives a new address, and only for its own folder.
declare const __DATED__: string | undefined
const at = new Map((typeof __DATED__ === 'undefined' ? '' : __DATED__).split(',').filter(Boolean).map(s => s.split('=') as [string, string]))
/** `p`: a path under public/, such as world/ground/t_0_0.bin; in development, and for a folder, it comes back as it is. A folder named in public/_headers may only be read through this (tests/dated.test.ts). */
export const dated = (p: string): string => { const v = p.endsWith('/') ? undefined : at.get(p.split('/', 2).join('/')); return v ? `${p}?v=${v}` : p }
