import { Check, Copy, Download, HeartOff, PinOff, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { TIMELINE_NODES } from '../data/timeline'
import { exportWriterMarkdown } from '../lib/storage'
import type { RegionTag, WriterProjectState } from '../types/codex'

const REGION_OPTIONS: RegionTag[] = [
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
]

interface WriterDrawerProps {
  open: boolean
  onClose: () => void
  state: WriterProjectState
  onChangeState: (next: WriterProjectState) => void
  onJumpToTimeline: (nodeId: string) => void
}

export function WriterDrawer({
  open,
  onClose,
  state,
  onChangeState,
  onJumpToTimeline,
}: WriterDrawerProps) {
  const [copied, setCopied] = useState(false)

  if (!open) return null

  const currentTimeline = TIMELINE_NODES.find((n) => n.id === state.currentTimelineId)

  const handleCopyMd = async () => {
    const md = exportWriterMarkdown(state, currentTimeline?.title ?? '未设定')
    try {
      await navigator.clipboard.writeText(md)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      handleDownloadMd()
    }
  }

  const handleDownloadMd = () => {
    const md = exportWriterMarkdown(state, currentTimeline?.title ?? '未设定')
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `遮天同人设定备忘-${state.protagonistName.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '') || '草稿'}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const removePin = (id: string) => {
    onChangeState({
      ...state,
      pinned: state.pinned.filter((p) => p.id !== id),
    })
  }

  const removeHarem = (heroineId: string) => {
    onChangeState({
      ...state,
      haremRoster: state.haremRoster.filter((h) => h.heroineId !== heroineId),
    })
  }

  const updateHaremNote = (heroineId: string, stageNote: string) => {
    onChangeState({
      ...state,
      haremRoster: state.haremRoster.map((h) =>
        h.heroineId === heroineId ? { ...h, stageNote } : h,
      ),
    })
  }

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="writer-drawer" role="dialog" aria-modal="true" aria-label="同人写作板">
        <div className="drawer-header">
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>我的同人写作板</h2>
            <p style={{ fontSize: 12, color: 'var(--c-text-3)', marginTop: 2 }}>
              主角锚点 + 后宫名录 + 钉选资料，自动保存并支持导出 Markdown
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ minHeight: 34, padding: '0 8px' }}
            onClick={onClose}
            aria-label="关闭写作板"
          >
            <X size={16} />
          </button>
        </div>

        <div className="drawer-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-accent)' }}>
              一、同人主角当前锚点
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="oc-name">
                主角姓名 / 道号
              </label>
              <input
                id="oc-name"
                className="inline-input"
                value={state.protagonistName}
                onChange={(e) => onChangeState({ ...state, protagonistName: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="oc-region">
                  当前所在地域
                </label>
                <select
                  id="oc-region"
                  className="inline-input"
                  value={state.originRegion}
                  onChange={(e) =>
                    onChangeState({ ...state, originRegion: e.target.value as RegionTag })
                  }
                >
                  {REGION_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="oc-realm">
                  当前修为境界
                </label>
                <input
                  id="oc-realm"
                  className="inline-input"
                  value={state.currentRealm}
                  onChange={(e) => onChangeState({ ...state, currentRealm: e.target.value })}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="oc-timeline">
                同步原著时间节点
              </label>
              <select
                id="oc-timeline"
                className="inline-input"
                value={state.currentTimelineId}
                onChange={(e) => onChangeState({ ...state, currentTimelineId: e.target.value })}
              >
                {TIMELINE_NODES.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.order}. {n.title}（{n.chapterRange}）
                  </option>
                ))}
              </select>
              {currentTimeline && (
                <button
                  type="button"
                  style={{
                    alignSelf: 'flex-start',
                    fontSize: 12,
                    color: 'var(--c-accent)',
                    padding: '2px 0',
                  }}
                  onClick={() => {
                    onJumpToTimeline(currentTimeline.id)
                    onClose()
                  }}
                >
                  跳转查看该节点同期天下大势 →
                </button>
              )}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="oc-cheat">
                核心金手指 / 已获底牌
              </label>
              <input
                id="oc-cheat"
                className="inline-input"
                value={state.goldenFinger}
                onChange={(e) => onChangeState({ ...state, goldenFinger: e.target.value })}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="oc-notes">
                章节大纲与构思随笔
              </label>
              <textarea
                id="oc-notes"
                className="drawer-textarea"
                value={state.outlineNotes}
                onChange={(e) => onChangeState({ ...state, outlineNotes: e.target.value })}
              />
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--c-border)', paddingTop: 16 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, color: '#c24d78' }}>
                二、我的后宫红颜规划（{state.haremRoster.length}）
              </span>
            </div>

            {state.haremRoster.length === 0 ? (
              <div
                style={{
                  padding: 12,
                  borderRadius: 'var(--r-sm)',
                  border: '1px dashed var(--c-border-strong)',
                  fontSize: 12,
                  color: 'var(--c-text-3)',
                }}
              >
                在「红颜后宫专库」点击任意女角右上角的「收入后宫」，即可统一规划收编顺序、相遇章节与互动备注！
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {state.haremRoster.map((h, i) => (
                  <div
                    key={h.heroineId}
                    style={{
                      padding: 10,
                      borderRadius: 'var(--r-sm)',
                      background: 'var(--c-surface-2)',
                      border: '1px solid var(--c-border)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <strong style={{ fontSize: 13 }}>
                        {i + 1}. {h.name}{' '}
                        <span style={{ fontSize: 11, color: 'var(--c-text-3)', fontWeight: 400 }}>
                          ({h.region})
                        </span>
                      </strong>
                      <button
                        type="button"
                        onClick={() => removeHarem(h.heroineId)}
                        style={{ color: 'var(--c-text-3)', padding: 2 }}
                        aria-label={`移出 ${h.name}`}
                      >
                        <HeartOff size={14} />
                      </button>
                    </div>
                    <input
                      type="text"
                      className="inline-input"
                      style={{ minHeight: 32, marginTop: 6, fontSize: 12 }}
                      placeholder="备注：第几卷相遇、攻略契机、定位…"
                      value={h.stageNote}
                      onChange={(e) => updateHaremNote(h.heroineId, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--c-border)', paddingTop: 16 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-accent)' }}>
                三、已钉选的参考词条（{state.pinned.length}）
              </span>
              {state.pinned.length > 0 && (
                <button
                  type="button"
                  style={{
                    fontSize: 12,
                    color: 'var(--c-text-3)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                  onClick={() => onChangeState({ ...state, pinned: [] })}
                >
                  <Trash2 size={13} />
                  <span>清空</span>
                </button>
              )}
            </div>

            {state.pinned.length === 0 ? (
              <div
                style={{
                  padding: 12,
                  borderRadius: 'var(--r-sm)',
                  border: '1px dashed var(--c-border-strong)',
                  fontSize: 12,
                  color: 'var(--c-text-3)',
                }}
              >
                点击任意设定卡片上的「钉选」，即可随时汇总到这里。
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {state.pinned.map((pin) => (
                  <div
                    key={pin.id}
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
                        justifyContent: 'space-between',
                        gap: 8,
                        alignItems: 'flex-start',
                      }}
                    >
                      <strong style={{ fontSize: 13, color: 'var(--c-text)' }}>{pin.title}</strong>
                      <button
                        type="button"
                        onClick={() => removePin(pin.id)}
                        style={{ color: 'var(--c-text-3)', padding: 2 }}
                        aria-label={`移除 ${pin.title}`}
                      >
                        <PinOff size={14} />
                      </button>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--c-text-3)', marginTop: 2 }}>
                      {pin.subtitle}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--c-text-2)',
                        marginTop: 6,
                        lineHeight: 1.5,
                      }}
                    >
                      {pin.snippet}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="drawer-footer">
          <button type="button" className="secondary-btn" onClick={handleCopyMd}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? '已复制 MD' : '复制 Markdown'}</span>
          </button>
          <button type="button" className="primary-btn" onClick={handleDownloadMd}>
            <Download size={15} />
            <span>导出大纲文件</span>
          </button>
        </div>
      </aside>
    </>
  )
}
