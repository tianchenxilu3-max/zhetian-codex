import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Feather,
  GitFork,
  Pin,
  ShieldAlert,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import {
  BUTTERFLY_CASES,
  CHENDONG_LEXICON,
  LORE_MYTH_BUSTS,
  OPENING_ARCHETYPES,
  POISON_RULES,
} from '../data/fanficGuide'
import type { PinnedNote } from '../types/codex'

type GuideTab = 'openings' | 'myths' | 'butterfly' | 'poisons' | 'lexicon'

interface FanficGuideViewProps {
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
}

export function FanficGuideView({ onTogglePin, isPinned }: FanficGuideViewProps) {
  const [tab, setTab] = useState<GuideTab>('openings')
  const [copiedPhrase, setCopiedPhrase] = useState<string | null>(null)

  const copyPhrase = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedPhrase(text)
      window.setTimeout(() => setCopiedPhrase(null), 1500)
    } catch {
      // ignore
    }
  }

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">龙空 &amp; 遮天吧同人实战锦囊（排雷、纠错与蝴蝶效应）</h1>
        <p className="page-subtitle">
          汇集龙的天空论坛、百度贴吧「遮天吧」与起点同人圈资深作者的血泪经验：帮你选出最顺手的开局流派、一键避开全网营销号伪科普错误、推演关键蝴蝶效应，并附带随手可复制的辰东文风词库。
        </p>
      </header>

      <div className="toolbar-row">
        <div className="pill-group" role="tablist">
          <button
            type="button"
            className={`pill-btn ${tab === 'openings' ? 'active' : ''}`}
            onClick={() => setTab('openings')}
          >
            <Compass size={15} />
            <span>六大开局流派对比</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'myths' ? 'active' : ''}`}
            onClick={() => setTab('myths')}
          >
            <CheckCircle2 size={15} />
            <span>{LORE_MYTH_BUSTS.length} 大云读者纠错清单</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'butterfly' ? 'active' : ''}`}
            onClick={() => setTab('butterfly')}
          >
            <GitFork size={15} />
            <span>蝴蝶效应推演沙盘</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'poisons' ? 'active' : ''}`}
            onClick={() => setTab('poisons')}
          >
            <ShieldAlert size={15} />
            <span>后宫心法 &amp; 龙空排雷</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'lexicon' ? 'active' : ''}`}
            onClick={() => setTab('lexicon')}
          >
            <Feather size={15} />
            <span>辰东文风与金句词库</span>
          </button>
        </div>
      </div>

      {tab === 'openings' && (
        <div className="grid-2">
          {OPENING_ARCHETYPES.map((op) => {
            const pinId = `op-${op.id}`
            const pinned = isPinned(pinId)
            return (
              <article key={op.id} className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">{op.name}</h3>
                    <div className="card-meta">起点：{op.startPoint}</div>
                  </div>
                  <button
                    type="button"
                    className={`pin-btn ${pinned ? 'pinned' : ''}`}
                    onClick={() =>
                      onTogglePin({
                        id: pinId,
                        sourceModule: 'guide',
                        title: op.name,
                        subtitle: op.startPoint,
                        snippet: `${op.bestFor} 核心建议：${op.keyAdvice}`,
                      })
                    }
                  >
                    <Pin size={13} />
                    <span>{pinned ? '已钉选' : '钉选'}</span>
                  </button>
                </div>

                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-jade)', marginTop: 8 }}>
                  核心优势
                </div>
                <ul className="bullet-list" style={{ marginTop: 4 }}>
                  {op.pros.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>

                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-danger)', marginTop: 12 }}>
                  常见难点
                </div>
                <ul className="bullet-list" style={{ marginTop: 4 }}>
                  {op.cons.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>

                <div className="advisory-box loot" style={{ marginTop: 14 }}>
                  <div className="advisory-title">龙空高分写作建议</div>
                  <div style={{ fontSize: 12 }}>{op.keyAdvice}</div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {tab === 'myths' && (
        <div className="timeline-stack">
          {LORE_MYTH_BUSTS.map((m, idx) => (
            <article key={m.id} className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <h3 className="card-title" style={{ fontSize: 16 }}>
                  <span className="mono" style={{ color: 'var(--c-accent)', marginRight: 8 }}>
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                  {m.topic}
                </h3>
                <span className="tag">{m.sourceNote}</span>
              </div>

              <div className="myth-compare">
                <div className="myth-box wrong">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: 700,
                      color: 'var(--c-danger)',
                      fontSize: 12,
                      marginBottom: 4,
                    }}
                  >
                    <XCircle size={14} />
                    <span>网传营销号 / 云读者常见错误</span>
                  </div>
                  <div>{m.wrongClaim}</div>
                </div>

                <div className="myth-box right">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: 700,
                      color: 'var(--c-jade)',
                      fontSize: 12,
                      marginBottom: 4,
                    }}
                  >
                    <CheckCircle2 size={14} />
                    <span>《遮天》原著铁实考据</span>
                  </div>
                  <div>{m.canonFact}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'butterfly' && (
        <div className="timeline-stack">
          {BUTTERFLY_CASES.map((bf) => {
            const pinId = `bf-${bf.id}`
            const pinned = isPinned(pinId)
            return (
              <article key={bf.id} className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">{bf.action}</h3>
                    <div className="card-meta">直接后果：{bf.shortTermImpact}</div>
                  </div>
                  <button
                    type="button"
                    className={`pin-btn ${pinned ? 'pinned' : ''}`}
                    onClick={() =>
                      onTogglePin({
                        id: pinId,
                        sourceModule: 'guide',
                        title: `蝴蝶效应：${bf.action}`,
                        subtitle: bf.shortTermImpact,
                        snippet: `${bf.chainReaction} 建议：${bf.handlingAdvice}`,
                      })
                    }
                  >
                    <Pin size={13} />
                    <span>{pinned ? '已钉选' : '钉选'}</span>
                  </button>
                </div>

                <div className="kv-row">
                  <span className="kv-label">连锁反应</span>
                  <span className="kv-val">{bf.chainReaction}</span>
                </div>
                <div className="advisory-box loot" style={{ marginTop: 12 }}>
                  <div className="advisory-title">剧情收束建议</div>
                  <div style={{ fontSize: 13 }}>{bf.handlingAdvice}</div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {tab === 'poisons' && (
        <div className="grid-2">
          {POISON_RULES.map((rule) => (
            <article key={rule.id} className="card">
              <div className="card-header">
                <h3 className="card-title" style={{ fontSize: 16 }}>
                  {rule.title}
                </h3>
                <span className="tag tag-danger">
                  <AlertTriangle size={12} />
                  {rule.category}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-label">读者雷点</span>
                <span className="kv-val" style={{ color: 'var(--c-danger)' }}>
                  {rule.whyReadersHate}
                </span>
              </div>
              <div className="advisory-box loot" style={{ marginTop: 12 }}>
                <div className="advisory-title">高分替代写法</div>
                <div style={{ fontSize: 12 }}>{rule.betterApproach}</div>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'lexicon' && (
        <div className="timeline-stack">
          {CHENDONG_LEXICON.map((group) => (
            <section key={group.category} className="card">
              <h3 className="card-title" style={{ marginBottom: 14 }}>
                {group.category}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {group.items.map((item) => {
                  const isCopied = copiedPhrase === item.phrase
                  return (
                    <div
                      key={item.phrase}
                      style={{
                        padding: 12,
                        borderRadius: 'var(--r-sm)',
                        background: 'var(--c-surface-2)',
                        border: '1px solid var(--c-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 220 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--c-text)' }}>
                          「{item.phrase}」
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--c-text-3)', marginTop: 4 }}>
                          适用场景：{item.usage}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="pin-btn"
                        onClick={() => copyPhrase(item.phrase)}
                      >
                        {isCopied ? <Check size={13} /> : <Copy size={13} />}
                        <span>{isCopied ? '已复制' : '复制句式'}</span>
                      </button>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
