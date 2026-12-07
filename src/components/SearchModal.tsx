import { Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { searchCodex } from '../lib/search'
import type { SearchHit } from '../types/codex'

interface SearchModalProps {
  open: boolean
  onClose: () => void
  onSelectHit: (hit: SearchHit) => void
}

export function SearchModal({ open, onClose, onSelectHit }: SearchModalProps) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const hits = useMemo(() => searchCodex(query, 40), [query])

  if (!open) return null

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="全库搜索"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="search-modal">
        <div className="search-modal-input-row">
          <Search size={18} color="var(--c-text-3)" />
          <input
            ref={inputRef}
            className="search-modal-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜章回号、意难平、截胡宝物、赌石、帝术、红颜或角色… 例如：374 / 仙玲珑 / 秦瑶 / 抱山印 / 紫微"
          />
          <button
            type="button"
            className="icon-btn"
            style={{ minHeight: 32, padding: '0 8px' }}
            onClick={onClose}
            aria-label="关闭搜索"
          >
            <X size={16} />
          </button>
        </div>

        <div className="search-modal-results">
          {hits.length === 0 ? (
            <div className="empty-state">
              未找到包含「{query}」的资料词条，试试缩短关键词（如「行字秘」「中州」「斩道」）。
            </div>
          ) : (
            hits.map((hit) => (
              <button
                key={hit.id}
                type="button"
                className="search-hit-item"
                onClick={() => {
                  onSelectHit(hit)
                  onClose()
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <strong style={{ fontSize: 14, color: 'var(--c-text)' }}>{hit.title}</strong>
                  <span className="tag tag-accent">{hit.moduleLabel}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--c-text-3)' }}>{hit.subtitle}</div>
                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--c-text-2)',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {hit.snippet}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
