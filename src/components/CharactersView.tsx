import { Pin, Search, ShieldAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CHARACTERS } from '../data/characters'
import type { CharacterEntry, PinnedNote } from '../types/codex'

const FACTION_TABS: ('全部' | CharacterEntry['faction'])[] = [
  '全部',
  '主角核心团',
  '弟子与后代',
  '地球故人与燕国',
  '人族守护大佬',
  '东荒与五域天骄',
  '域外与古路强者',
  '太古万族',
  '大帝与禁区至尊',
]

interface CharactersViewProps {
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
}

export function CharactersView({ onTogglePin, isPinned }: CharactersViewProps) {
  const [group, setGroup] = useState<'全部' | CharacterEntry['faction']>('全部')
  const [kw, setKw] = useState('')

  const filtered = useMemo(() => {
    const q = kw.trim().toLowerCase()
    return CHARACTERS.filter((c) => {
      if (group !== '全部' && c.faction !== group) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.aliases.toLowerCase().includes(q) ||
        c.physiqueOrPath.toLowerCase().includes(q) ||
        c.personalityCore.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
      )
    })
  }, [group, kw])

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">全角色防 OOC 档案库（55+ 关键人物全收录）</h1>
        <p className="page-subtitle">
          全面补齐主角团、亲传弟子与后代、地球故人与燕国新手村、东荒五域天骄、域外星路强敌、太古皇族与诸帝至尊（女性红颜专库请移步左侧「红颜后宫专库」）。
        </p>
      </header>

      <div className="toolbar-row">
        <div className="pill-group" role="tablist">
          {FACTION_TABS.map((f) => (
            <button
              key={f}
              type="button"
              className={`pill-btn ${group === f ? 'active' : ''}`}
              onClick={() => setGroup(f)}
            >
              {f}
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
            placeholder="过滤人物名、别号、体质或地域…"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">未找到匹配的人物档案，请清除关键词重试。</div>
      ) : (
        <div className="grid-2">
          {filtered.map((ch) => {
            const pinId = `ch-${ch.id}`
            const pinned = isPinned(pinId)
            return (
              <article key={ch.id} className="card">
                <div className="card-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <h3 className="card-title">{ch.name}</h3>
                      <span className="tag tag-accent">{ch.faction}</span>
                      <span className="tag">{ch.region}</span>
                    </div>
                    <div className="card-meta">
                      别号：{ch.aliases} · 初登场：{ch.firstAppear}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`pin-btn ${pinned ? 'pinned' : ''}`}
                    onClick={() =>
                      onTogglePin({
                        id: pinId,
                        sourceModule: 'characters',
                        title: `${ch.name}（${ch.aliases}）`,
                        subtitle: `${ch.faction} · ${ch.physiqueOrPath}`,
                        snippet: `性格：${ch.personalityCore} 防OOC：${ch.antiOocTips}`,
                      })
                    }
                  >
                    <Pin size={13} />
                    <span>{pinned ? '已钉选' : '钉选'}</span>
                  </button>
                </div>

                <div className="kv-row">
                  <span className="kv-label">体质修途</span>
                  <span className="kv-val" style={{ fontWeight: 600, color: 'var(--c-text)' }}>
                    {ch.physiqueOrPath}
                  </span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">外貌气场</span>
                  <span className="kv-val">{ch.appearanceAndVibe}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">性格底色</span>
                  <span className="kv-val">{ch.personalityCore}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">命运弧线</span>
                  <span className="kv-val">{ch.arcSummary}</span>
                </div>

                {ch.catchphrases.length > 0 && (
                  <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {ch.catchphrases.map((q, i) => (
                      <div key={i} className="quote-chip">
                        「{q}」
                      </div>
                    ))}
                  </div>
                )}

                <div className="advisory-box warning" style={{ marginTop: 14 }}>
                  <div className="advisory-title">
                    <ShieldAlert size={14} />
                    <span>防 OOC / 同人互动红线</span>
                  </div>
                  <div style={{ fontSize: 12 }}>{ch.antiOocTips}</div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
