import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Lock,
  Pin,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  clearLocalNovelCache,
  importLocalNovelFile,
  readLocalChapter,
  type LocalNovelMeta,
  type ParsedChapterBody,
} from '../lib/novelReader'
import type { ChapterOutlineItem, PinnedNote } from '../types/codex'

interface ChapterReaderDrawerProps {
  open: boolean
  chapter: ChapterOutlineItem | null
  totalChapters: number
  novelMeta: LocalNovelMeta | null
  initialHighlight?: string
  onNovelMetaChange: (meta: LocalNovelMeta | null) => void
  onNavigateSeq: (seq: number) => void
  onClose: () => void
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
}

function renderHighlighted(text: string, kw: string) {
  const clean = kw.trim()
  if (!clean) return text
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
  return parts.map((part, idx) =>
    part.toLowerCase() === clean.toLowerCase() ? (
      <mark key={idx}>{part}</mark>
    ) : (
      <span key={idx}>{part}</span>
    ),
  )
}

export function ChapterReaderDrawer({
  open,
  chapter,
  totalChapters,
  novelMeta,
  initialHighlight = '',
  onNovelMetaChange,
  onNavigateSeq,
  onClose,
  onTogglePin,
  isPinned,
}: ChapterReaderDrawerProps) {
  const [fontSize, setFontSize] = useState<15 | 17 | 19>(17)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState('')
  const chapterKey = `${chapter?.seq ?? 0}:${initialHighlight}`
  const [kwOverride, setKwOverride] = useState<{ key: string; val: string } | null>(null)
  const highlightKw = kwOverride && kwOverride.key === chapterKey ? kwOverride.val : initialHighlight
  const setHighlightKw = (val: string) => setKwOverride({ key: chapterKey, val })

  const loadKey = open && chapter && novelMeta ? `${chapter.seq}:${novelMeta.importedAt}` : ''
  const [loadState, setLoadState] = useState<{
    key: string
    parsed: ParsedChapterBody | null
    error: string
  } | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (!open || !chapter) return
    if (bodyRef.current) bodyRef.current.scrollTop = 0
    if (!loadKey) return
    let active = true

    readLocalChapter(chapter.b, chapter.t, chapter.seq)
      .then((res) => {
        if (!active) return
        setLoadState({ key: loadKey, parsed: res, error: '' })
      })
      .catch(() => {
        if (!active) return
        setLoadState({
          key: loadKey,
          parsed: null,
          error: '读取本机缓存原文失败，请尝试重新关联《遮天.txt》。',
        })
      })

    return () => {
      active = false
    }
  }, [open, chapter, loadKey])

  const isCurrentLoaded = loadKey !== '' && loadState?.key === loadKey
  const loading = loadKey !== '' && !isCurrentLoaded
  const parsed = isCurrentLoaded ? loadState.parsed : null
  const errorMsg = importError || (isCurrentLoaded ? loadState.error : '')

  const matchCount = useMemo(() => {
    const k = highlightKw.trim().toLowerCase()
    if (!k || !parsed) return 0
    return parsed.paragraphs.reduce(
      (acc, p) => acc + (p.toLowerCase().split(k).length - 1),
      0,
    )
  }, [highlightKw, parsed])

  if (!open || !chapter) return null

  const pinId = `chap-${chapter.seq}`
  const pinned = isPinned(pinId)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    setImportError('')
    try {
      const meta = await importLocalNovelFile(file)
      onNovelMetaChange(meta)
    } catch (err) {
      setImportError(err instanceof Error ? err.message : '导入本地 TXT 失败')
    } finally {
      setImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleClearCache = async () => {
    await clearLocalNovelCache()
    onNovelMetaChange(null)
    setLoadState(null)
    setImportError('')
  }

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="reader-drawer" role="dialog" aria-modal="true" aria-label="原著章节精读">
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,text/plain"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <div className="drawer-header">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span className="tag tag-accent mono">第 {chapter.seq} 章</span>
              <span className="tag tag-jade">{chapter.r}</span>
              <span className="tag">{chapter.lm}</span>
            </div>
            <h2
              style={{
                fontSize: 18,
                fontWeight: 700,
                marginTop: 4,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {chapter.t}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <button
              type="button"
              className={`pin-btn ${pinned ? 'pinned' : ''}`}
              onClick={() =>
                onTogglePin({
                  id: pinId,
                  sourceModule: 'chapters',
                  title: `第 ${chapter.seq} 章 ${chapter.t}`,
                  subtitle: `${chapter.r} · ${chapter.lm}`,
                  snippet: chapter.s,
                })
              }
            >
              <Pin size={13} />
              <span>{pinned ? '已钉选' : '钉选'}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ minHeight: 34, padding: '0 8px' }}
              onClick={onClose}
              aria-label="关闭原著阅读器"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="reader-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="secondary-btn"
              style={{ minHeight: 30, padding: '0 8px', fontSize: 12 }}
              disabled={chapter.seq <= 1}
              onClick={() => onNavigateSeq(chapter.seq - 1)}
            >
              <ChevronLeft size={14} />
              <span>上一章</span>
            </button>
            <button
              type="button"
              className="secondary-btn"
              style={{ minHeight: 30, padding: '0 8px', fontSize: 12 }}
              disabled={chapter.seq >= totalChapters}
              onClick={() => onNavigateSeq(chapter.seq + 1)}
            >
              <span>下一章</span>
              <ChevronRight size={14} />
            </button>
            <div style={{ display: 'inline-flex', gap: 3, marginLeft: 4 }}>
              {([15, 17, 19] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`pill-btn ${fontSize === sz ? 'active' : ''}`}
                  style={{ minHeight: 28, padding: '2px 8px', fontSize: 11 }}
                  onClick={() => setFontSize(sz)}
                >
                  {sz === 15 ? '小' : sz === 17 ? '中' : '大'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div className="search-field-wrap" style={{ minWidth: 160 }}>
              <Search size={13} />
              <input
                type="text"
                className="inline-input"
                style={{ minHeight: 30, fontSize: 12, paddingLeft: 28 }}
                value={highlightKw}
                onChange={(e) => setHighlightKw(e.target.value)}
                placeholder="本章高亮词…"
              />
            </div>
            {highlightKw.trim() && parsed && (
              <span className="tag tag-accent mono">{matchCount} 处</span>
            )}
          </div>
        </div>

        <div className="drawer-body" ref={bodyRef} style={{ gap: 14 }}>
          <section className="reader-synopsis-box">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--c-accent)',
                marginBottom: 6,
              }}
            >
              <BookOpen size={14} />
              <span>本章精准细纲</span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--c-text)', margin: 0 }}>
              {chapter.s}
            </p>
            {(chapter.c.length > 0 || chapter.i.length > 0) && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {chapter.c.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    className="tag"
                    style={{ cursor: 'pointer' }}
                    title="点击在本章高亮该人物"
                    onClick={() => setHighlightKw(ch)}
                  >
                    人：{ch}
                  </button>
                ))}
                {chapter.i.map((it) => (
                  <button
                    key={it}
                    type="button"
                    className="tag tag-jade"
                    style={{ cursor: 'pointer' }}
                    title="点击在本章高亮该物品"
                    onClick={() => setHighlightKw(it)}
                  >
                    物：{it}
                  </button>
                ))}
              </div>
            )}
          </section>

          {errorMsg && (
            <div className="advisory-box warning" style={{ margin: 0 }}>
              <div className="advisory-title">{errorMsg}</div>
            </div>
          )}

          {!novelMeta ? (
            <div className="reader-bind-card">
              <Lock size={28} color="var(--c-accent)" />
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--c-text)' }}>
                关联你电脑上的《遮天.txt》以阅读完整原文
              </div>
              <p style={{ fontSize: 13, color: 'var(--c-text-2)', maxWidth: 460, margin: 0 }}>
                为了严格保护版权，线上网页<strong>绝不存储或上传任何原著正文</strong>。点击下方按钮选中你本机的{' '}
                <code>G:\AI视频素材库\同人库\《遮天》\遮天.txt</code>，浏览器仅在你自己电脑本地完成离线缓存（约
                0.5 秒），之后全站点击任意章节名皆可秒开原文！
              </p>
              <button
                type="button"
                className="primary-btn"
                style={{ flex: 'none', padding: '0 20px' }}
                disabled={importing}
                onClick={() => fileInputRef.current?.click()}
              >
                <FolderOpen size={16} />
                <span>{importing ? '正在本机离线切片缓存…' : '选择本机《遮天.txt》（纯本地零上传）'}</span>
              </button>
            </div>
          ) : loading ? (
            <div className="empty-state">正在从本机离线索引加载第 {chapter.seq} 章原文…</div>
          ) : parsed ? (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  paddingBottom: 10,
                  marginBottom: 14,
                  borderBottom: '1px solid var(--c-border)',
                  fontSize: 12,
                  color: 'var(--c-text-3)',
                }}
              >
                <span>
                  本机已关联：{novelMeta.fileName}（{novelMeta.blockCount} 节 · 纯本地离线读取）
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="secondary-btn"
                    style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    更换文件
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                    onClick={handleClearCache}
                  >
                    <Trash2 size={12} />
                    <span>清除缓存</span>
                  </button>
                </div>
              </div>

              <article className="reader-prose" style={{ fontSize }}>
                <h3
                  style={{
                    fontSize: fontSize + 3,
                    fontWeight: 700,
                    marginBottom: 16,
                    color: 'var(--c-text)',
                  }}
                >
                  {parsed.heading}
                </h3>
                {parsed.paragraphs.map((p, idx) => (
                  <p key={idx}>{renderHighlighted(p, highlightKw)}</p>
                ))}
              </article>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginTop: 24,
                  paddingTop: 14,
                  borderTop: '1px solid var(--c-border)',
                }}
              >
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={chapter.seq <= 1}
                  onClick={() => onNavigateSeq(chapter.seq - 1)}
                >
                  <ChevronLeft size={15} />
                  <span>上一章（第 {Math.max(1, chapter.seq - 1)} 章）</span>
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  style={{ flex: 'none', padding: '0 18px' }}
                  disabled={chapter.seq >= totalChapters}
                  onClick={() => onNavigateSeq(chapter.seq + 1)}
                >
                  <span>下一章（第 {Math.min(totalChapters, chapter.seq + 1)} 章）</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              本机缓存中未定位到该章正文，请点击重新选择原著 <code>遮天.txt</code>。
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
