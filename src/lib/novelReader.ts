/**
 * 纯本机离线原著关联阅读器（IndexedDB 缓存，零网络上传）。
 * 用户在自己电脑上通过 <input type="file"> 选中本地《遮天.txt》后，
 * 浏览器在本地按与考据流水线完全一致的分隔符（/^-{6,}\s*$/m）切分并存入本地 IndexedDB，
 * 网页任何地方点击章号/章名均可秒开对应完整原文。
 */

const DB_NAME = 'zhetian-local-novel-v1'
const DB_VERSION = 1
const STORE_META = 'meta'
const STORE_BLOCKS = 'blocks'

export interface LocalNovelMeta {
  fileName: string
  fileSize: number
  blockCount: number
  importedAt: number
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META)
      }
      if (!db.objectStoreNames.contains(STORE_BLOCKS)) {
        db.createObjectStore(STORE_BLOCKS)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('IndexedDB 打开失败'))
  })
}

export async function getLocalNovelMeta(): Promise<LocalNovelMeta | null> {
  try {
    const db = await openDb()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly')
      const req = tx.objectStore(STORE_META).get('info')
      req.onsuccess = () => resolve((req.result as LocalNovelMeta | undefined) ?? null)
      req.onerror = () => reject(req.error)
    })
  } catch {
    return null
  }
}

export async function importLocalNovelFile(file: File): Promise<LocalNovelMeta> {
  const buf = await file.arrayBuffer()
  let text = ''
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(buf)
  } catch {
    // Fallback to GB18030 for older Windows GBK TXT editions
    text = new TextDecoder('gb18030').decode(buf)
  }
  // Strip UTF-8 BOM if present
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1)
  }

  // Primary exact split matching《遮天.txt》format ("------------")
  let blocks = text
    .split(/^-{6,}\s*$/m)
    .map((b) => b.trim())
    .filter(Boolean)

  // Fallback split for alternative TXT editions without "------------" separators
  if (blocks.length < 500) {
    const alt = text.split(/(?=^第[零〇一二三四五六七八九十百千万两\d]+章)/m)
    const cleaned = alt.map((b) => b.trim()).filter((b) => b.length > 100)
    if (cleaned.length > blocks.length) {
      blocks = cleaned
    }
  }

  const db = await openDb()
  const meta: LocalNovelMeta = {
    fileName: file.name,
    fileSize: file.size,
    blockCount: blocks.length,
    importedAt: Date.now(),
  }

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_META, STORE_BLOCKS], 'readwrite')
    const blockStore = tx.objectStore(STORE_BLOCKS)
    blockStore.clear()
    for (let i = 0; i < blocks.length; i++) {
      blockStore.put(blocks[i], i)
    }
    tx.objectStore(STORE_META).put(meta, 'info')
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('写入本地缓存失败'))
  })

  return meta
}

export async function clearLocalNovelCache(): Promise<void> {
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_META, STORE_BLOCKS], 'readwrite')
    tx.objectStore(STORE_META).clear()
    tx.objectStore(STORE_BLOCKS).clear()
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export interface ParsedChapterBody {
  heading: string
  paragraphs: string[]
}

function formatBlock(raw: string): ParsedChapterBody {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const heading = lines[0] ?? ''
  let bodyLines = lines.slice(1)
  if (
    bodyLines.length > 0 &&
    bodyLines[0].length < 45 &&
    (bodyLines[0].replace(/\s+/g, '') === heading.replace(/\s+/g, '') ||
      /^第[零一二三四五六七八九十百千万两年\d]+章/.test(bodyLines[0]))
  ) {
    bodyLines = bodyLines.slice(1)
  }
  return { heading, paragraphs: bodyLines }
}

/**
 * 读取指定章节完整原文。
 * 优先按精确 blockIndex O(1) 读取；若用户导入了不同排版版本的 TXT，则自动按章节标题回退查找。
 */
export async function readLocalChapter(
  blockIndex: number,
  fallbackTitle?: string,
  seqFallback?: number,
): Promise<ParsedChapterBody | null> {
  try {
    const db = await openDb()
    const direct = await new Promise<string | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_BLOCKS, 'readonly')
      const req = tx.objectStore(STORE_BLOCKS).get(blockIndex)
      req.onsuccess = () => resolve(req.result as string | undefined)
      req.onerror = () => reject(req.error)
    })

    if (direct) {
      const parsed = formatBlock(direct)
      // Verify match if fallbackTitle provided; if user uploaded another TXT edition, scan nearby/all
      if (
        !fallbackTitle ||
        parsed.heading.includes(fallbackTitle.slice(0, 4)) ||
        direct.slice(0, 120).includes(fallbackTitle.slice(0, 4))
      ) {
        return parsed
      }
    }

    // Fallback search for alternative TXT editions
    const allBlocks = await new Promise<string[]>((resolve, reject) => {
      const tx = db.transaction(STORE_BLOCKS, 'readonly')
      const req = tx.objectStore(STORE_BLOCKS).getAll()
      req.onsuccess = () => resolve((req.result as string[]) ?? [])
      req.onerror = () => reject(req.error)
    })

    if (fallbackTitle) {
      const key = fallbackTitle.trim()
      const hit = allBlocks.find((b) => {
        const firstLine = b.slice(0, 80)
        return firstLine.includes(key)
      })
      if (hit) return formatBlock(hit)
    }

    if (seqFallback && seqFallback >= 1 && seqFallback <= allBlocks.length) {
      return formatBlock(allBlocks[seqFallback - 1])
    }

    return direct ? formatBlock(direct) : null
  } catch {
    return null
  }
}
