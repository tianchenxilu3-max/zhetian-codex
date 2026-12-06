import {
  AlertOctagon,
  Compass,
  Globe,
  Heart,
  MapPin,
  Pin,
  RotateCcw,
  Route,
  Shield,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { FACTIONS, FORBIDDEN_ZONES, STAR_DOMAINS } from '../data/geography'
import { BEIDOU_LANDMARKS, STAR_MAP_NODES } from '../data/maps'
import type { MapLandmark, PinnedNote, RegionTag, StarMapNode } from '../types/codex'

interface GeographyViewProps {
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
}

export function GeographyView({ onTogglePin, isPinned }: GeographyViewProps) {
  const [mapMode, setMapMode] = useState<'beidou' | 'universe'>('beidou')
  const [selectedRegion, setSelectedRegion] = useState<'全部' | RegionTag>('全部')
  const [sectionTab, setSectionTab] = useState<'factions' | 'zones' | 'domains'>('factions')

  // 北斗交互地图状态：缩放、拖拽平移、图层开关、当前选中地标
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const draggingRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null,
  )
  const [showYeFanRoute, setShowYeFanRoute] = useState(true)
  const [layerFilter, setLayerFilter] = useState<'all' | MapLandmark['layer']>('all')
  const [activeLandmark, setActiveLandmark] = useState<MapLandmark>(BEIDOU_LANDMARKS[10] ?? BEIDOU_LANDMARKS[0])
  const [activeStar, setActiveStar] = useState<StarMapNode>(STAR_MAP_NODES[2] ?? STAR_MAP_NODES[0])

  const visibleLandmarks = useMemo(() => {
    if (layerFilter === 'all') return BEIDOU_LANDMARKS
    return BEIDOU_LANDMARKS.filter((lm) => lm.layer === layerFilter)
  }, [layerFilter])

  const yeFanRoutePoints = useMemo(() => {
    return BEIDOU_LANDMARKS.filter((lm) => typeof lm.yeFanStep === 'number')
      .sort((a, b) => (a.yeFanStep ?? 0) - (b.yeFanStep ?? 0))
      .map((lm) => `${lm.x},${lm.y}`)
      .join(' ')
  }, [])

  const filteredFactions = useMemo(() => {
    if (selectedRegion === '全部') return FACTIONS
    return FACTIONS.filter((f) => f.region === selectedRegion)
  }, [selectedRegion])

  const filteredZones = useMemo(() => {
    if (selectedRegion === '全部') return FORBIDDEN_ZONES
    return FORBIDDEN_ZONES.filter((z) => z.location.includes(selectedRegion.replace('东荒', '')))
  }, [selectedRegion])

  const getPinColor = (layer: MapLandmark['layer']) => {
    if (layer === 'forbidden') return 'var(--c-danger)'
    if (layer === 'loot') return 'var(--c-accent)'
    if (layer === 'heroine') return '#c24d78'
    return 'var(--c-jade)'
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true)
    draggingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    const dx = e.clientX - draggingRef.current.startX
    const dy = e.clientY - draggingRef.current.startY
    setPan({ x: draggingRef.current.origX + dx, y: draggingRef.current.origY + dy })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    draggingRef.current = null
  }

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">可交互北斗全图、宇宙星海图与势力禁区志</h1>
        <p className="page-subtitle">
          支持<strong>缩放、拖拽漫游、按图层筛选（宗门 / 七大禁区 / 机缘九秘 / 红颜出没）及开启「叶凡足迹连线」</strong>。点击地图上任意圆点地标或生命古星，右侧即刻弹出该地的宝物、红颜、危险度与横渡耗时！
        </p>
      </header>

      <div className="toolbar-row">
        <div className="segmented" role="tablist" aria-label="地图模式切换">
          <button
            type="button"
            className={`seg-btn ${mapMode === 'beidou' ? 'active' : ''}`}
            onClick={() => setMapMode('beidou')}
          >
            <Compass size={15} />
            <span>北斗葬帝星 · 交互地形地标图（20 核心坐标）</span>
          </button>
          <button
            type="button"
            className={`seg-btn ${mapMode === 'universe' ? 'active' : ''}`}
            onClick={() => setMapMode('universe')}
          >
            <Globe size={15} />
            <span>遮天宇宙 · 星空古路与七大古星图</span>
          </button>
        </div>
      </div>

      {mapMode === 'beidou' ? (
        <div className="map-stage-wrap">
          <div className="interactive-map-shell">
            <div className="map-toolbar">
              <div className="pill-group">
                {(
                  [
                    ['all', '全部地标'],
                    ['sect', '宗门势力'],
                    ['forbidden', '生命禁区'],
                    ['loot', '九秘与机缘'],
                    ['heroine', '红颜高密区'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`pill-btn ${layerFilter === key ? 'active' : ''}`}
                    style={{ minHeight: 30, padding: '3px 10px', fontSize: 12 }}
                    onClick={() => setLayerFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`pill-btn ${showYeFanRoute ? 'active' : ''}`}
                style={{ minHeight: 30, padding: '3px 10px', fontSize: 12 }}
                onClick={() => setShowYeFanRoute((v) => !v)}
              >
                <Route size={13} />
                <span>{showYeFanRoute ? '隐藏叶凡足迹' : '显示叶凡足迹 (1→10)'}</span>
              </button>
            </div>

            <div
              className="map-canvas-box"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <svg
                viewBox="0 0 760 530"
                style={{
                  width: '100%',
                  height: '100%',
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                  transition: isDragging ? 'none' : 'transform 0.16s ease',
                }}
                role="img"
                aria-label="北斗五域交互式地标地图"
              >
                {/* 海洋背景网格 */}
                <defs>
                  <pattern id="gridPat" width="32" height="32" patternUnits="userSpaceOnUse">
                    <path
                      d="M 32 0 L 0 0 0 32"
                      fill="none"
                      stroke="var(--c-border)"
                      strokeWidth="0.6"
                      opacity="0.55"
                    />
                  </pattern>
                </defs>
                <rect width="760" height="530" fill="url(#gridPat)" />

                {/* 五大板块轮廓（柔和复古卷轴地块风格） */}
                {/* 北原 */}
                <path
                  d="M210,36 Q340,18 470,40 L452,144 L232,144 Z"
                  fill="var(--c-surface)"
                  stroke="var(--c-border-strong)"
                  strokeWidth="1.5"
                />
                <text x="242" y="64" fill="var(--c-text-3)" fontSize="13" fontWeight="700">
                  北原（万里冰原）
                </text>

                {/* 西漠 */}
                <path
                  d="M28,162 L196,158 L208,358 L38,350 Q16,250 28,162 Z"
                  fill="var(--c-surface)"
                  stroke="var(--c-border-strong)"
                  strokeWidth="1.5"
                />
                <text x="48" y="190" fill="var(--c-text-3)" fontSize="13" fontWeight="700">
                  西漠（佛国黄沙）
                </text>

                {/* 中州 */}
                <path
                  d="M222,160 L458,160 L468,364 L222,364 Z"
                  fill="var(--c-surface)"
                  stroke="var(--c-accent-border)"
                  strokeWidth="1.8"
                />
                <text x="240" y="186" fill="var(--c-accent)" fontSize="14" fontWeight="700">
                  中州（神朝龙脉核心）
                </text>

                {/* 南岭 */}
                <path
                  d="M222,384 L468,384 L452,498 Q340,514 238,494 Z"
                  fill="var(--c-surface)"
                  stroke="var(--c-border-strong)"
                  strokeWidth="1.5"
                />
                <text x="242" y="482" fill="var(--c-text-3)" fontSize="13" fontWeight="700">
                  南岭（十万大山 · 妖族蛮族）
                </text>

                {/* 东荒（北域 / 中域 / 南域 三分轮廓） */}
                <path
                  d="M488,38 L724,42 L736,192 L488,192 Z"
                  fill="var(--c-surface)"
                  stroke="var(--c-border-strong)"
                  strokeWidth="1.5"
                />
                <text x="502" y="62" fill="var(--c-text-3)" fontSize="12" fontWeight="700">
                  东荒 · 北域（赤土源矿）
                </text>

                <path
                  d="M488,200 L736,200 L736,316 L488,316 Z"
                  fill="var(--c-surface)"
                  stroke="var(--c-border-strong)"
                  strokeWidth="1.5"
                />
                <text x="502" y="304" fill="var(--c-text-3)" fontSize="12" fontWeight="700">
                  东荒 · 中域 / 西部禁区带
                </text>

                <path
                  d="M488,324 L736,324 L722,504 L492,498 Z"
                  fill="var(--c-surface)"
                  stroke="var(--c-accent-border)"
                  strokeWidth="1.6"
                />
                <text x="502" y="490" fill="var(--c-accent)" fontSize="12" fontWeight="700">
                  东荒 · 南域（开局主舞台）
                </text>

                {/* 叶凡足迹路线连线 */}
                {showYeFanRoute && (
                  <polyline
                    points={yeFanRoutePoints}
                    fill="none"
                    stroke="var(--c-accent)"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    opacity="0.72"
                  />
                )}

                {/* 可点击地标圆点 */}
                {visibleLandmarks.map((lm) => {
                  const isSel = activeLandmark.id === lm.id
                  const color = getPinColor(lm.layer)
                  return (
                    <g
                      key={lm.id}
                      style={{ cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation()
                        setActiveLandmark(lm)
                      }}
                    >
                      {isSel && (
                        <circle
                          cx={lm.x}
                          cy={lm.y}
                          r={14}
                          fill={color}
                          opacity="0.22"
                        />
                      )}
                      <circle
                        cx={lm.x}
                        cy={lm.y}
                        r={isSel ? 8.5 : 6.5}
                        fill={color}
                        stroke="var(--c-surface)"
                        strokeWidth="2"
                      />
                      {showYeFanRoute && lm.yeFanStep && (
                        <text
                          x={lm.x}
                          y={lm.y + 3.5}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="8.5"
                          fontWeight="700"
                        >
                          {lm.yeFanStep}
                        </text>
                      )}
                      <text
                        x={lm.x}
                        y={lm.y - 11}
                        textAnchor="middle"
                        fill={isSel ? color : 'var(--c-text)'}
                        fontSize={isSel ? '11.5' : '10.5'}
                        fontWeight={isSel ? '700' : '600'}
                      >
                        {lm.name.split('（')[0].split(' & ')[0]}
                      </text>
                    </g>
                  )
                })}
              </svg>

              <div className="map-zoom-controls">
                <button
                  type="button"
                  className="map-zoom-btn"
                  title="放大地图"
                  onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                >
                  <ZoomIn size={16} />
                </button>
                <button
                  type="button"
                  className="map-zoom-btn"
                  title="缩小地图"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                >
                  <ZoomOut size={16} />
                </button>
                <button
                  type="button"
                  className="map-zoom-btn"
                  title="重置视图"
                  onClick={() => {
                    setZoom(1)
                    setPan({ x: 0, y: 0 })
                  }}
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>

            <div className="map-legend">
              <span>
                <i className="legend-dot" style={{ background: 'var(--c-jade)' }} />
                宗门势力
              </span>
              <span>
                <i className="legend-dot" style={{ background: 'var(--c-danger)' }} />
                生命禁区
              </span>
              <span>
                <i className="legend-dot" style={{ background: 'var(--c-accent)' }} />
                九秘 / 宝地
              </span>
              <span>
                <i className="legend-dot" style={{ background: '#c24d78' }} />
                红颜高密区
              </span>
              <span style={{ marginLeft: 'auto', color: 'var(--c-text-3)' }}>
                提示：按住地图拖动漫游，点击圆点查看详情
              </span>
            </div>
          </div>

          <aside className="card">
            <div className="card-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className="tag tag-accent">{activeLandmark.region}</span>
                  {activeLandmark.yeFanStep && (
                    <span className="tag tag-jade">叶凡主线第 {activeLandmark.yeFanStep} 站</span>
                  )}
                </div>
                <h2 className="card-title" style={{ marginTop: 8 }}>
                  {activeLandmark.name}
                </h2>
                <div className="card-meta mono">活跃章节：{activeLandmark.chapters}</div>
              </div>
              <button
                type="button"
                className={`pin-btn ${isPinned(`lm-${activeLandmark.id}`) ? 'pinned' : ''}`}
                onClick={() =>
                  onTogglePin({
                    id: `lm-${activeLandmark.id}`,
                    sourceModule: 'geography',
                    title: `地标 · ${activeLandmark.name}`,
                    subtitle: `${activeLandmark.region} · ${activeLandmark.chapters}`,
                    snippet: `宝物：${activeLandmark.treasures} 附近红颜：${activeLandmark.heroinesNearby}`,
                  })
                }
              >
                <Pin size={13} />
                <span>{isPinned(`lm-${activeLandmark.id}`) ? '已钉选' : '钉选'}</span>
              </button>
            </div>

            <div className="kv-row">
              <span className="kv-label">危险等级</span>
              <span className="kv-val" style={{ color: 'var(--c-danger)', fontWeight: 600 }}>
                {activeLandmark.danger}
              </span>
            </div>
            <div className="kv-row">
              <span className="kv-label">地标概要</span>
              <span className="kv-val">{activeLandmark.highlights}</span>
            </div>
            <div className="kv-row">
              <span className="kv-label">机缘宝藏</span>
              <span className="kv-val" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                {activeLandmark.treasures}
              </span>
            </div>
            <div className="kv-row">
              <span className="kv-label">交通耗时</span>
              <span className="kv-val">{activeLandmark.travelNote}</span>
            </div>

            <div
              className="advisory-box"
              style={{
                marginTop: 14,
                background: 'var(--c-danger-soft)',
                borderColor: 'var(--c-danger-border)',
              }}
            >
              <div className="advisory-title" style={{ color: '#c24d78' }}>
                <Heart size={14} />
                <span>该地可遇红颜角色</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--c-text)' }}>
                {activeLandmark.heroinesNearby}
              </div>
            </div>

            <button
              type="button"
              className="secondary-btn"
              style={{ width: '100%', marginTop: 14 }}
              onClick={() => setSelectedRegion(activeLandmark.region)}
            >
              <MapPin size={14} />
              <span>联动筛选下方「{activeLandmark.region}」势力与禁区</span>
            </button>
          </aside>
        </div>
      ) : (
        <div className="map-stage-wrap">
          <div className="interactive-map-shell">
            <div className="map-toolbar">
              <strong style={{ fontSize: 13 }}>
                点击任意生命古星 / 古路节点，查看跨星系传送方式、宝物与红颜
              </strong>
            </div>
            <div className="map-canvas-box" style={{ height: 420, cursor: 'default' }}>
              <svg viewBox="0 0 920 420" style={{ width: '100%', height: '100%' }}>
                {/* 星轨连线 */}
                <path
                  d="M90,225 L205,125 L345,225 L485,115 L630,225 L810,225"
                  fill="none"
                  stroke="var(--c-accent)"
                  strokeWidth="2"
                  strokeDasharray="6 5"
                  opacity="0.7"
                />
                <path
                  d="M345,225 L495,335 L630,225"
                  fill="none"
                  stroke="var(--c-jade)"
                  strokeWidth="1.8"
                  strokeDasharray="5 5"
                  opacity="0.7"
                />
                <path
                  d="M90,225 Q360,365 630,225"
                  fill="none"
                  stroke="var(--c-border-strong)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />

                {STAR_MAP_NODES.map((sn) => {
                  const isSel = activeStar.id === sn.id
                  return (
                    <g
                      key={sn.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveStar(sn)}
                    >
                      {isSel && (
                        <circle
                          cx={sn.x}
                          cy={sn.y}
                          r={30}
                          fill="var(--c-accent)"
                          opacity="0.18"
                        />
                      )}
                      <circle
                        cx={sn.x}
                        cy={sn.y}
                        r={isSel ? 20 : 15}
                        fill={isSel ? 'var(--c-accent)' : 'var(--c-surface)'}
                        stroke="var(--c-accent)"
                        strokeWidth="2"
                      />
                      <text
                        x={sn.x}
                        y={sn.y - 26}
                        textAnchor="middle"
                        fill={isSel ? 'var(--c-accent)' : 'var(--c-text)'}
                        fontSize="13"
                        fontWeight="700"
                      >
                        {sn.name.split('（')[0]}
                      </text>
                      <text
                        x={sn.x}
                        y={sn.y + 36}
                        textAnchor="middle"
                        fill="var(--c-text-3)"
                        fontSize="10.5"
                      >
                        {sn.subtitle.split(' · ')[0]}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          </div>

          <aside className="card">
            <span className="tag tag-accent">{activeStar.region}</span>
            <h2 className="card-title" style={{ marginTop: 10 }}>
              {activeStar.name}
            </h2>
            <div className="card-meta mono">主要章节：{activeStar.chapters}</div>
            <p style={{ fontSize: 14, color: 'var(--c-text-2)', marginTop: 10 }}>
              {activeStar.overview}
            </p>
            <div className="kv-row">
              <span className="kv-label">星际传送</span>
              <span className="kv-val" style={{ fontWeight: 600, color: 'var(--c-text)' }}>
                {activeStar.portalMethod}
              </span>
            </div>
            <div className="kv-row">
              <span className="kv-label">战力水准</span>
              <span className="kv-val">{activeStar.powerLevel}</span>
            </div>
            <div className="kv-row">
              <span className="kv-label">核心势力</span>
              <span className="kv-val">{activeStar.keyFactions}</span>
            </div>
            <div className="kv-row">
              <span className="kv-label">绝世机缘</span>
              <span className="kv-val" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                {activeStar.treasures}
              </span>
            </div>
            <div className="advisory-box loot" style={{ marginTop: 12 }}>
              <div className="advisory-title">
                <Sparkles size={14} />
                <span>星域红颜坐标</span>
              </div>
              <div style={{ fontSize: 12 }}>{activeStar.heroines}</div>
            </div>
          </aside>
        </div>
      )}

      <div className="toolbar-row">
        <div className="segmented" role="tablist">
          <button
            type="button"
            className={`seg-btn ${sectionTab === 'factions' ? 'active' : ''}`}
            onClick={() => setSectionTab('factions')}
          >
            <Shield size={15} />
            <span>势力与极道底蕴（{filteredFactions.length}）</span>
          </button>
          <button
            type="button"
            className={`seg-btn ${sectionTab === 'zones' ? 'active' : ''}`}
            onClick={() => setSectionTab('zones')}
          >
            <AlertOctagon size={15} />
            <span>七大生命禁区与地府（{filteredZones.length}）</span>
          </button>
          <button
            type="button"
            className={`seg-btn ${sectionTab === 'domains' ? 'active' : ''}`}
            onClick={() => setSectionTab('domains')}
          >
            <Compass size={15} />
            <span>九大星域与板块（{STAR_DOMAINS.length}）</span>
          </button>
        </div>

        {selectedRegion !== '全部' && (
          <button
            type="button"
            className="pill-btn active"
            onClick={() => setSelectedRegion('全部')}
          >
            当前筛选：{selectedRegion}（点击恢复全部）
          </button>
        )}
      </div>

      {sectionTab === 'factions' && (
        <div className="grid-2">
          {filteredFactions.length === 0 ? (
            <div className="card empty-state" style={{ gridColumn: '1 / -1' }}>
              该细分区域暂无单独归档势力，点击上方「恢复全部」查看全北斗势力档案。
            </div>
          ) : (
            filteredFactions.map((fac) => {
              const pinId = `fac-${fac.id}`
              const pinned = isPinned(pinId)
              return (
                <article key={fac.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <h3 className="card-title">{fac.name}</h3>
                        <span className="tag tag-accent">{fac.region}</span>
                        <span className="tag">{fac.category}</span>
                      </div>
                      <div className="card-meta">战力层级：{fac.powerLevel}</div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'geography',
                          title: fac.name,
                          subtitle: `${fac.region} · 帝兵：${fac.imperialWeapon}`,
                          snippet: `${fac.description} 写作提示：${fac.writerTips}`,
                        })
                      }
                    >
                      <Pin size={13} />
                      <span>{pinned ? '已钉选' : '钉选'}</span>
                    </button>
                  </div>

                  <p style={{ fontSize: 14, color: 'var(--c-text-2)' }}>{fac.description}</p>

                  <div className="kv-row">
                    <span className="kv-label">极道帝兵</span>
                    <span className="kv-val" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                      {fac.imperialWeapon}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">镇派经文</span>
                    <span className="kv-val">{fac.sutra}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">代表人物</span>
                    <span className="kv-val">{fac.keyCharacters.join('、')}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">对叶立场</span>
                    <span className="kv-val">{fac.stanceToYeFan}</span>
                  </div>

                  <div className="advisory-box loot" style={{ marginTop: 12 }}>
                    <div className="advisory-title">同人切入建议</div>
                    <div style={{ fontSize: 12 }}>{fac.writerTips}</div>
                  </div>
                </article>
              )
            })
          )}
        </div>
      )}

      {sectionTab === 'zones' && (
        <div className="grid-2">
          {filteredZones.map((zone) => {
            const pinId = `zone-${zone.id}`
            const pinned = isPinned(pinId)
            return (
              <article key={zone.id} className="card">
                <div className="card-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <h3 className="card-title">{zone.name}</h3>
                      <span className="tag tag-danger">{zone.dangerLevel}</span>
                    </div>
                    <div className="card-meta">方位：{zone.location}</div>
                  </div>
                  <button
                    type="button"
                    className={`pin-btn ${pinned ? 'pinned' : ''}`}
                    onClick={() =>
                      onTogglePin({
                        id: pinId,
                        sourceModule: 'geography',
                        title: zone.name,
                        subtitle: `${zone.location} · 禁区之主：${zone.masters.join('、')}`,
                        snippet: `${zone.rulesAndTraits} 宝物：${zone.treasuresInside}`,
                      })
                    }
                  >
                    <Pin size={13} />
                    <span>{pinned ? '已钉选' : '钉选'}</span>
                  </button>
                </div>

                <div className="kv-row">
                  <span className="kv-label">坐镇至尊</span>
                  <span className="kv-val" style={{ color: 'var(--c-danger)', fontWeight: 600 }}>
                    {zone.masters.join('、')}
                  </span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">禁区铁律</span>
                  <span className="kv-val">{zone.rulesAndTraits}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">内藏奇珍</span>
                  <span className="kv-val">{zone.treasuresInside}</span>
                </div>
                <div className="advisory-box warning" style={{ marginTop: 12 }}>
                  <div className="advisory-title">作者避坑提示</div>
                  <div style={{ fontSize: 12 }}>{zone.writerTips}</div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {sectionTab === 'domains' && (
        <div className="grid-2">
          {STAR_DOMAINS.map((dom) => (
            <article key={dom.id} className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">{dom.name}</h3>
                  <div className="card-meta mono">主要活跃期：{dom.activeChapters}</div>
                </div>
                <span className="tag tag-accent">{dom.regionTag}</span>
              </div>
              <p style={{ fontSize: 14, color: 'var(--c-text-2)' }}>{dom.overview}</p>
              <div className="kv-row">
                <span className="kv-label">核心地标</span>
                <span className="kv-val">{dom.keyLocations.join('、')}</span>
              </div>
              <div className="advisory-box loot" style={{ marginTop: 12 }}>
                <div className="advisory-title">适用同人题材</div>
                <div style={{ fontSize: 12 }}>{dom.suitableFor}</div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
