// Compile a second, single-file build with no network, module loading or install step.
// The normal web build remains code-split so title-screen visitors only load what they use.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import react from '@vitejs/plugin-react'

const read = name => readFile(name, 'utf8')
const { output } = await build({
  configFile: false,
  publicDir: false,
  plugins: [react()],
  build: {
    write: false,
    minify: 'esbuild',
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rollupOptions: {
      input: 'src/main.tsx',
      output: { format: 'iife', inlineDynamicImports: true }
    }
  }
})
const js = output.find(item => item.type === 'chunk')
const css = output.find(item => item.fileName.endsWith('.css'))
if (!js || !css || output.length !== 2) throw Error('Expected one inline game script and one stylesheet')
const licenses = ['react', 'react-dom', 'scheduler', 'lucide-react', 'three']
const notices = await Promise.all(licenses.map(async name => name+'\n'+await read('node_modules/'+name+'/LICENSE')))
notices.push('Noto Serif SC · subset\n'+await read('public/fonts/OFL.txt'))
const credits = notices.join('\n\n')
const icon = Buffer.from(await read('public/seal.svg')).toString('base64')
const html = (await read('index.html'))
  .replace(/^\s*<link rel="preload"[^>]+>$/gm, '')
  .replace('./seal.svg', 'data:image/svg+xml;base64,' + icon)
  .replace('</head>', () => '<style>'+css.source+'</style>\n</head>')
  .replace(/<script type="module"[^>]+><\/script>/, () => '<script>'+js.code.replaceAll('</script', '<\\/script')+'</script>')
  .replace('</body>', () => '<!--\n'+credits.replaceAll('--','—')+'\n-->\n</body>')

await mkdir('release', {recursive: true})
await writeFile('release/墨命录.html', html)
await writeFile('dist/THIRD_PARTY.txt', credits)
console.log('release/墨命录.html · '+(Buffer.byteLength(html)/1024/1024).toFixed(2)+' MiB')
