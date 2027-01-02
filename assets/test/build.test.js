const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const { execSync, spawnSync } = require('node:child_process')

const assetsDir = path.resolve(__dirname, '..')
const staticDir = path.resolve(assetsDir, '../priv/static')
const devConfig = path.resolve(assetsDir, '../config/dev.exs')

const readStatic = file => fs.readFileSync(path.join(staticDir, file), 'utf8')

const assertStaticFile = file =>
  assert.ok(fs.statSync(path.join(staticDir, file)).size > 0, `${file} is empty`)

const watcherArguments = () => {
  const watcher = fs.readFileSync(devConfig, 'utf8').match(/node:\s*\[([\s\S]*?)cd:/)[1]
  return [...watcher.matchAll(/"([^"]+)"/g)].map(match => match[1])
}

test('production build emits the files that the application serves', () => {
  fs.rmSync(staticDir, { recursive: true, force: true })

  execSync('npm run deploy', { cwd: assetsDir, stdio: 'pipe' })

  ;['js/app.js', 'css/app.css', 'favicon.ico', 'robots.txt', 'images/phoenix.png']
    .forEach(assertStaticFile)
  assert.match(readStatic('css/app.css'), /\.button/)
  assert.doesNotMatch(readStatic('css/app.css'), /\{\n\s+/, 'stylesheet is not minified')
})

test('stylesheet font references resolve to emitted files', () => {
  const references = [...readStatic('css/app.css').matchAll(/url\(["']?([^"')]*(?:woff2?|ttf|eot)[^"')]*)/g)]
    .map(match => match[1].split(/[?#]/)[0])

  assert.ok(references.length > 0, 'no font references found')
  references.forEach(reference =>
    assertStaticFile(path.join(path.resolve('/css', reference))))
})

test('development watcher from config/dev.exs runs and stops with its input', () => {
  const result = spawnSync(process.execPath, watcherArguments(), {
    cwd: assetsDir,
    input: '',
    encoding: 'utf8',
    timeout: 120000
  })

  assert.strictEqual(result.status, 0, result.stdout + result.stderr)
})
