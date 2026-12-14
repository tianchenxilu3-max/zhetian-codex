import {
  BookOpenCheck,
  Compass,
  Gem,
  HeartHandshake,
  Pin,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { CHAPTER_ARCS } from '../data/chapterIndex'
import { REGRET_FIXES, SNATCH_LOOTS, STONE_GAMBLING_RECORDS } from '../data/godView'
import type { PinnedNote, RegretFixEntry, SnatchLootEntry } from '../types/codex'
import { ChapterLinkText } from './ChapterLinkText'

type GodViewTab = 'regrets' | 'loots' | 'gambling' | 'chapters'

interface GodViewViewProps {
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
  onOpenChapter: (seq: number, highlight?: string) => void
}

export function GodViewView({ onTogglePin, isPinned, onOpenChapter }: GodViewViewProps) {
  const [tab, setTab] = useState<GodViewTab>('regrets')
  const [regretCat, setRegretCat] = useState<'全部' | RegretFixEntry['category']>('全部')
  const [conflictFilter, setConflictFilter] = useState<
    '全部' | SnatchLootEntry['conflictLevel']
  >('全部')
  const [kw, setKw] = useState('')

  const q = kw.trim().toLowerCase()

  const filteredRegrets = useMemo(() => {
    return REGRET_FIXES.filter((r) => {
      if (regretCat !== '全部' && r.category !== regretCat) return false
      if (!q) return true
      return (
        r.title.toLowerCase().includes(q) ||
        r.targetCharacters.toLowerCase().includes(q) ||
        r.canonChapter.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.canonTragedy.toLowerCase().includes(q) ||
        r.rescuePlan.toLowerCase().includes(q)
      )
    })
  }, [regretCat, q])

  const filteredLoots = useMemo(() => {
    return SNATCH_LOOTS.filter((l) => {
      if (conflictFilter !== '全部' && l.conflictLevel !== conflictFilter) return false
      if (!q) return true
      return (
        l.name.toLowerCase().includes(q) ||
        l.canonChapter.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.exactPlace.toLowerCase().includes(q) ||
        l.originalStatus.toLowerCase().includes(q) ||
        l.godViewStrategy.toLowerCase().includes(q)
      )
    })
  }, [conflictFilter, q])

  const filteredGambling = useMemo(() => {
    if (!q) return STONE_GAMBLING_RECORDS
    return STONE_GAMBLING_RECORDS.filter(
      (g) =>
        g.stoneGarden.toLowerCase().includes(q) ||
        g.canonChapter.toLowerCase().includes(q) ||
        g.stoneAppearance.toLowerCase().includes(q) ||
        g.cutResult.toLowerCase().includes(q) ||
        g.fanficUse.toLowerCase().includes(q),
    )
  }, [q])

  const filteredArcs = useMemo(() => {
    if (!q) return CHAPTER_ARCS
    return CHAPTER_ARCS.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.chapterRange.toLowerCase().includes(q) ||
        a.mainRegion.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.exactAnchors.some((x) => x.toLowerCase().includes(q)) ||
        a.debutCharacters.some((x) => x.toLowerCase().includes(q)) ||
        a.debutHeroines.some((x) => x.toLowerCase().includes(q)) ||
        a.keyTreasuresAndArts.some((x) => x.toLowerCase().includes(q)),
    )
  }, [q])

  const getConflictClass = (level: SnatchLootEntry['conflictLevel']) => {
    if (level.startsWith('完全无主')) return 'tag-jade'
    if (level.startsWith('抢反派')) return 'tag-accent'
    if (level.startsWith('共享')) return 'tag-jade'
    return 'tag-danger'
  }

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">上帝视角 · 遗憾救赎、先手截胡、赌石与 1822 章精准查证</h1>
        <p className="page-subtitle">
          专为同人作者核心爽点打造：<strong>{REGRET_FIXES.length} 条全书意难平救赎方案</strong>（救红颜/救神王/救盖九幽）、<strong>{SNATCH_LOOTS.length} 处先手截胡无主宝物</strong>（标清是否坑叶凡）、<strong>{STONE_GAMBLING_RECORDS.length} 场圣城赌石原著切石实录</strong>，以及 <strong>{CHAPTER_ARCS.length} 卷 1–1822 章精确章回目录索引</strong>，随时对照原文不胡编！
        </p>
      </header>

      <div className="toolbar-row">
        <div className="pill-group" role="tablist">
          <button
            type="button"
            className={`pill-btn ${tab === 'regrets' ? 'active' : ''}`}
            onClick={() => setTab('regrets')}
          >
            <HeartHandshake size={15} />
            <span>意难平遗憾救赎 ({REGRET_FIXES.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'loots' ? 'active' : ''}`}
            onClick={() => setTab('loots')}
          >
            <Compass size={15} />
            <span>先手截胡无主宝物 ({SNATCH_LOOTS.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'gambling' ? 'active' : ''}`}
            onClick={() => setTab('gambling')}
          >
            <Gem size={15} />
            <span>圣城赌石原著切石 ({STONE_GAMBLING_RECORDS.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'chapters' ? 'active' : ''}`}
            onClick={() => setTab('chapters')}
          >
            <BookOpenCheck size={15} />
            <span>1822 章精准目录 ({CHAPTER_ARCS.length} 卷)</span>
          </button>
        </div>

        <div className="search-field-wrap">
          <Search size={15} />
          <input
            type="text"
            className="inline-input"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            placeholder="搜章回、人物、宝物或石坊…"
          />
        </div>
      </div>

      {tab === 'regrets' && (
        <div>
          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="pill-group">
              {(
                ['全部', '红颜意难平（必救女主）', '英烈与挚友意难平', '故人与宿命遗憾'] as const
              ).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`pill-btn ${regretCat === c ? 'active' : ''}`}
                  style={{ minHeight: 32, padding: '4px 10px', fontSize: 12 }}
                  onClick={() => setRegretCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <span className="tag tag-accent">
              当前显示 {filteredRegrets.length} / {REGRET_FIXES.length} 条
            </span>
          </div>

          <div className="grid-2">
            {filteredRegrets.map((r) => {
              const pinId = `reg-${r.id}`
              const pinned = isPinned(pinId)
              const catClass = r.category.startsWith('红颜')
                ? 'tag-danger'
                : r.category.startsWith('英烈')
                  ? 'tag-accent'
                  : 'tag-jade'
              return (
                <article key={r.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <h3 className="card-title">{r.title}</h3>
                        <span className={`tag ${catClass}`}>{r.category}</span>
                        <span className="tag">{r.location}</span>
                      </div>
                      <div className="card-meta">
                        核心人物：{r.targetCharacters} · 原著章回：
                        <ChapterLinkText
                          text={r.canonChapter}
                          highlight={r.targetCharacters.split(/[（(&、]/)[0].trim()}
                          onOpenChapter={onOpenChapter}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'godview',
                          title: `救赎 · ${r.title}`,
                          subtitle: `${r.location} · ${r.canonChapter}`,
                          snippet: `介入窗：${r.bestInterventionWindow} 方案：${r.rescuePlan}`,
                        })
                      }
                    >
                      <Pin size={13} />
                    </button>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">原著遗憾</span>
                    <span className="kv-val">{r.canonTragedy}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">悲剧根源</span>
                    <span className="kv-val">{r.rootCause}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">黄金介入</span>
                    <span className="kv-val" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                      {r.bestInterventionWindow}
                    </span>
                  </div>

                  <div className="advisory-box loot" style={{ marginTop: 12 }}>
                    <div className="advisory-title">
                      <Sparkles size={14} />
                      <span>同人实操救赎方案</span>
                    </div>
                    <div style={{ fontSize: 12 }}>{r.rescuePlan}</div>
                  </div>

                  <div className="advisory-box warning" style={{ marginTop: 10 }}>
                    <div className="advisory-title">
                      <ShieldAlert size={14} />
                      <span>蝴蝶效应提醒</span>
                    </div>
                    <div style={{ fontSize: 12 }}>{r.butterflyWarning}</div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'loots' && (
        <div>
          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="pill-group">
              {(
                [
                  '全部',
                  '完全无主 · 闭眼先拿',
                  '抢反派的 · 爽感拉满',
                  '共享不冲突 · 不坑叶凡',
                  '高危截胡 · 须控因果',
                ] as const
              ).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  className={`pill-btn ${conflictFilter === lv ? 'active' : ''}`}
                  style={{ minHeight: 32, padding: '4px 10px', fontSize: 12 }}
                  onClick={() => setConflictFilter(lv)}
                >
                  {lv}
                </button>
              ))}
            </div>
            <span className="tag tag-accent">
              当前显示 {filteredLoots.length} / {SNATCH_LOOTS.length} 处机缘
            </span>
          </div>

          <div className="grid-2">
            {filteredLoots.map((l) => {
              const pinId = `loot-${l.id}`
              const pinned = isPinned(pinId)
              return (
                <article key={l.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <h3 className="card-title">{l.name}</h3>
                        <span className={`tag ${getConflictClass(l.conflictLevel)}`}>
                          {l.conflictLevel}
                        </span>
                        <span className="tag">{l.location}</span>
                      </div>
                      <div className="card-meta mono">
                        原著章回：
                        <ChapterLinkText
                          text={l.canonChapter}
                          highlight={l.name.split(/[（(·]/)[0].trim()}
                          onOpenChapter={onOpenChapter}
                        />{' '}
                        · 类型：{l.category}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'godview',
                          title: `先手截胡 · ${l.name}`,
                          subtitle: `${l.canonChapter} · ${l.location}（${l.conflictLevel}）`,
                          snippet: `坐标：${l.exactPlace} 策略：${l.godViewStrategy}`,
                        })
                      }
                    >
                      <Pin size={13} />
                    </button>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">精准坐标</span>
                    <span className="kv-val" style={{ fontWeight: 600, color: 'var(--c-text)' }}>
                      {l.exactPlace}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">原著现状</span>
                    <span className="kv-val">{l.originalStatus}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">最低门槛</span>
                    <span className="kv-val" style={{ color: 'var(--c-accent)' }}>
                      {l.minRequirement}
                    </span>
                  </div>

                  <div className="advisory-box loot" style={{ marginTop: 12 }}>
                    <div className="advisory-title">
                      <Sparkles size={14} />
                      <span>上帝视角最优拿法</span>
                    </div>
                    <div style={{ fontSize: 12 }}>{l.godViewStrategy}</div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'gambling' && (
        <div>
          <div className="card" style={{ marginBottom: 16, background: 'var(--c-surface-2)' }}>
            <strong style={{ fontSize: 13, color: 'var(--c-accent)' }}>
              圣城赌石原著考据提示：
            </strong>
            <span style={{ fontSize: 13, color: 'var(--c-text-2)' }}>
              叶凡赌石主线分为两波——<strong>第一波初探热身（第 198–205 章）</strong>与<strong>第二波源天师大横扫（第 329–374 章，切出人元果、九窍石人龙纹黑金剑、仙玲珑、太古神蚕、摇光天字号麒麟种子）</strong>。下面 14 条全部对照原著，写先手截胡赌石直接按表抄！
            </span>
          </div>

          <div className="grid-2">
            {filteredGambling.map((g) => {
              const pinId = `gmb-${g.id}`
              const pinned = isPinned(pinId)
              return (
                <article key={g.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <h3 className="card-title">{g.stoneGarden}</h3>
                        <ChapterLinkText
                          text={g.canonChapter}
                          highlight={g.cutResult.slice(0, 4)}
                          onOpenChapter={onOpenChapter}
                        />
                      </div>
                      <div className="card-meta">原著归属：{g.canonWinner}</div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'godview',
                          title: `赌石 · ${g.cutResult.slice(0, 18)}`,
                          subtitle: `${g.stoneGarden} · ${g.canonChapter}`,
                          snippet: `外貌：${g.stoneAppearance} 策略：${g.fanficUse}`,
                        })
                      }
                    >
                      <Pin size={13} />
                    </button>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">奇石外貌</span>
                    <span className="kv-val">{g.stoneAppearance}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">切出至宝</span>
                    <span className="kv-val" style={{ fontWeight: 700, color: 'var(--c-accent)' }}>
                      {g.cutResult}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">买价估值</span>
                    <span className="kv-val mono">
                      买价：{g.buyPrice} → 实值：{g.trueValue}
                    </span>
                  </div>
                  <div className="advisory-box loot" style={{ marginTop: 10 }}>
                    <div className="advisory-title">同人先手怎么写？</div>
                    <div style={{ fontSize: 12 }}>{g.fanficUse}</div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'chapters' && (
        <div>
          <div className="advisory-box warning" style={{ marginBottom: 16 }}>
            <div className="advisory-title">
              查证防错说明（基于起点 / 努努 1821–1822 章标准正文目录）
            </div>
            <div style={{ fontSize: 12 }}>
              因部分阅读 App 存在合并番外或拆分章回，个别段落前后可能顺延 ±15 章，故每一卷均附带<strong>精确原著章名锚点</strong>（如《安妙依》《人元果》《切出一个麒麟种子》《姜太虚复生》），写作时按章名去原文核对一秒直达，绝不凭记忆瞎编！
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {filteredArcs.map((arc) => {
              const pinId = `arc-${arc.id}`
              const pinned = isPinned(pinId)
              return (
                <article key={arc.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="tag tag-accent mono">{arc.chapterRange}</span>
                        <h3 className="card-title">{arc.title}</h3>
                        <span className="tag tag-jade">{arc.mainRegion}</span>
                      </div>
                      <div className="card-meta">
                        叶凡修为：{arc.yeFanRealm} · 年龄参考：{arc.yeFanAge}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'godview',
                          title: `${arc.chapterRange} · ${arc.title}`,
                          subtitle: `${arc.mainRegion} | ${arc.yeFanRealm}`,
                          snippet: arc.exactAnchors.join('；'),
                        })
                      }
                    >
                      <Pin size={13} />
                    </button>
                  </div>

                  <p style={{ fontSize: 13, color: 'var(--c-text-2)', marginBottom: 10 }}>
                    {arc.summary}
                  </p>

                  <div className="kv-row">
                    <span className="kv-label">精确章回</span>
                    <span className="kv-val">
                      <ul style={{ margin: 0, paddingLeft: 16 }}>
                        {arc.exactAnchors.map((anc) => (
                          <li key={anc} style={{ marginBottom: 3 }}>
                            <ChapterLinkText text={anc} onOpenChapter={onOpenChapter} />
                          </li>
                        ))}
                      </ul>
                    </span>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">初登红颜</span>
                    <span className="kv-val" style={{ color: 'var(--c-danger)', fontWeight: 600 }}>
                      {arc.debutHeroines.join(' · ')}
                    </span>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">初登角色</span>
                    <span className="kv-val">{arc.debutCharacters.join(' · ')}</span>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">出世宝术</span>
                    <span className="kv-val" style={{ color: 'var(--c-accent)' }}>
                      {arc.keyTreasuresAndArts.join(' · ')}
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
