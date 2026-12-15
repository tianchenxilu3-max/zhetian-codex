import {
  BookMarked,
  BookOpen,
  Compass,
  GitBranch,
  Heart,
  HeartHandshake,
  Layers,
  Map as MapIcon,
  Moon,
  NotebookPen,
  Search,
  Sparkles,
  Sun,
  Users,
  WandSparkles,
} from 'lucide-react'
import { CHAPTER_ARCS } from '../data/chapterIndex'
import { CHAPTER_OUTLINES } from '../data/chapterOutlines'
import { CHARACTERS } from '../data/characters'
import {
  EXPANDED_ITEM_LORE,
  HIDDEN_SIDE_QUESTS,
  MINING_TREASURE_CATEGORIES,
  SOURCE_VEIN_PATTERNS,
} from '../data/expansionMiningLore'
import { EXPANDED_PHYSIQUES, EXPANDED_SUTRAS } from '../data/expansionSutrasPhysiques'
import { TALENT_TIERS } from '../data/expansionTribulation'
import {
  BUTTERFLY_CASES,
  LORE_MYTH_BUSTS,
  OPENING_ARCHETYPES,
  POISON_RULES,
} from '../data/fanficGuide'
import { REGRET_FIXES, SNATCH_LOOTS, STONE_GAMBLING_RECORDS } from '../data/godView'
import { HEROINES } from '../data/heroines'
import { TIMELINE_NODES } from '../data/timeline'
import {
  ARTIFACT_TIERS,
  CANON_TRANSACTIONS,
  COMBAT_ARTS,
  COMMON_ARTIFACTS,
  IMMORTAL_MEDICINES,
  IMMORTAL_METALS,
  MARKET_PRICES,
  NINE_SECRETS,
  PILLS_AND_HERBS,
  SUTRAS,
  WEAPONS,
} from '../data/treasures'
import type { ModuleId } from '../types/codex'

const GODVIEW_TOTAL =
  REGRET_FIXES.length +
  SNATCH_LOOTS.length +
  STONE_GAMBLING_RECORDS.length +
  CHAPTER_ARCS.length

const TREASURE_TOTAL =
  MARKET_PRICES.length +
  CANON_TRANSACTIONS.length +
  PILLS_AND_HERBS.length +
  IMMORTAL_MEDICINES.length +
  COMMON_ARTIFACTS.length +
  WEAPONS.length +
  NINE_SECRETS.length +
  COMBAT_ARTS.length +
  SUTRAS.length +
  IMMORTAL_METALS.length +
  ARTIFACT_TIERS.length

const EXPANSION_TOTAL =
  TALENT_TIERS.length +
  EXPANDED_SUTRAS.length +
  EXPANDED_PHYSIQUES.length +
  SOURCE_VEIN_PATTERNS.length +
  MINING_TREASURE_CATEGORIES.length +
  EXPANDED_ITEM_LORE.length +
  HIDDEN_SIDE_QUESTS.length

const GUIDE_TOTAL =
  OPENING_ARCHETYPES.length +
  LORE_MYTH_BUSTS.length +
  BUTTERFLY_CASES.length +
  POISON_RULES.length

interface SidebarProps {
  activeModule: ModuleId
  onSelectModule: (m: ModuleId) => void
  onOpenSearch: () => void
  onOpenWriterDesk: () => void
  pinnedCount: number
  haremCount: number
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

const NAV_ITEMS: {
  id: ModuleId
  label: string
  count: string
  icon: typeof GitBranch
}[] = [
  { id: 'timeline', label: '双轨时间线', count: `${TIMELINE_NODES.length} 节点`, icon: GitBranch },
  { id: 'chapters', label: '全本细纲 & 原文', count: `${CHAPTER_OUTLINES.length} 章`, icon: BookMarked },
  { id: 'godview', label: '遗憾截胡 & 赌石', count: `${GODVIEW_TOTAL} 项`, icon: HeartHandshake },
  { id: 'expansion', label: '二创扩展工坊', count: `${EXPANSION_TOTAL} 扩写`, icon: WandSparkles },
  { id: 'geography', label: '交互地图与势力', count: '双地图', icon: MapIcon },
  { id: 'treasures', label: '丹药法宝与秘术', count: `${TREASURE_TOTAL} 条`, icon: Sparkles },
  { id: 'heroines', label: '红颜后宫专库', count: `${HEROINES.length} 档女角`, icon: Heart },
  { id: 'characters', label: '全角色防 OOC', count: `${CHARACTERS.length} 人物`, icon: Users },
  { id: 'cultivation', label: '修炼与进阶规则', count: '八禁/劫', icon: Layers },
  { id: 'guide', label: '后宫与龙空指南', count: `${GUIDE_TOTAL} 锦囊`, icon: BookOpen },
]

export function Sidebar({
  activeModule,
  onSelectModule,
  onOpenSearch,
  onOpenWriterDesk,
  pinnedCount,
  haremCount,
  theme,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      <div
        className={`mobile-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="主导航">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden="true">
            <Compass size={20} strokeWidth={2} />
          </div>
          <div>
            <div className="brand-title">遮天 · 资料库</div>
            <div className="brand-sub">同人创作设定与时间工作台</div>
          </div>
        </div>

        <button
          type="button"
          className="search-trigger"
          onClick={() => {
            onCloseMobile()
            onOpenSearch()
          }}
        >
          <span className="search-trigger-left">
            <Search size={15} />
            <span>全库瞬时检索…</span>
          </span>
          <span className="kbd-badge">Ctrl K</span>
        </button>

        <nav className="nav-list" aria-label="资料模块">
          <div className="nav-section-label">核心卷宗（10 大专题）</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeModule === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectModule(item.id)
                  onCloseMobile()
                }}
              >
                <span className="nav-item-left">
                  <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                </span>
                <span className="nav-count">{item.count}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="writer-desk-btn"
            onClick={() => {
              onCloseMobile()
              onOpenWriterDesk()
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <NotebookPen size={16} />
              <span>我的写作板</span>
            </span>
            <span className="mono" style={{ fontSize: 11, opacity: 0.92 }}>
              {haremCount} 颜 · {pinnedCount} 钉
            </span>
          </button>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label="切换明暗主题"
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === 'light' ? '宣纸浅色模式' : '玄墨护眼夜间'}</span>
            </span>
            <span style={{ fontSize: 12, color: 'var(--c-text-3)' }}>切换</span>
          </button>
        </div>
      </aside>
    </>
  )
}
