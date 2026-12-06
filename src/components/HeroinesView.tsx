import { Heart, Pin, Search, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { HEROINES } from '../data/heroines'
import type { HeroineEntry, PinnedNote, RegionTag } from '../types/codex'

const ROUTE_FILTERS: ('全部' | HeroineEntry['routeType'])[] = [
  '全部',
  '感情空白 · 强推女主',
  '意难平必救 · 高人气',
  '改命/敌转友 · 戏剧张力',
  '原著官配/高因果 · 慎衡',
  '殿堂大帝 · 极高门槛',
]

const REGION_FILTERS: ('全部' | RegionTag)[] = [
  '全部',
  '地球',
  '东荒南域',
  '东荒北域',
  '东荒中域',
  '中州',
  '北原',
  '南岭',
  '紫微古星',
  '永恒星域',
  '星空古路',
  '生命禁区',
  '宇宙全局',
]

interface HeroinesViewProps {
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
  onToggleHarem: (heroine: HeroineEntry) => void
  isInHarem: (heroineId: string) => boolean
  haremCount: number
}

export function HeroinesView({
  onTogglePin,
  isPinned,
  onToggleHarem,
  isInHarem,
  haremCount,
}: HeroinesViewProps) {
  const [routeFilter, setRouteFilter] = useState<'全部' | HeroineEntry['routeType']>('全部')
  const [regionFilter, setRegionFilter] = useState<'全部' | RegionTag>('全部')
  const [kw, setKw] = useState('')

  const filtered = useMemo(() => {
    const q = kw.trim().toLowerCase()
    return HEROINES.filter((h) => {
      if (routeFilter !== '全部' && h.routeType !== routeFilter) return false
      if (regionFilter !== '全部' && h.region !== regionFilter) return false
      if (!q) return true
      return (
        h.name.toLowerCase().includes(q) ||
        h.title.toLowerCase().includes(q) ||
        h.faction.toLowerCase().includes(q) ||
        h.personalityTags.some((t) => t.toLowerCase().includes(q)) ||
        h.physiqueAndDowry.toLowerCase().includes(q) ||
        h.appearanceKeywords.toLowerCase().includes(q)
      )
    })
  }, [routeFilter, regionFilter, kw])

  const getRouteTagClass = (route: HeroineEntry['routeType']) => {
    if (route.startsWith('感情空白')) return 'tag-jade'
    if (route.startsWith('意难平')) return 'tag-danger'
    if (route.startsWith('改命')) return 'tag-accent'
    return ''
  }

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">
          红颜与后宫专库（{HEROINES.length} 组独立建档 · 覆盖 50+ 位知名女角）
        </h1>
        <p className="page-subtitle">
          专为后宫流同人作者全面扩充：涵盖东荒圣女、世家明珠、中州皇女、太古皇女、域外神女与女帝至尊（补齐瑶池王母、青诗仙子、梵仙、道一、蓝魔古琳、万初/大衍/天璇/北原冰神宫圣女、不死天后、叶倾仙等全线女角）。每张档案均附外貌词库、嫁妆资源、攻略破局点与修罗场定位。
        </p>
      </header>

      <div className="card" style={{ marginBottom: 20, background: 'var(--c-surface-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ fontSize: 13, color: 'var(--c-text-2)' }}>
            <strong style={{ color: 'var(--c-accent)' }}>后宫流黄金配置推荐：</strong>
            前期南域收【秦瑶 + 薇薇 + 颜如玉 + 姚曦 + 万初/大衍圣女】→ 北域圣城收【安妙依 + 紫霞（先天道胎）+ 瑶池圣女/女圣灵 + 姜采萱/姬碧月】→ 中州北原收【夏九幽 + 夏一琳 + 齐祸水 + 青诗仙子】→ 太古星海收【火麟儿 + 神蚕公主 + 万龙龙女 + 伊轻舞 + 梵仙】！
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="tag">
              当前显示 {filtered.length} / {HEROINES.length} 组
            </span>
            <span className="tag tag-danger">写作板已收：{haremCount} 位红颜</span>
          </div>
        </div>
      </div>

      <div className="toolbar-row" style={{ marginBottom: 12 }}>
        <div className="pill-group" role="tablist" aria-label="按攻略档位筛选">
          {ROUTE_FILTERS.map((r) => (
            <button
              key={r}
              type="button"
              className={`pill-btn ${routeFilter === r ? 'active' : ''}`}
              onClick={() => setRouteFilter(r)}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="search-field-wrap">
          <Search size={15} />
          <input
            type="text"
            className="inline-input"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            placeholder="搜名字、御姐、清冷、先天道胎、妖族…"
          />
        </div>
      </div>

      <div className="toolbar-row">
        <div className="pill-group" aria-label="按出现地域筛选">
          <span style={{ fontSize: 12, color: 'var(--c-text-3)', alignSelf: 'center', marginRight: 4 }}>
            按地域定位：
          </span>
          {REGION_FILTERS.map((reg) => (
            <button
              key={reg}
              type="button"
              className={`pill-btn ${regionFilter === reg ? 'active' : ''}`}
              style={{ minHeight: 30, padding: '3px 10px', fontSize: 12 }}
              onClick={() => setRegionFilter(reg)}
            >
              {reg}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">未找到符合条件的红颜档案，请放宽地域或关键词筛选。</div>
      ) : (
        <div className="grid-2">
          {filtered.map((h) => {
            const added = isInHarem(h.id)
            const pinId = `hr-${h.id}`
            const pinned = isPinned(pinId)
            return (
              <article key={h.id} className="card">
                <div className="card-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <h3 className="card-title">{h.name}</h3>
                      <span className={`tag ${getRouteTagClass(h.routeType)}`}>{h.routeType}</span>
                      <span className="tag tag-accent">{h.region}</span>
                    </div>
                    <div className="card-meta">
                      {h.title} · {h.faction} · 初登场：{h.firstAppear}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className={`harem-btn ${added ? 'added' : ''}`}
                      onClick={() => onToggleHarem(h)}
                    >
                      <Heart size={13} fill={added ? 'currentColor' : 'none'} />
                      <span>{added ? '已入规划' : '收入后宫'}</span>
                    </button>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'heroines',
                          title: `红颜 · ${h.name}（${h.region}）`,
                          subtitle: `${h.routeType} | ${h.firstAppear}`,
                          snippet: `嫁妆：${h.physiqueAndDowry} 攻略切入点：${h.conquestHook}`,
                        })
                      }
                      aria-label={`钉选 ${h.name}`}
                    >
                      <Pin size={13} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  {h.personalityTags.map((pt) => (
                    <span key={pt} className="tag">
                      {pt}
                    </span>
                  ))}
                </div>

                <div className="kv-row">
                  <span className="kv-label">外貌词库</span>
                  <span className="kv-val">{h.appearanceKeywords}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">体质嫁妆</span>
                  <span className="kv-val" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                    {h.physiqueAndDowry}
                  </span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">原著结局</span>
                  <span className="kv-val">{h.canonFate}</span>
                </div>

                <div className="advisory-box loot" style={{ marginTop: 12 }}>
                  <div className="advisory-title">
                    <Sparkles size={14} />
                    <span>最佳攻略切入点</span>
                  </div>
                  <div style={{ fontSize: 12 }}>{h.conquestHook}</div>
                </div>

                <div
                  style={{
                    marginTop: 10,
                    padding: '8px 12px',
                    borderRadius: 'var(--r-sm)',
                    background: 'var(--c-surface-2)',
                    fontSize: 12,
                    color: 'var(--c-text-2)',
                  }}
                >
                  <strong style={{ color: 'var(--c-text)' }}>后宫定位与互动：</strong>
                  {h.haremChemistry}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
