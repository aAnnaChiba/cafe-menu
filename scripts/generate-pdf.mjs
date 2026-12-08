import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

const { values, positionals } = parseArgs({
  options: {
    layout: { type: 'string', default: '' },
  },
  allowPositionals: true,
})

const layout = values.layout
const outputArg = positionals.at(-1)
const outputPath = outputArg
  ? path.resolve(process.cwd(), outputArg)
  : path.resolve(rootDir, 'menu.pdf')

/** 空いているローカルポート番号を取得する */
function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : 0
      server.close(() => resolve(port))
    })
  })
}

/** 利用可能な Chrome / Chromium 実行ファイルを探索する */
function findChromePath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH
  }

  const macCandidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ]
  for (const candidate of macCandidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  const binCandidates = ['google-chrome', 'chromium', 'chromium-browser']
  for (const bin of binCandidates) {
    try {
      const resolved = execFileSync('which', [bin], { encoding: 'utf8' }).trim()
      if (resolved) {
        return resolved
      }
    } catch {
      // 次の候補を探す
    }
  }

  throw new Error(
    'Google Chrome / Chromium が見つかりませんでした。環境変数 CHROME_PATH に実行ファイルパスを指定してください。'
  )
}

/** 開発サーバーの起動を待機する */
async function waitForServer(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url)
      if (res.ok) {
        return
      }
    } catch {
      // 起動待ち
    }
    await new Promise((r) => setTimeout(r, 150))
  }
  throw new Error(`Vite サーバーの起動がタイムアウトしました: ${url}`)
}

/** 子プロセスを実行し終了コードを検証する */
function runCommand(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit' })
    child.on('error', reject)
    child.on('exit', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`${path.basename(command)} が終了コード ${code} で終了しました`))
      }
    })
  })
}

async function main() {
  const chromePath = findChromePath()
  const port = await getFreePort()
  const baseUrl = `http://127.0.0.1:${port}/`
  const url = layout ? `${baseUrl}?layout=${encodeURIComponent(layout)}` : baseUrl
  const viteBin = path.resolve(rootDir, 'node_modules/vite/bin/vite.js')

  fs.mkdirSync(path.dirname(outputPath), { recursive: true })

  const viteProcess = spawn(
    process.execPath,
    [viteBin, '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    { cwd: rootDir, stdio: 'pipe' }
  )

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cafe-menu-pdf-'))

  try {
    await waitForServer(baseUrl)

    await runCommand(chromePath, [
      '--headless=new',
      '--disable-gpu',
      `--user-data-dir=${userDataDir}`,
      '--no-pdf-header-footer',
      '--virtual-time-budget=3000',
      `--print-to-pdf=${outputPath}`,
      url,
    ])

    console.log(`PDF を出力しました: ${outputPath}`)
  } finally {
    viteProcess.kill('SIGTERM')
    fs.rmSync(userDataDir, { recursive: true, force: true })
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
