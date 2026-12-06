import {
  AlertTriangle,
  BookmarkCheck,
  Compass,
  Flag,
  GitBranch,
  MapPin,
  Pin,
  Sparkles,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { TIMELINE_NODES } from '../data/timeline'
import type { PinnedNote, RegionTag, TimelineNode } from '../types/codex'

const PHASES: ('全部' | TimelineNode['phase'])[] = [
  '全部',
  '远古纪元',
  '东荒崛起',
  '北域中州',
  '星海古路',
  '帝路终战',
]

const REGION_FILTERS: RegionTag[] = [
  '东荒南域',
  '东荒北域',
  '东荒中域',
  '中州',
  '北原',
  '西漠',
  '南岭',
  '地球',
  '紫微古星',
  '永恒星域',
  '星空古路',
  '生命禁区',
]

interface TimelineViewProps {
  currentAnchorId: string
  onSetAnchor: (nodeId: string) => void
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
  initialRegion?: RegionTag
}

export function TimelineView({
  currentAnchorId,
  onSetAnchor,
  onTogglePin,
  isPinned,
  initialRegion,
}: TimelineViewProps) {
  const [viewMode, setViewMode] = useState<'dual' | 'region'>('dual')
  const [selectedPhase, setSelectedPhase] = useState<'全部' | TimelineNode['phase']>('全部')
  const [selectedRegion, setSelectedRegion] = useState<RegionTag>(initialRegion ?? '中州')

  const filteredDual = useMemo(() => {
    if (selectedPhase === '全部') return TIMELINE_NODES
    return TIMELINE_NODES.filter((n) => n.phase === selectedPhase)
  }, [selectedPhase])

  const regionTimeline = useMemo(() => {
    return TIMELINE_NODES.filter(
      (n) =>
        n.yeFanLocation === selectedRegion ||
        n.relatedRegions.includes(selectedRegion) ||
        n.parallelEvents.some((p) => p.region === selectedRegion),
    )
  }, [selectedRegion])

  const scrollToCard = (id: string) => {
    const el = document.getElementById(`timeline-${id}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">《遮天》全书双轨时间线 &amp; 同期大势对照</h1>
        <p className="page-subtitle">
          专为同人创作设计：左轨紧跟叶凡主线、精确章节与年龄修为；右轨同步展开北斗五域与星海各地平行大势。
          若你的主角<strong>不跟叶凡走</strong>，切换「按地域看时间线」即可一键提取该地域全周期事件！
        </p>
      </header>

      <div className="toolbar-row">
        <div className="segmented" role="tablist" aria-label="时间线视图切换">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'dual'}
            className={`seg-btn ${viewMode === 'dual' ? 'active' : ''}`}
            onClick={() => setViewMode('dual')}
          >
            <GitBranch size={15} />
            <span>全书双轨视图（主线 × 大势）</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'region'}
            className={`seg-btn ${viewMode === 'region' ? 'active' : ''}`}
            onClick={() => setViewMode('region')}
          >
            <MapPin size={15} />
            <span>按地域看时间线（不跟主角走专用）</span>
          </button>
        </div>

        {viewMode === 'dual' && (
          <div className="pill-group" role="group" aria-label="按阶段筛选">
            {PHASES.map((phase) => (
              <button
                key={phase}
                type="button"
                className={`pill-btn ${selectedPhase === phase ? 'active' : ''}`}
                onClick={() => setSelectedPhase(phase)}
              >
                {phase}
              </button>
            ))}
          </div>
        )}
      </div>

      {viewMode === 'dual' ? (
        <>
          <div className="timeline-jump-strip" aria-label="快速定位节点">
            {filteredDual.map((node) => {
              const isCur = node.id === currentAnchorId
              return (
                <button
                  key={node.id}
                  type="button"
                  className={`jump-chip ${isCur ? 'current-anchor' : ''}`}
                  onClick={() => scrollToCard(node.id)}
                >
                  <span className="mono">{String(node.order).padStart(2, '0')}</span>
                  <span>{node.title.split('：')[0]}</span>
                </button>
              )
            })}
          </div>

          <div className="timeline-stack">
            {filteredDual.map((node) => {
              const isAnchor = node.id === currentAnchorId
              const pinId = `tl-${node.id}`
              const pinned = isPinned(pinId)
              return (
                <article
                  key={node.id}
                  id={`timeline-${node.id}`}
                  className={`timeline-card ${isAnchor ? 'is-anchor' : ''}`}
                >
                  <div className="timeline-card-top">
                    <div className="timeline-head-row">
                      <div className="timeline-title-wrap">
                        <span className="timeline-index">
                          {String(node.order).padStart(2, '0')}
                        </span>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <h2 className="card-title">{node.title}</h2>
                            <span className="tag tag-accent">{node.phase}</span>
                            {isAnchor && (
                              <span className="tag tag-jade">
                                <BookmarkCheck size={12} />
                                当前写作进度
                              </span>
                            )}
                          </div>
                          <div className="card-meta mono">
                            {node.chapterRange} · {node.timeAnchor}
                          </div>
                        </div>
                      </div>

                      <div className="timeline-actions">
                        <button
                          type="button"
                          className={`pin-btn ${isAnchor ? 'pinned' : ''}`}
                          onClick={() => onSetAnchor(node.id)}
                        >
                          <Flag size={13} />
                          <span>{isAnchor ? '已设为当前进度' : '设为当前写作进度'}</span>
                        </button>
                        <button
                          type="button"
                          className={`pin-btn ${pinned ? 'pinned' : ''}`}
                          onClick={() =>
                            onTogglePin({
                              id: pinId,
                              sourceModule: 'timeline',
                              title: node.title,
                              subtitle: `${node.chapterRange} | 叶凡：${node.yeFanLocation} · ${node.yeFanRealm}`,
                              snippet: `${node.summary} 可切入机缘：${node.opportunities[0] ?? ''}`,
                            })
                          }
                        >
                          <Pin size={13} />
                          <span>{pinned ? '已钉选' : '钉到写作板'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="timeline-kpi-grid">
                      <div className="kpi-item">
                        <span className="kpi-label">叶凡所在地点</span>
                        <span className="kpi-val">{node.yeFanLocation}</span>
                      </div>
                      <div className="kpi-item">
                        <span className="kpi-label">叶凡年龄锚点</span>
                        <span className="kpi-val tabular">{node.yeFanAge}</span>
                      </div>
                      <div className="kpi-item">
                        <span className="kpi-label">叶凡修为推进</span>
                        <span className="kpi-val">{node.yeFanRealm}</span>
                      </div>
                      <div className="kpi-item">
                        <span className="kpi-label">本阶段天下战力天花板</span>
                        <span className="kpi-val">{node.worldPowerCeiling}</span>
                      </div>
                    </div>

                    <p className="timeline-summary">{node.summary}</p>
                  </div>

                  <div className="dual-track">
                    <div className="track-col">
                      <div className="track-label">
                        <Compass size={15} color="var(--c-accent)" />
                        <span>原著主线 · 叶凡动向与关键事件</span>
                      </div>
                      <ul className="bullet-list">
                        {node.mainEvents.map((ev, i) => (
                          <li key={i}>{ev}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="track-col">
                      <div className="track-label">
                        <MapPin size={15} color="var(--c-jade)" />
                        <span>同期天下大势 · 各地平行暗线（不跟主角走必看）</span>
                      </div>
                      <div className="parallel-list">
                        {node.parallelEvents.map((pe, idx) => (
                          <div key={idx} className="parallel-item">
                            <div className="parallel-item-head">
                              <span className="parallel-item-title">{pe.title}</span>
                              <span className="tag tag-jade">{pe.region}</span>
                            </div>
                            <p className="parallel-item-desc">{pe.detail}</p>
                            {pe.keyFigures.length > 0 && (
                              <div
                                style={{
                                  marginTop: 6,
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: 4,
                                }}
                              >
                                {pe.keyFigures.map((kf) => (
                                  <span key={kf} className="tag">
                                    {kf}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="timeline-advisory">
                    <div className="advisory-box loot">
                      <div className="advisory-title">
                        <Sparkles size={14} />
                        <span>同人可切入机缘 &amp; 破局窗口</span>
                      </div>
                      <ul className="bullet-list">
                        {node.opportunities.map((op, i) => (
                          <li key={i}>{op}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="advisory-box warning">
                      <div className="advisory-title">
                        <AlertTriangle size={14} />
                        <span>蝴蝶效应与设定排雷预警</span>
                      </div>
                      <ul className="bullet-list">
                        {node.butterflyWarnings.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </>
      ) : (
        <div>
          <div className="region-banner">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: 15 }}>
                选择你主角所在的地域，查看该地域随原著时间推移发生的全部大事：
              </strong>
              <span className="tag tag-accent">
                当前聚焦：{selectedRegion}（命中 {regionTimeline.length} 个阶段）
              </span>
            </div>
            <div className="pill-group">
              {REGION_FILTERS.map((region) => (
                <button
                  key={region}
                  type="button"
                  className={`pill-btn ${selectedRegion === region ? 'active' : ''}`}
                  onClick={() => setSelectedRegion(region)}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          <div className="timeline-stack">
            {regionTimeline.map((node) => {
              const localParallels = node.parallelEvents.filter(
                (p) => p.region === selectedRegion,
              )
              const yeFanHere = node.yeFanLocation === selectedRegion
              return (
                <article key={node.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="timeline-index">
                          {String(node.order).padStart(2, '0')}
                        </span>
                        <h3 className="card-title">{node.title}</h3>
                        {yeFanHere ? (
                          <span className="tag tag-accent">此时叶凡就在 {selectedRegion}</span>
                        ) : (
                          <span className="tag">
                            同期参照：叶凡正在【{node.yeFanLocation}】· {node.yeFanRealm}
                          </span>
                        )}
                      </div>
                      <div className="card-meta mono">
                        {node.chapterRange} · {node.timeAnchor} · 战力天花板：{node.worldPowerCeiling}
                      </div>
                    </div>
                  </div>

                  {localParallels.length > 0 && (
                    <div style={{ marginBottom: 14 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: 'var(--c-jade)',
                          marginBottom: 8,
                        }}
                      >
                        【{selectedRegion}】本地同期大势与暗线
                      </div>
                      <div className="parallel-list">
                        {localParallels.map((pe, idx) => (
                          <div key={idx} className="parallel-item">
                            <div className="parallel-item-title">{pe.title}</div>
                            <p className="parallel-item-desc" style={{ marginTop: 4 }}>
                              {pe.detail}
                            </p>
                            <div style={{ marginTop: 6, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                              {pe.keyFigures.map((kf) => (
                                <span key={kf} className="tag">
                                  {kf}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {yeFanHere && (
                    <div style={{ marginBottom: 14 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: 'var(--c-accent)',
                          marginBottom: 8,
                        }}
                      >
                        此时叶凡在【{selectedRegion}】触发的主线大事件
                      </div>
                      <ul className="bullet-list">
                        {node.mainEvents.map((ev, i) => (
                          <li key={i}>{ev}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="advisory-box loot">
                    <div className="advisory-title">
                      <Sparkles size={14} />
                      <span>本阶段切入提示</span>
                    </div>
                    <ul className="bullet-list">
                      {node.opportunities.map((op, i) => (
                        <li key={i}>{op}</li>
                      ))}
                    </ul>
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
