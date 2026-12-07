import { Menu, NotebookPen, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { CharactersView } from './components/CharactersView'
import { CultivationView } from './components/CultivationView'
import { FanficGuideView } from './components/FanficGuideView'
import { GeographyView } from './components/GeographyView'
import { GodViewView } from './components/GodViewView'
import { HeroinesView } from './components/HeroinesView'
import { SearchModal } from './components/SearchModal'
import { Sidebar } from './components/Sidebar'
import { TimelineView } from './components/TimelineView'
import { TreasuresView } from './components/TreasuresView'
import { WriterDrawer } from './components/WriterDrawer'
import { TIMELINE_NODES } from './data/timeline'
import {
  loadInitialTheme,
  loadWriterState,
  saveTheme,
  saveWriterState,
} from './lib/storage'
import type {
  HeroineEntry,
  ModuleId,
  PinnedNote,
  SearchHit,
  WriterProjectState,
} from './types/codex'

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('timeline')
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme)
  const [searchOpen, setSearchOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [writerState, setWriterState] = useState<WriterProjectState>(loadWriterState)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    saveTheme(theme)
  }, [theme])

  useEffect(() => {
    saveWriterState(writerState)
  }, [writerState])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const currentAnchorNode = useMemo(
    () =>
      TIMELINE_NODES.find((n) => n.id === writerState.currentTimelineId) ?? TIMELINE_NODES[3],
    [writerState.currentTimelineId],
  )

  const handleTogglePin = useCallback((note: Omit<PinnedNote, 'pinnedAt'>) => {
    setWriterState((prev) => {
      const exists = prev.pinned.some((p) => p.id === note.id)
      if (exists) {
        return { ...prev, pinned: prev.pinned.filter((p) => p.id !== note.id) }
      }
      return {
        ...prev,
        pinned: [{ ...note, pinnedAt: Date.now() }, ...prev.pinned],
      }
    })
  }, [])

  const isPinned = useCallback(
    (id: string) => writerState.pinned.some((p) => p.id === id),
    [writerState.pinned],
  )

  const handleToggleHarem = useCallback((heroine: HeroineEntry) => {
    setWriterState((prev) => {
      const exists = prev.haremRoster.some((h) => h.heroineId === heroine.id)
      if (exists) {
        return {
          ...prev,
          haremRoster: prev.haremRoster.filter((h) => h.heroineId !== heroine.id),
        }
      }
      return {
        ...prev,
        haremRoster: [
          ...prev.haremRoster,
          {
            heroineId: heroine.id,
            name: heroine.name,
            region: heroine.region,
            routeType: heroine.routeType,
            stageNote: '',
          },
        ],
      }
    })
  }, [])

  const isInHarem = useCallback(
    (heroineId: string) => writerState.haremRoster.some((h) => h.heroineId === heroineId),
    [writerState.haremRoster],
  )

  const handleJumpToTimeline = useCallback((nodeId: string) => {
    setActiveModule('timeline')
    window.setTimeout(() => {
      const el = document.getElementById(`timeline-${nodeId}`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }, [])

  const handleSelectSearchHit = useCallback((hit: SearchHit) => {
    setActiveModule(hit.module)
    if (hit.module === 'timeline' && hit.targetItemId) {
      window.setTimeout(() => {
        const el = document.getElementById(`timeline-${hit.targetItemId}`)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  return (
    <div className="app-shell">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={(m) => {
          setActiveModule(m)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWriterDesk={() => setDrawerOpen(true)}
        pinnedCount={writerState.pinned.length}
        haremCount={writerState.haremRoster.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="打开导航菜单"
            >
              <Menu size={18} />
            </button>

            <button
              type="button"
              className="topbar-status-pill"
              onClick={() => setDrawerOpen(true)}
              title="点击编辑我的同人主角进度锚点与后宫规划"
            >
              <span>当前创作锚点：</span>
              <strong>{writerState.originRegion}</strong>
              <span>·</span>
              <span>{currentAnchorNode?.title.split('：')[0]}</span>
              <span>·</span>
              <span>{writerState.currentRealm}</span>
            </button>
          </div>

          <div className="topbar-actions">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)}>
              <Search size={16} />
              <span className="btn-label">全局检索</span>
            </button>
            <button type="button" className="icon-btn" onClick={() => setDrawerOpen(true)}>
              <NotebookPen size={16} />
              <span className="btn-label">
                写作板 ({writerState.haremRoster.length}颜/{writerState.pinned.length}钉)
              </span>
            </button>
          </div>
        </header>

        <main className="content-container">
          {activeModule === 'timeline' && (
            <TimelineView
              currentAnchorId={writerState.currentTimelineId}
              onSetAnchor={(nodeId) =>
                setWriterState((prev) => ({ ...prev, currentTimelineId: nodeId }))
              }
              onTogglePin={handleTogglePin}
              isPinned={isPinned}
              initialRegion={writerState.originRegion}
            />
          )}
          {activeModule === 'godview' && (
            <GodViewView onTogglePin={handleTogglePin} isPinned={isPinned} />
          )}
          {activeModule === 'geography' && (
            <GeographyView onTogglePin={handleTogglePin} isPinned={isPinned} />
          )}
          {activeModule === 'treasures' && (
            <TreasuresView onTogglePin={handleTogglePin} isPinned={isPinned} />
          )}
          {activeModule === 'heroines' && (
            <HeroinesView
              onTogglePin={handleTogglePin}
              isPinned={isPinned}
              onToggleHarem={handleToggleHarem}
              isInHarem={isInHarem}
              haremCount={writerState.haremRoster.length}
            />
          )}
          {activeModule === 'characters' && (
            <CharactersView onTogglePin={handleTogglePin} isPinned={isPinned} />
          )}
          {activeModule === 'cultivation' && (
            <CultivationView onTogglePin={handleTogglePin} isPinned={isPinned} />
          )}
          {activeModule === 'guide' && (
            <FanficGuideView onTogglePin={handleTogglePin} isPinned={isPinned} />
          )}
        </main>
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectHit={handleSelectSearchHit}
      />

      <WriterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        state={writerState}
        onChangeState={setWriterState}
        onJumpToTimeline={handleJumpToTimeline}
      />
    </div>
  )
}

export default App
