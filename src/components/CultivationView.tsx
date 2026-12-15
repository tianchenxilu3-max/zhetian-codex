import { BookOpen, Layers, Pin, Scale, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  ERA_POWER_MATRIX,
  PHYSIQUES,
  REALM_STAGES,
  WORLD_MECHANICS,
} from '../data/cultivation'
import type { ExpansionTabId, PhysiqueEntry, PinnedNote } from '../types/codex'

const PHY_CATEGORIES: ('全部' | PhysiqueEntry['category'])[] = [
  '全部',
  '人族至强体质',
  '人族特殊体质',
  '妖族与太古血脉',
  '经典轮海/道宫异象',
]

interface CultivationViewProps {
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
  onOpenExpansion?: (tab: ExpansionTabId) => void
}

export function CultivationView({
  onTogglePin,
  isPinned,
  onOpenExpansion,
}: CultivationViewProps) {
  const [selectedRealmId, setSelectedRealmId] = useState(REALM_STAGES[0]?.id ?? '')
  const [phyFilter, setPhyFilter] = useState<'全部' | PhysiqueEntry['category']>('全部')
  const [mechId, setMechId] = useState(WORLD_MECHANICS[0]?.id ?? '')

  const activeRealm = useMemo(
    () => REALM_STAGES.find((r) => r.id === selectedRealmId) ?? REALM_STAGES[0],
    [selectedRealmId],
  )

  const activeMech = useMemo(
    () => WORLD_MECHANICS.find((m) => m.id === mechId) ?? WORLD_MECHANICS[0],
    [mechId],
  )

  const filteredPhysiques = useMemo(() => {
    if (phyFilter === '全部') return PHYSIQUES
    return PHYSIQUES.filter((p) => p.category === phyFilter)
  }, [phyFilter])

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">五大秘境修炼体系、战力标尺与进阶世界规则</h1>
        <p className="page-subtitle">
          全面覆盖人体五大秘境 13 阶梯、时代战力天花板、体质异象，并补齐写作高频卡壳的<strong>「八禁/神禁」「天劫人形闪电」「活出第二世 6 种方法」「源术赌石术语」「域门交通」「门派职级与称谓」</strong>！
        </p>
      </header>

      {onOpenExpansion && (
        <div className="workshop-cta-banner">
          <div style={{ fontSize: 13.5, color: 'var(--c-text-2)' }}>
            <strong style={{ color: 'var(--c-accent)' }}>v6.0 二创深度工具：</strong>
            需要直接按境界与八禁/神禁自动推演<strong>渡劫雷海/帝兵虚影/少年大帝</strong>，或查阅 <strong>18 种留白体质深度异象扩写</strong>？
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="primary-btn"
              style={{ flex: 'none', minHeight: 34, padding: '0 14px', fontSize: 12.5 }}
              onClick={() => onOpenExpansion('tribulation')}
            >
              打开渡劫情景推演器 (54 组合)
            </button>
            <button
              type="button"
              className="secondary-btn"
              style={{ minHeight: 34, padding: '0 12px', fontSize: 12.5 }}
              onClick={() => onOpenExpansion('physiques')}
            >
              18 种体质深扩库 →
            </button>
          </div>
        </div>
      )}

      <h2 className="section-heading">
        <Layers size={20} color="var(--c-accent)" />
        <span>一、人体五大秘境与仙台九层天阶梯（点击展开详情）</span>
      </h2>

      <div className="realm-split">
        <div className="realm-ladder" role="listbox" aria-label="境界列表">
          {REALM_STAGES.map((stage) => {
            const active = stage.id === activeRealm?.id
            return (
              <button
                key={stage.id}
                type="button"
                role="option"
                aria-selected={active}
                className={`realm-step-btn ${active ? 'active' : ''}`}
                onClick={() => setSelectedRealmId(stage.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="mono" style={{ fontSize: 12, opacity: 0.75 }}>
                    {String(stage.order).padStart(2, '0')}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: active ? 700 : 500 }}>
                    {stage.name}
                  </span>
                </div>
                <span className="tag" style={{ fontSize: 11 }}>
                  {stage.secretRealm.replace('秘境', '')}
                </span>
              </button>
            )
          })}
        </div>

        {activeRealm && (
          <div className="card">
            <div className="card-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="tag tag-accent">{activeRealm.secretRealm}</span>
                  <h3 className="card-title">{activeRealm.name}</h3>
                </div>
                <div className="card-meta tabular">参考寿元：{activeRealm.lifespan}</div>
              </div>
              <button
                type="button"
                className={`pin-btn ${isPinned(`rlm-${activeRealm.id}`) ? 'pinned' : ''}`}
                onClick={() =>
                  onTogglePin({
                    id: `rlm-${activeRealm.id}`,
                    sourceModule: 'cultivation',
                    title: `${activeRealm.secretRealm} · ${activeRealm.name}`,
                    subtitle: `寿元：${activeRealm.lifespan} | 小阶：${activeRealm.subLevels}`,
                    snippet: `${activeRealm.combatScale} 破境核心：${activeRealm.breakthroughKey}`,
                  })
                }
              >
                <Pin size={13} />
                <span>{isPinned(`rlm-${activeRealm.id}`) ? '已钉选' : '钉到写作板'}</span>
              </button>
            </div>

            <div className="kv-row">
              <span className="kv-label">小阶划分</span>
              <span className="kv-val" style={{ fontWeight: 600, color: 'var(--c-text)' }}>
                {activeRealm.subLevels}
              </span>
            </div>
            <div className="kv-row">
              <span className="kv-label">人体对应</span>
              <span className="kv-val">{activeRealm.bodyPart}</span>
            </div>
            <div className="kv-row">
              <span className="kv-label">寿元参考</span>
              <span className="kv-val tabular" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                {activeRealm.lifespan}
              </span>
            </div>
            <div className="kv-row">
              <span className="kv-label">战力表现</span>
              <span className="kv-val">{activeRealm.combatScale}</span>
            </div>
            <div className="kv-row">
              <span className="kv-label">破境核心</span>
              <span className="kv-val">{activeRealm.breakthroughKey}</span>
            </div>
            <div className="kv-row">
              <span className="kv-label">代表人物</span>
              <span className="kv-val">{activeRealm.representatives}</span>
            </div>

            <div className="advisory-box loot" style={{ marginTop: 16 }}>
              <div className="advisory-title">写手控战力贴士</div>
              <div style={{ fontSize: 13 }}>{activeRealm.writerNote}</div>
            </div>
          </div>
        )}
      </div>

      <h2 className="section-heading">
        <BookOpen size={20} color="var(--c-accent)" />
        <span>二、写手必查核心进阶规则（八禁神禁 / 天劫 / 活出多世 / 源术 / 域门 / 称谓）</span>
      </h2>

      <div className="toolbar-row" style={{ marginBottom: 14 }}>
        <div className="pill-group" role="tablist">
          {WORLD_MECHANICS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`pill-btn ${activeMech?.id === m.id ? 'active' : ''}`}
              onClick={() => setMechId(m.id)}
            >
              {m.category}
            </button>
          ))}
        </div>
      </div>

      {activeMech && (
        <article className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <div>
              <span className="tag tag-accent">{activeMech.category}</span>
              <h3 className="card-title" style={{ marginTop: 8 }}>
                {activeMech.title}
              </h3>
              <p style={{ fontSize: 14, color: 'var(--c-text-2)', marginTop: 6 }}>
                {activeMech.summary}
              </p>
            </div>
            <button
              type="button"
              className={`pin-btn ${isPinned(`wm-${activeMech.id}`) ? 'pinned' : ''}`}
              onClick={() =>
                onTogglePin({
                  id: `wm-${activeMech.id}`,
                  sourceModule: 'cultivation',
                  title: activeMech.title,
                  subtitle: activeMech.category,
                  snippet: `${activeMech.summary} ${activeMech.writerUse}`,
                })
              }
            >
              <Pin size={13} />
              <span>{isPinned(`wm-${activeMech.id}`) ? '已钉选' : '钉选'}</span>
            </button>
          </div>

          <ul className="bullet-list" style={{ marginTop: 8 }}>
            {activeMech.details.map((d, idx) => (
              <li key={idx}>{d}</li>
            ))}
          </ul>

          <div className="advisory-box loot" style={{ marginTop: 14 }}>
            <div className="advisory-title">实战入文技巧</div>
            <div style={{ fontSize: 13 }}>{activeMech.writerUse}</div>
          </div>
        </article>
      )}

      <h2 className="section-heading">
        <Scale size={20} color="var(--c-accent)" />
        <span>三、各剧情时期「战力天花板」速查表（防战力通胀）</span>
      </h2>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>剧情阶段</th>
              <th>章节锚点</th>
              <th>明面横行高手</th>
              <th>年轻天骄均值</th>
              <th>最高威慑底牌</th>
              <th>写作提醒</th>
            </tr>
          </thead>
          <tbody>
            {ERA_POWER_MATRIX.map((row) => (
              <tr key={row.era}>
                <td style={{ fontWeight: 600, color: 'var(--c-text)' }}>{row.era}</td>
                <td className="mono" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>
                  {row.chapters}
                </td>
                <td>{row.walkingBoss}</td>
                <td>{row.youngGenius}</td>
                <td style={{ color: 'var(--c-accent)', fontWeight: 500 }}>{row.topDeterrent}</td>
                <td style={{ color: 'var(--c-text-2)' }}>{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="section-heading">
        <Sparkles size={20} color="var(--c-accent)" />
        <span>四、特殊体质、太古血脉与经典异象图鉴</span>
      </h2>

      <div className="toolbar-row">
        <div className="pill-group">
          {PHY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill-btn ${phyFilter === cat ? 'active' : ''}`}
              onClick={() => setPhyFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {filteredPhysiques.map((phy) => {
          const pinId = `phy-${phy.id}`
          const pinned = isPinned(pinId)
          return (
            <article key={phy.id} className="card">
              <div className="card-header">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <h3 className="card-title">{phy.name}</h3>
                    <span className={`tag ${phy.tier === '顶级' ? 'tag-accent' : 'tag-jade'}`}>
                      {phy.category}
                    </span>
                  </div>
                  <div className="card-meta">代表：{phy.representatives.join('、')}</div>
                </div>
                <button
                  type="button"
                  className={`pin-btn ${pinned ? 'pinned' : ''}`}
                  onClick={() =>
                    onTogglePin({
                      id: pinId,
                      sourceModule: 'cultivation',
                      title: phy.name,
                      subtitle: `${phy.category} · 代表：${phy.representatives.join('、')}`,
                      snippet: `${phy.traits} 限制：${phy.weaknessOrCurse}`,
                    })
                  }
                >
                  <Pin size={13} />
                  <span>{pinned ? '已钉选' : '钉选'}</span>
                </button>
              </div>

              <div className="kv-row">
                <span className="kv-label">核心威能</span>
                <span className="kv-val">{phy.traits}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">缺陷限制</span>
                <span className="kv-val" style={{ color: 'var(--c-danger)' }}>
                  {phy.weaknessOrCurse}
                </span>
              </div>
              <div className="advisory-box loot" style={{ marginTop: 12 }}>
                <div className="advisory-title">同人选用建议</div>
                <div style={{ fontSize: 12 }}>{phy.writerTips}</div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
