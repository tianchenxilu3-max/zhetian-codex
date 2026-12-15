import { BookOpen, Menu, NotebookPen, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChapterOutlinesView } from './components/ChapterOutlinesView'
import { ChapterReaderDrawer } from './components/ChapterReaderDrawer'
import { CharactersView } from './components/CharactersView'
import { CultivationView } from './components/CultivationView'
import { ExpansionWorkshopView } from './components/ExpansionWorkshopView'
import { FanficGuideView } from './components/FanficGuideView'
import { GeographyView } from './components/GeographyView'
import { GodViewView } from './components/GodViewView'
import { HeroinesView } from './components/HeroinesView'
import { SearchModal } from './components/SearchModal'
import { Sidebar } from './components/Sidebar'
import { TimelineView } from './components/TimelineView'
import { TreasuresView } from './components/TreasuresView'
import { WriterDrawer } from './components/WriterDrawer'
import { CHAPTER_OUTLINES } from './data/chapterOutlines'
import { TIMELINE_NODES } from './data/timeline'
import { getLocalNovelMeta, type LocalNovelMeta } from './lib/novelReader'
import {
  loadInitialTheme,
  loadWriterState,
  saveTheme,
  saveWriterState,
} from './lib/storage'
import type {
  ExpansionTabId,
  HeroineEntry,
  ModuleId,
  PinnedNote,
  SearchHit,
  WriterProjectState,
} from './types/codex'

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('timeline')
  const [expansionTab, setExpansionTab] = useState<ExpansionTabId>('tribulation')
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme)
  const [searchOpen, setSearchOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [writerState, setWriterState] = useState<WriterProjectState>(loadWriterState)
  const [novelMeta, setNovelMeta] = useState<LocalNovelMeta | null>(null)
  const [readerTarget, setReaderTarget] = useState<{ seq: number; highlight?: string } | null>(null)

  useEffect(() => {
    getLocalNovelMeta().then((m) => setNovelMeta(m))
  }, [])

  const handleOpenChapter = useCallback((seq: number, highlight?: string) => {
    const clamped = Math.max(1, Math.min(CHAPTER_OUTLINES.length, seq))
    setReaderTarget({ seq: clamped, highlight })
  }, [])

  const activeReaderChapter = useMemo(() => {
    if (!readerTarget) return null
    return CHAPTER_OUTLINES.find((c) => c.seq === readerTarget.seq) ?? CHAPTER_OUTLINES[0]
  }, [readerTarget])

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

  const handleOpenExpansion = useCallback((tab: ExpansionTabId) => {
    setExpansionTab(tab)
    setActiveModule('expansion')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleSelectSearchHit = useCallback((hit: SearchHit) => {
    if (hit.module === 'chapters' && hit.targetItemId) {
      const seq = Number.parseInt(hit.targetItemId, 10)
      if (Number.isFinite(seq)) {
        setActiveModule('chapters')
        setReaderTarget({ seq })
        return
      }
    }
    if (hit.module === 'expansion' && hit.targetItemId) {
      const tab = hit.targetItemId as ExpansionTabId
      setExpansionTab(tab)
      setActiveModule('expansion')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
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
            <button
              type="button"
              className="icon-btn"
              onClick={() => handleOpenChapter(readerTarget?.seq ?? 1)}
              title="关联并离线阅读你本机的《遮天.txt》（纯本地零上传）"
            >
              <BookOpen size={16} color={novelMeta ? 'var(--c-jade)' : 'var(--c-accent)'} />
              <span className="btn-label">
                {novelMeta ? '本机原文已连' : '关联原著TXT'}
              </span>
            </button>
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
          {activeModule === 'chapters' && (
            <ChapterOutlinesView
              novelMeta={novelMeta}
              onNovelMetaChange={setNovelMeta}
              onOpenChapter={handleOpenChapter}
              onTogglePin={handleTogglePin}
              isPinned={isPinned}
            />
          )}
          {activeModule === 'godview' && (
            <GodViewView
              onTogglePin={handleTogglePin}
              isPinned={isPinned}
              onOpenChapter={handleOpenChapter}
            />
          )}
          {activeModule === 'expansion' && (
            <ExpansionWorkshopView
              activeTab={expansionTab}
              onChangeTab={setExpansionTab}
              onTogglePin={handleTogglePin}
              isPinned={isPinned}
              onOpenChapter={handleOpenChapter}
            />
          )}
          {activeModule === 'geography' && (
            <GeographyView onTogglePin={handleTogglePin} isPinned={isPinned} />
          )}
          {activeModule === 'treasures' && (
            <TreasuresView
              onTogglePin={handleTogglePin}
              isPinned={isPinned}
              onOpenChapter={handleOpenChapter}
              onOpenExpansion={handleOpenExpansion}
            />
          )}
          {activeModule === 'heroines' && (
            <HeroinesView
              onTogglePin={handleTogglePin}
              isPinned={isPinned}
              onToggleHarem={handleToggleHarem}
              isInHarem={isInHarem}
              haremCount={writerState.haremRoster.length}
              onOpenChapter={handleOpenChapter}
            />
          )}
          {activeModule === 'characters' && (
            <CharactersView
              onTogglePin={handleTogglePin}
              isPinned={isPinned}
              onOpenChapter={handleOpenChapter}
            />
          )}
          {activeModule === 'cultivation' && (
            <CultivationView
              onTogglePin={handleTogglePin}
              isPinned={isPinned}
              onOpenExpansion={handleOpenExpansion}
            />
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

      <ChapterReaderDrawer
        open={readerTarget !== null}
        chapter={activeReaderChapter}
        totalChapters={CHAPTER_OUTLINES.length}
        novelMeta={novelMeta}
        initialHighlight={readerTarget?.highlight}
        onNovelMetaChange={setNovelMeta}
        onNavigateSeq={(seq) => setReaderTarget({ seq })}
        onClose={() => setReaderTarget(null)}
        onTogglePin={handleTogglePin}
        isPinned={isPinned}
      />
    </div>
  )
}

export default App
