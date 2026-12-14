import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  FolderOpen,
  Heart,
  Pin,
  Radar,
  Search,
  Sparkles,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { CHAPTER_OUTLINES, HEROINE_EXACT_DEBUTS } from '../data/chapterOutlines'
import { importLocalNovelFile, type LocalNovelMeta } from '../lib/novelReader'
import type { ChapterOutlineItem, PinnedNote, RegionTag } from '../types/codex'

const VOLUME_RANGES = [
  { label: '全部章节', start: 1, end: 1824 },
  { label: '1–100 泰山/灵墟/妖帝坟', start: 1, end: 100 },
  { label: '101–240 仙殿/拙峰/紫山', start: 101, end: 240 },
  { label: '241–405 源术/圣城赌石/神王', start: 241, end: 405 },
  { label: '406–560 四极破咒/圣崖/奇士府', start: 406, end: 560 },
  { label: '561–705 中州秦岭/万族复苏', start: 561, end: 705 },
  { label: '706–920 紫微古星/北斗清算', start: 706, end: 920 },
  { label: '921–1120 回归地球/星空古路', start: 921, end: 1120 },
  { label: '1121–1350 永恒星域/星空争霸', start: 1121, end: 1350 },
  { label: '1351–1620 天庭大婚/黑暗动乱', start: 1351, end: 1620 },
  { label: '1621–1824 圣体大成/证道大结局', start: 1621, end: 1824 },
]

const TAG_FILTERS = ['全部', '里程碑', '红颜', '破境', '宝物', '赌石', '大战', '意难平', '秘术', '物价']

const REGION_FILTERS: ('全部' | RegionTag)[] = [
  '全部',
  '地球',
  '东荒南域',
  '东荒北域',
  '东荒中域',
  '中州',
  '北原',
  '西漠',
  '南岭',
  '生命禁区',
  '紫微古星',
  '永恒星域',
  '星空古路',
  '宇宙全局',
]

const PAGE_SIZE = 40

interface ChapterOutlinesViewProps {
  novelMeta: LocalNovelMeta | null
  onNovelMetaChange: (meta: LocalNovelMeta | null) => void
  onOpenChapter: (seq: number, highlight?: string) => void
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
}

export function ChapterOutlinesView({
  novelMeta,
  onNovelMetaChange,
  onOpenChapter,
  onTogglePin,
  isPinned,
}: ChapterOutlinesViewProps) {
  const [volIdx, setVolIdx] = useState(0)
  const [regionFilter, setRegionFilter] = useState<'全部' | RegionTag>('全部')
  const [tagFilter, setTagFilter] = useState('全部')
  const [kw, setKw] = useState('')
  const [jumpInput, setJumpInput] = useState('')
  const [page, setPage] = useState(1)
  const [snapshotSeq, setSnapshotSeq] = useState(318)
  const [showRadar, setShowRadar] = useState(true)
  const [importing, setImporting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const vol = VOLUME_RANGES[volIdx] ?? VOLUME_RANGES[0]
    const q = kw.trim().toLowerCase()
    const numQ = /^\d+$/.test(q) ? Number.parseInt(q, 10) : null

    return CHAPTER_OUTLINES.filter((ch) => {
      if (ch.seq < vol.start || ch.seq > vol.end) return false
      if (regionFilter !== '全部' && ch.r !== regionFilter) return false
      if (tagFilter !== '全部' && !ch.g.includes(tagFilter)) return false
      if (!q) return true
      if (numQ !== null && ch.seq === numQ) return true
      return (
        ch.t.toLowerCase().includes(q) ||
        ch.s.toLowerCase().includes(q) ||
        ch.lm.toLowerCase().includes(q) ||
        ch.r.toLowerCase().includes(q) ||
        ch.c.some((x) => x.toLowerCase().includes(q)) ||
        ch.i.some((x) => x.toLowerCase().includes(q))
      )
    })
  }, [volIdx, regionFilter, tagFilter, kw])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems: ChapterOutlineItem[] = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, safePage])

  const snapshotChapter = useMemo(
    () => CHAPTER_OUTLINES.find((c) => c.seq === snapshotSeq) ?? CHAPTER_OUTLINES[0],
    [snapshotSeq],
  )

  const snapshotIntel = useMemo(() => {
    const alreadyDebut = HEROINE_EXACT_DEBUTS.filter((h) => h.firstSeq <= snapshotSeq)
    const upcoming = HEROINE_EXACT_DEBUTS.filter(
      (h) => h.firstSeq > snapshotSeq && h.firstSeq <= snapshotSeq + 60,
    )
    const nearbyLoots = CHAPTER_OUTLINES.filter(
      (c) => c.seq >= Math.max(1, snapshotSeq - 8) && c.seq <= snapshotSeq + 15 && c.i.length > 0,
    ).slice(0, 8)
    return { alreadyDebut, upcoming, nearbyLoots }
  }, [snapshotSeq])

  const handleJump = () => {
    const n = Number.parseInt(jumpInput.trim(), 10)
    if (Number.isFinite(n) && n >= 1 && n <= CHAPTER_OUTLINES.length) {
      setSnapshotSeq(n)
      onOpenChapter(n)
    }
  }

  const handleBindFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    try {
      const meta = await importLocalNovelFile(file)
      onNovelMetaChange(meta)
    } finally {
      setImporting(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div>
      <input
        ref={fileRef}
        type="file"
        accept=".txt,text/plain"
        style={{ display: 'none' }}
        onChange={handleBindFile}
      />

      <header className="page-header">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 className="page-title">
              全本 {CHAPTER_OUTLINES.length} 章精准细纲 &amp; 任意章节世界快照雷达
            </h1>
            <p className="page-subtitle">
              直接基于你本机原著 <code>遮天.txt</code> 逐章精读提炼，每一章都有精准细纲、地域、叶凡修为、出场人物与出世宝物。
              <strong>点击任意章节标题即可在右侧滑出完整原文（纯本机离线读取，绝不上传网络）！</strong>
            </p>
          </div>
          <button
            type="button"
            className={novelMeta ? 'secondary-btn' : 'primary-btn'}
            style={{ flex: 'none', padding: '0 14px', minHeight: 38 }}
            disabled={importing}
            onClick={() => fileRef.current?.click()}
          >
            <FolderOpen size={15} />
            <span>
              {importing
                ? '本机切片中…'
                : novelMeta
                  ? `已关联本机原文 (${novelMeta.blockCount}节)`
                  : '关联本机《遮天.txt》直读原文'}
            </span>
          </button>
        </div>
      </header>

      {/* 任意章节世界快照雷达 */}
      <section className="snapshot-banner" aria-label="任意章节世界快照雷达">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Radar size={18} color="var(--c-accent)" />
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
              任意章节世界快照雷达（拖动滑块，秒看第 {snapshotSeq} 章全宇宙进度）
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <input
                type="number"
                min={1}
                max={CHAPTER_OUTLINES.length}
                className="inline-input mono"
                style={{ width: 92, minHeight: 32, padding: '2px 8px' }}
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleJump()
                }}
                placeholder="跳第X章"
              />
              <button
                type="button"
                className="secondary-btn"
                style={{ minHeight: 32, padding: '0 10px', fontSize: 12 }}
                onClick={handleJump}
              >
                直读原文
              </button>
            </div>
            <button
              type="button"
              className="secondary-btn"
              style={{ minHeight: 32, padding: '0 10px', fontSize: 12 }}
              onClick={() => setShowRadar((v) => !v)}
            >
              {showRadar ? '收起雷达' : '展开雷达'}
            </button>
          </div>
        </div>

        {showRadar && snapshotChapter && (
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <input
                type="range"
                min={1}
                max={CHAPTER_OUTLINES.length}
                value={snapshotSeq}
                onChange={(e) => setSnapshotSeq(Number(e.target.value))}
                style={{ flex: 1, minWidth: 220, accentColor: 'var(--c-accent)' }}
                aria-label="选择章节快照序号"
              />
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {[
                  { seq: 117, name: '117秦瑶' },
                  { seq: 124, name: '124紫月' },
                  { seq: 188, name: '188紫山' },
                  { seq: 318, name: '318安妙依' },
                  { seq: 423, name: '423囡囡' },
                  { seq: 706, name: '706轻舞' },
                  { seq: 1129, name: '1129梵仙' },
                  { seq: 1609, name: '1609动乱' },
                ].map((m) => (
                  <button
                    key={m.seq}
                    type="button"
                    className={`pill-btn ${snapshotSeq === m.seq ? 'active' : ''}`}
                    style={{ minHeight: 26, padding: '2px 8px', fontSize: 11 }}
                    onClick={() => setSnapshotSeq(m.seq)}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="snapshot-grid">
              <div
                style={{
                  padding: 12,
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--c-surface-2)',
                  border: '1px solid var(--c-border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    marginBottom: 6,
                  }}
                >
                  <strong style={{ fontSize: 13, color: 'var(--c-accent)' }}>
                    <Compass size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                    此刻主角坐标（第 {snapshotChapter.seq} 章）
                  </strong>
                  <button
                    type="button"
                    className="chapter-link-chip"
                    onClick={() => onOpenChapter(snapshotChapter.seq)}
                  >
                    <BookOpen size={11} />
                    <span>读原文</span>
                  </button>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                  {snapshotChapter.t}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className="tag tag-jade">{snapshotChapter.r}</span>
                  <span className="tag">{snapshotChapter.lm}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--c-text-2)', lineHeight: 1.6 }}>
                  {snapshotChapter.s}
                </div>
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--c-surface-2)',
                  border: '1px solid var(--c-border)',
                }}
              >
                <strong style={{ fontSize: 13, color: 'var(--c-danger)' }}>
                  <Heart size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                  红颜进度（已登场 {snapshotIntel.alreadyDebut.length} 位）
                </strong>
                <div style={{ fontSize: 12, color: 'var(--c-text-2)', marginTop: 6 }}>
                  <strong>未来 60 章即将登场预告（提前蹲点）：</strong>
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                  {snapshotIntel.upcoming.length === 0 ? (
                    <span style={{ fontSize: 12, color: 'var(--c-text-3)' }}>
                      未来 60 章内无新增核心红颜初登
                    </span>
                  ) : (
                    snapshotIntel.upcoming.map((h) => (
                      <button
                        key={h.name}
                        type="button"
                        className="chapter-link-chip"
                        onClick={() => onOpenChapter(h.firstSeq, h.name)}
                      >
                        第{h.firstSeq}章 · {h.name}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--c-surface-2)',
                  border: '1px solid var(--c-border)',
                }}
              >
                <strong style={{ fontSize: 13, color: 'var(--c-jade)' }}>
                  <Sparkles size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                  前后章节出世宝物 / 秘术 / 实价
                </strong>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    marginTop: 6,
                    maxHeight: 112,
                    overflowY: 'auto',
                  }}
                >
                  {snapshotIntel.nearbyLoots.map((nl) => (
                    <div key={nl.seq} style={{ fontSize: 12, color: 'var(--c-text-2)' }}>
                      <button
                        type="button"
                        className="chapter-link-chip"
                        style={{ marginRight: 5 }}
                        onClick={() => onOpenChapter(nl.seq, nl.i[0])}
                      >
                        第{nl.seq}章
                      </button>
                      <span>{nl.i.join('、')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 筛选栏 */}
      <div className="toolbar-row" style={{ marginBottom: 10 }}>
        <div className="pill-group" aria-label="按百章分卷筛选">
          {VOLUME_RANGES.map((v, idx) => (
            <button
              key={v.label}
              type="button"
              className={`pill-btn ${volIdx === idx ? 'active' : ''}`}
              style={{ minHeight: 30, padding: '3px 10px', fontSize: 12 }}
              onClick={() => {
                setVolIdx(idx)
                setPage(1)
              }}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="search-field-wrap">
          <Search size={15} />
          <input
            type="text"
            className="inline-input"
            value={kw}
            onChange={(e) => {
              setKw(e.target.value)
              setPage(1)
            }}
            placeholder="搜章号、章名、人物、宝物或细纲…"
          />
        </div>
      </div>

      <div className="toolbar-row" style={{ marginBottom: 10 }}>
        <div className="pill-group" aria-label="按高光标签筛选">
          <span style={{ fontSize: 12, color: 'var(--c-text-3)', alignSelf: 'center', marginRight: 4 }}>
            看点：
          </span>
          {TAG_FILTERS.map((tg) => (
            <button
              key={tg}
              type="button"
              className={`pill-btn ${tagFilter === tg ? 'active' : ''}`}
              style={{ minHeight: 28, padding: '2px 9px', fontSize: 12 }}
              onClick={() => {
                setTagFilter(tg)
                setPage(1)
              }}
            >
              {tg}
            </button>
          ))}
        </div>
        <span className="tag tag-accent">
          命中 {filtered.length} / {CHAPTER_OUTLINES.length} 章 · 第 {safePage}/{totalPages} 页
        </span>
      </div>

      <div className="toolbar-row" style={{ marginBottom: 16 }}>
        <div className="pill-group" aria-label="按地域筛选">
          <span style={{ fontSize: 12, color: 'var(--c-text-3)', alignSelf: 'center', marginRight: 4 }}>
            地域：
          </span>
          {REGION_FILTERS.map((reg) => (
            <button
              key={reg}
              type="button"
              className={`pill-btn ${regionFilter === reg ? 'active' : ''}`}
              style={{ minHeight: 28, padding: '2px 9px', fontSize: 12 }}
              onClick={() => {
                setRegionFilter(reg)
                setPage(1)
              }}
            >
              {reg}
            </button>
          ))}
        </div>
      </div>

      {pageItems.length === 0 ? (
        <div className="card empty-state">未找到符合条件的章节细纲，请放宽关键词或分卷筛选。</div>
      ) : (
        <>
          <div className="outline-list">
            {pageItems.map((ch) => {
              const pinId = `chap-${ch.seq}`
              const pinned = isPinned(pinId)
              return (
                <article key={ch.seq} className="outline-row">
                  <div className="outline-row-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="outline-title-btn"
                        title="点击阅读本章原著完整正文"
                        onClick={() => onOpenChapter(ch.seq, kw.trim())}
                      >
                        <span className="tag tag-accent mono">第 {ch.seq} 章</span>
                        <span>{ch.t}</span>
                        <BookOpen size={14} color="var(--c-accent)" />
                      </button>
                      <span className="tag tag-jade">{ch.r}</span>
                      <span className="tag">{ch.lm}</span>
                      {ch.g.map((tg) => (
                        <span
                          key={tg}
                          className={`tag ${tg === '红颜' || tg === '意难平' ? 'tag-danger' : ''}`}
                        >
                          {tg}
                        </span>
                      ))}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        className="chapter-link-chip"
                        onClick={() => {
                          setSnapshotSeq(ch.seq)
                          onOpenChapter(ch.seq, kw.trim())
                        }}
                      >
                        <BookOpen size={12} />
                        <span>看原文</span>
                      </button>
                      <button
                        type="button"
                        className={`pin-btn ${pinned ? 'pinned' : ''}`}
                        onClick={() =>
                          onTogglePin({
                            id: pinId,
                            sourceModule: 'chapters',
                            title: `第 ${ch.seq} 章 ${ch.t}`,
                            subtitle: `${ch.r} · ${ch.lm}`,
                            snippet: ch.s,
                          })
                        }
                        aria-label={`钉选第 ${ch.seq} 章`}
                      >
                        <Pin size={13} />
                      </button>
                    </div>
                  </div>

                  <p style={{ fontSize: 13.5, color: 'var(--c-text-2)', lineHeight: 1.65, margin: '4px 0 8px' }}>
                    {ch.s}
                  </p>

                  {(ch.c.length > 0 || ch.i.length > 0) && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {ch.c.map((person) => (
                        <button
                          key={person}
                          type="button"
                          className="tag"
                          style={{ cursor: 'pointer' }}
                          title={`点击在原文第 ${ch.seq} 章高亮「${person}」`}
                          onClick={() => onOpenChapter(ch.seq, person)}
                        >
                          人：{person}
                        </button>
                      ))}
                      {ch.i.map((item) => (
                        <button
                          key={item}
                          type="button"
                          className="tag tag-jade"
                          style={{ cursor: 'pointer' }}
                          title={`点击在原文第 ${ch.seq} 章高亮「${item}」`}
                          onClick={() => onOpenChapter(ch.seq, item)}
                        >
                          物：{item}
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              )
            })}
          </div>

          <div className="pagination-bar">
            <span style={{ fontSize: 13, color: 'var(--c-text-2)' }}>
              显示第 {(safePage - 1) * PAGE_SIZE + 1} –{' '}
              {Math.min(safePage * PAGE_SIZE, filtered.length)} 条，共 {filtered.length} 章
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="secondary-btn"
                style={{ minHeight: 34 }}
                disabled={safePage <= 1}
                onClick={() => {
                  setPage(safePage - 1)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              >
                <ChevronLeft size={15} />
                <span>上一页</span>
              </button>
              <span className="mono" style={{ fontSize: 13, fontWeight: 600 }}>
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                className="secondary-btn"
                style={{ minHeight: 34 }}
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage(safePage + 1)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              >
                <span>下一页</span>
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
