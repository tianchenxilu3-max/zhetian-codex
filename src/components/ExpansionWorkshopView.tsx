import {
  BookOpen,
  Compass,
  Dices,
  Flame,
  Gem,
  Pickaxe,
  Pin,
  ScrollText,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  EXPANDED_ITEM_LORE,
  generateMiningScenario,
  HIDDEN_SIDE_QUESTS,
  MINING_OUTCOMES,
  MINING_TIERS,
  MINING_TREASURE_CATEGORIES,
  SOURCE_VEIN_PATTERNS,
  type MiningOutcomeId,
  type MiningTierId,
} from '../data/expansionMiningLore'
import { EXPANDED_PHYSIQUES, EXPANDED_SUTRAS } from '../data/expansionSutrasPhysiques'
import {
  CANON_TRIBULATION_BENCHMARKS,
  generateTribulationBlueprint,
  TALENT_TIERS,
  TRIBULATION_REALMS,
} from '../data/expansionTribulation'
import type {
  ExpandedItemLoreEntry,
  ExpandedPhysiqueEntry,
  ExpandedSutraEntry,
  ExpansionTabId,
  MiningTreasureCategory,
  PinnedNote,
  RegionTag,
  SourceVeinPattern,
  TalentTierId,
  TribulationRealmId,
} from '../types/codex'
import { ChapterLinkText } from './ChapterLinkText'

interface ExpansionWorkshopViewProps {
  activeTab: ExpansionTabId
  onChangeTab: (tab: ExpansionTabId) => void
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
  onOpenChapter: (seq: number, highlight?: string) => void
}

export function ExpansionWorkshopView({
  activeTab,
  onChangeTab,
  onTogglePin,
  isPinned,
  onOpenChapter,
}: ExpansionWorkshopViewProps) {
  // Tab 1: 渡劫推演器状态
  const [selectedRealm, setSelectedRealm] = useState<TribulationRealmId>('siji')
  const [selectedTalent, setSelectedTalent] = useState<TalentTierId>('eight-forbidden')

  // Tab 2: 帝经/秘术筛选
  const [sutraCat, setSutraCat] = useState<'全部' | ExpandedSutraEntry['category']>('全部')
  const [sutraKw, setSutraKw] = useState('')

  // Tab 3: 特殊体质筛选
  const [phyCat, setPhyCat] = useState<'全部' | ExpandedPhysiqueEntry['category']>('全部')
  const [phyKw, setPhyKw] = useState('')

  // Tab 4: 源矿赌石盲盒生成器 + 图鉴筛选
  const [miningTier, setMiningTier] = useState<MiningTierId>('di-garden')
  const [miningOutcome, setMiningOutcome] = useState<MiningOutcomeId>('random')
  const [miningRoll, setMiningRoll] = useState(0)
  const [veinGrade, setVeinGrade] = useState<'全部' | SourceVeinPattern['grade']>('全部')
  const [treasureGroup, setTreasureGroup] = useState<'全部' | MiningTreasureCategory['group']>('全部')

  // Tab 5: 物品扩写 + 隐藏支线筛选
  const [itemCat, setItemCat] = useState<'全部' | ExpandedItemLoreEntry['category']>('全部')
  const [questRegion, setQuestRegion] = useState<'全部' | RegionTag>('全部')
  const [loreKw, setLoreKw] = useState('')

  const blueprint = useMemo(
    () => generateTribulationBlueprint(selectedRealm, selectedTalent),
    [selectedRealm, selectedTalent],
  )

  const miningScenario = useMemo(
    () => generateMiningScenario(miningTier, miningOutcome, miningRoll),
    [miningTier, miningOutcome, miningRoll],
  )

  const filteredSutras = useMemo(() => {
    const q = sutraKw.trim().toLowerCase()
    return EXPANDED_SUTRAS.filter((s) => {
      if (sutraCat !== '全部' && s.category !== sutraCat) return false
      if (!q) return true
      return (
        s.name.toLowerCase().includes(q) ||
        s.origin.toLowerCase().includes(q) ||
        s.canonRawInfo.toLowerCase().includes(q) ||
        s.expandedMechanics.some((m) => m.toLowerCase().includes(q)) ||
        s.bestBuildAndRoute.toLowerCase().includes(q)
      )
    })
  }, [sutraCat, sutraKw])

  const filteredPhysiques = useMemo(() => {
    const q = phyKw.trim().toLowerCase()
    return EXPANDED_PHYSIQUES.filter((p) => {
      if (phyCat !== '全部' && p.category !== phyCat) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.canonRawInfo.toLowerCase().includes(q) ||
        p.signatureVisions.some((v) => v.toLowerCase().includes(q)) ||
        p.bestSutraAndHaremSynergy.toLowerCase().includes(q)
      )
    })
  }, [phyCat, phyKw])

  const filteredVeins = useMemo(
    () =>
      veinGrade === '全部'
        ? SOURCE_VEIN_PATTERNS
        : SOURCE_VEIN_PATTERNS.filter((v) => v.grade === veinGrade),
    [veinGrade],
  )

  const filteredTreasures = useMemo(
    () =>
      treasureGroup === '全部'
        ? MINING_TREASURE_CATEGORIES
        : MINING_TREASURE_CATEGORIES.filter((t) => t.group === treasureGroup),
    [treasureGroup],
  )

  const filteredItems = useMemo(() => {
    const q = loreKw.trim().toLowerCase()
    return EXPANDED_ITEM_LORE.filter((item) => {
      if (itemCat !== '全部' && item.category !== itemCat) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.canonGap.toLowerCase().includes(q) ||
        item.expandedDetail.toLowerCase().includes(q)
      )
    })
  }, [itemCat, loreKw])

  const filteredQuests = useMemo(() => {
    const q = loreKw.trim().toLowerCase()
    return HIDDEN_SIDE_QUESTS.filter((hq) => {
      if (questRegion !== '全部' && hq.region !== questRegion) return false
      if (!q) return true
      return (
        hq.title.toLowerCase().includes(q) ||
        hq.canonGap.toLowerCase().includes(q) ||
        hq.expandedPlotArc.some((a) => a.toLowerCase().includes(q)) ||
        hq.snatchableRewards.toLowerCase().includes(q)
      )
    })
  }, [questRegion, loreKw])

  const questRegions = useMemo(() => {
    const set = new Set<RegionTag>()
    for (const q of HIDDEN_SIDE_QUESTS) set.add(q.region)
    return ['全部', ...Array.from(set)] as ('全部' | RegionTag)[]
  }, [])

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">同人二创扩展工坊（原著留白深挖 · 渡劫/帝经/体质/挖矿/支线）</h1>
        <p className="page-subtitle">
          专为<strong>「不抄叶凡老路、挖掘原著一笔带过设定」</strong>的同人作者打造！每条内容均严格区分{' '}
          <span className="tag tag-jade" style={{ verticalAlign: 'middle' }}>
            原著实证锚点（点章号直读原文）
          </span>{' '}
          与{' '}
          <span className="tag tag-accent" style={{ verticalAlign: 'middle' }}>
            同人二创扩写（可直接落笔）
          </span>
          ，解决功法无描述、渡劫难分级、挖矿没灵感、支线挖不透四大卡文痛点！
        </p>
      </header>

      <div className="toolbar-row" style={{ marginBottom: 18 }}>
        <div className="pill-group" role="tablist" aria-label="二创扩展专题">
          <button
            type="button"
            className={`pill-btn ${activeTab === 'tribulation' ? 'active' : ''}`}
            onClick={() => onChangeTab('tribulation')}
          >
            <Zap size={15} />
            <span>渡劫推演与天才分级 (54 情景)</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${activeTab === 'sutras' ? 'active' : ''}`}
            onClick={() => onChangeTab('sutras')}
          >
            <ScrollText size={15} />
            <span>帝经与留白秘术 ({EXPANDED_SUTRAS.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${activeTab === 'physiques' ? 'active' : ''}`}
            onClick={() => onChangeTab('physiques')}
          >
            <Flame size={15} />
            <span>特殊体质深扩 ({EXPANDED_PHYSIQUES.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${activeTab === 'mining' ? 'active' : ''}`}
            onClick={() => onChangeTab('mining')}
          >
            <Pickaxe size={15} />
            <span>源矿挖矿与赌石盲盒 ({SOURCE_VEIN_PATTERNS.length + MINING_TREASURE_CATEGORIES.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${activeTab === 'lore' ? 'active' : ''}`}
            onClick={() => onChangeTab('lore')}
          >
            <Compass size={15} />
            <span>宝物扩写与隐藏支线 ({EXPANDED_ITEM_LORE.length + HIDDEN_SIDE_QUESTS.length})</span>
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: 渡劫推演与天才分级 ==================== */}
      {activeTab === 'tribulation' && (
        <div>
          <section className="simulator-panel" aria-label="交互式天劫情景推演器">
            <div className="simulator-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Zap size={18} color="var(--c-accent)" />
                  <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
                    交互式「天劫情景写作推演器」（9 大境界 × 6 档天才 = 54 套预设剧本）
                  </h2>
                </div>
                <p style={{ fontSize: 13, color: 'var(--c-text-2)', margin: '4px 0 0' }}>
                  点选你主角当前的<strong>渡劫境界</strong>与<strong>天才档位</strong>，立刻生成对应的劫云规模、雷劫波次、是否引出帝兵虚影与少年大帝人形闪电，以及可直接改写的示范描写！
                </p>
              </div>
              <button
                type="button"
                className={`pin-btn ${isPinned(`trib-${selectedRealm}-${selectedTalent}`) ? 'pinned' : ''}`}
                onClick={() =>
                  onTogglePin({
                    id: `trib-${selectedRealm}-${selectedTalent}`,
                    sourceModule: 'expansion',
                    title: `渡劫预设：${blueprint.realmName} × ${blueprint.talentName}`,
                    subtitle: blueprint.severityBadge,
                    snippet: `${blueprint.cloudScaleAndVisuals} 帝兵：${blueprint.imperialWeaponEchoes} 少年大帝：${blueprint.youngEmperors}`,
                  })
                }
              >
                <Pin size={13} />
                <span>
                  {isPinned(`trib-${selectedRealm}-${selectedTalent}`) ? '已钉选此剧本' : '钉此剧本到写作板'}
                </span>
              </button>
            </div>

            <div className="simulator-controls">
              <div>
                <div className="simulator-step-label">① 选择当前渡劫境界</div>
                <div className="pill-group">
                  {TRIBULATION_REALMS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className={`pill-btn ${selectedRealm === r.id ? 'active' : ''}`}
                      onClick={() => setSelectedRealm(r.id)}
                    >
                      {r.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="simulator-step-label">② 选择主角当前天才层级（禁数 / 体质）</div>
                <div className="pill-group">
                  {TALENT_TIERS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`pill-btn ${selectedTalent === t.id ? 'active' : ''}`}
                      onClick={() => setSelectedTalent(t.id)}
                    >
                      {t.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="simulator-output">
              <div className="simulator-output-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span
                    className={`tag ${
                      blueprint.severityTone === 'danger'
                        ? 'tag-danger'
                        : blueprint.severityTone === 'accent'
                          ? 'tag-accent'
                          : 'tag-jade'
                    }`}
                    style={{ fontWeight: 700 }}
                  >
                    {blueprint.severityBadge}
                  </span>
                  <span className="tag">{blueprint.realmName}</span>
                  <span className="tag">{blueprint.talentName}</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--c-text-2)' }}>
                  原著对照：
                  <ChapterLinkText
                    text={blueprint.canonAnchor}
                    highlight="天劫"
                    onOpenChapter={onOpenChapter}
                  />
                </div>
              </div>

              <div className="grid-2" style={{ marginTop: 12 }}>
                <div className="sim-box">
                  <div className="sim-box-title">一、劫云规模与天地异象</div>
                  <p>{blueprint.cloudScaleAndVisuals}</p>
                  <div className="sim-box-title" style={{ marginTop: 12 }}>
                    二、雷劫波次与逐层演进
                  </div>
                  <ul className="detail-list">
                    {blueprint.waves.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>

                <div className="sim-box">
                  <div className="sim-box-title">三、帝兵虚影 / 大道宝瓶判定</div>
                  <p>{blueprint.imperialWeaponEchoes}</p>

                  <div className="sim-box-title" style={{ marginTop: 12 }}>
                    四、少年大帝人形闪电判定
                  </div>
                  <p>{blueprint.youngEmperors}</p>

                  <div className="sim-box-title" style={{ marginTop: 12 }}>
                    五、渡劫爆爽收益 & 「借劫杀人」战术
                  </div>
                  <p>{blueprint.lootAndRewards}</p>
                  <p style={{ marginTop: 6, color: 'var(--c-accent)' }}>
                    <strong>战术延伸：</strong>
                    {blueprint.borrowTribulationTactic}
                  </p>
                </div>
              </div>

              <div className="advisory-box tip" style={{ marginTop: 12, marginBottom: 8 }}>
                <div className="advisory-title">
                  <Sparkles size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
                  可直接套用/改写的遮天风渡劫示范段落
                </div>
                <div className="advisory-body" style={{ fontStyle: 'italic' }}>
                  “{blueprint.sampleProse}”
                </div>
              </div>

              <div className="advisory-box warning" style={{ margin: 0 }}>
                <div className="advisory-body">{blueprint.antiCollapseTip}</div>
              </div>
            </div>
          </section>

          <h2 className="section-heading">
            <Flame size={20} color="var(--c-accent)" />
            <span>一、遮天「天才 6 档分级」与八禁 / 神禁权威考据（彻底理清“九禁”误区）</span>
          </h2>

          <div className="grid-2">
            {TALENT_TIERS.map((t) => (
              <article key={t.id} className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">{t.name}</h3>
                    <div className="card-meta" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                      越级跨度：{t.forbiddenSpan}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="secondary-btn"
                    style={{ minHeight: 30, padding: '0 10px', fontSize: 12 }}
                    onClick={() => {
                      setSelectedTalent(t.id)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    带入上方推演
                  </button>
                </div>

                <div className="kv-row">
                  <span className="kv-label">战力画像</span>
                  <span className="kv-val">{t.combatDesc}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">代表人物</span>
                  <span className="kv-val">{t.canonExamples}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">天劫增幅</span>
                  <span className="kv-val" style={{ color: 'var(--c-danger)' }}>
                    {t.tribulationModifier}
                  </span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">原著锚点</span>
                  <span className="kv-val">
                    <ChapterLinkText text={t.canonAnchor} onOpenChapter={onOpenChapter} />
                  </span>
                </div>
                <div className="advisory-box tip" style={{ marginTop: 10, marginBottom: 0 }}>
                  <div className="advisory-body">{t.fanficClarification}</div>
                </div>
              </article>
            ))}
          </div>

          <h2 className="section-heading">
            <BookOpen size={20} color="var(--c-jade)" />
            <span>二、原著 6 大里程碑天劫标尺（点击章号直读辰东原版描写）</span>
          </h2>

          <div className="grid-2">
            {CANON_TRIBULATION_BENCHMARKS.map((b) => (
              <article key={b.id} className="card">
                <div className="card-header">
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span className="tag tag-accent">{b.realm}</span>
                      <span className="tag tag-jade">{b.talentLevel}</span>
                    </div>
                    <h3 className="card-title">{b.title}</h3>
                  </div>
                </div>
                <div className="kv-row">
                  <span className="kv-label">原著章节</span>
                  <span className="kv-val">
                    <ChapterLinkText text={b.canonChapter} highlight="天劫" onOpenChapter={onOpenChapter} />
                  </span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">雷劫异象</span>
                  <span className="kv-val">{b.phenomena}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">同人参考</span>
                  <span className="kv-val" style={{ color: 'var(--c-jade)' }}>
                    {b.outcomeAndUse}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: 帝经与留白秘术补全 ==================== */}
      {activeTab === 'sutras' && (
        <div>
          <div className="toolbar-row">
            <div className="pill-group" role="tablist">
              {(['全部', '人族古皇帝经', '太古皇经与天功', '一笔带过绝世秘术'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill-btn ${sutraCat === cat ? 'active' : ''}`}
                  onClick={() => setSutraCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="search-field-wrap">
              <Search size={15} />
              <input
                type="text"
                className="inline-input"
                value={sutraKw}
                onChange={(e) => setSutraKw(e.target.value)}
                placeholder="搜帝经名、秘术招式、流派（如 乱古 / 补天 / 渡劫 / 虚空）…"
              />
            </div>
          </div>

          <div className="grid-2">
            {filteredSutras.map((s) => {
              const pid = `exp-sutra-${s.id}`
              return (
                <article key={s.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span className="tag tag-accent">{s.category}</span>
                        <span className="tag">{s.origin}</span>
                      </div>
                      <h3 className="card-title">{s.name}</h3>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${isPinned(pid) ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pid,
                          sourceModule: 'expansion',
                          title: `扩写功法 · ${s.name}`,
                          subtitle: s.origin,
                          snippet: `${s.expandedMechanics[0]} 视觉：${s.visualImagery}`,
                        })
                      }
                    >
                      <Pin size={13} />
                      <span>{isPinned(pid) ? '已钉选' : '钉选'}</span>
                    </button>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">原著实证</span>
                    <span className="kv-val">
                      <ChapterLinkText text={s.canonAnchor} onOpenChapter={onOpenChapter} />
                      <div style={{ fontSize: 12.5, color: 'var(--c-text-3)', marginTop: 2 }}>
                        {s.canonRawInfo}
                      </div>
                    </span>
                  </div>

                  <div className="exp-block">
                    <div className="exp-block-title">同人二创扩写 · 具体修法与核心招式（可直接落笔）</div>
                    <ul className="detail-list">
                      {s.expandedMechanics.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="kv-row" style={{ marginTop: 8 }}>
                    <span className="kv-label">画面词库</span>
                    <span className="kv-val" style={{ fontStyle: 'italic', color: 'var(--c-text)' }}>
                      {s.visualImagery}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">隐患代价</span>
                    <span className="kv-val" style={{ color: 'var(--c-danger)' }}>
                      {s.drawbackOrCost}
                    </span>
                  </div>
                  <div className="advisory-box tip" style={{ marginTop: 10, marginBottom: 0 }}>
                    <div className="advisory-body">
                      <strong>最佳适配路线：</strong>
                      {s.bestBuildAndRoute}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: 特殊体质深度扩展 ==================== */}
      {activeTab === 'physiques' && (
        <div>
          <div className="toolbar-row">
            <div className="pill-group" role="tablist">
              {(
                ['全部', '至强帝姿体质', '特殊神王与仙灵体质', '太古血脉与圣灵', '凡体与灵体扩写'] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill-btn ${phyCat === cat ? 'active' : ''}`}
                  onClick={() => setPhyCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="search-field-wrap">
              <Search size={15} />
              <input
                type="text"
                className="inline-input"
                value={phyKw}
                onChange={(e) => setPhyKw(e.target.value)}
                placeholder="搜体质名、异象、瞳术（如 太上仙体 / 武道天眼 / 圣灵）…"
              />
            </div>
          </div>

          <div className="grid-2">
            {filteredPhysiques.map((p) => {
              const pid = `exp-phy-${p.id}`
              return (
                <article key={p.id} className="card">
                  <div className="card-header">
                    <div>
                      <span className="tag tag-accent" style={{ marginBottom: 4 }}>
                        {p.category}
                      </span>
                      <h3 className="card-title">{p.name}</h3>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${isPinned(pid) ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pid,
                          sourceModule: 'expansion',
                          title: `体质深扩 · ${p.name}`,
                          subtitle: p.category,
                          snippet: `${p.signatureVisions[0]} 搭配：${p.bestSutraAndHaremSynergy}`,
                        })
                      }
                    >
                      <Pin size={13} />
                      <span>{isPinned(pid) ? '已钉选' : '钉选'}</span>
                    </button>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">原著实证</span>
                    <span className="kv-val">
                      <ChapterLinkText text={p.canonAnchor} onOpenChapter={onOpenChapter} />
                      <div style={{ fontSize: 12.5, color: 'var(--c-text-3)', marginTop: 2 }}>
                        {p.canonRawInfo}
                      </div>
                    </span>
                  </div>

                  <div className="exp-block">
                    <div className="exp-block-title">本命异象完整描写（可直接套用战斗画面）</div>
                    <ul className="detail-list">
                      {p.signatureVisions.map((v, idx) => (
                        <li key={idx}>{v}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="kv-row" style={{ marginTop: 8 }}>
                    <span className="kv-label">觉醒轨迹</span>
                    <span className="kv-val">{p.awakeningStages}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">短板诅咒</span>
                    <span className="kv-val" style={{ color: 'var(--c-danger)' }}>
                      {p.curseOrWeakness}
                    </span>
                  </div>
                  <div className="advisory-box tip" style={{ marginTop: 10, marginBottom: 0 }}>
                    <div className="advisory-body">
                      <strong>帝经与后宫联动：</strong>
                      {p.bestSutraAndHaremSynergy}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: 源矿挖矿与赌石盲盒 ==================== */}
      {activeTab === 'mining' && (
        <div>
          <section className="simulator-panel" aria-label="源矿挖矿与切石盲盒生成器">
            <div className="simulator-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Dices size={18} color="var(--c-accent)" />
                  <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
                    交互式「切石 / 挖矿奇遇盲盒生成器」（写赌石暴富 & 坑仇敌一键出剧本）
                  </h2>
                </div>
                <p style={{ fontSize: 13, color: 'var(--c-text-2)', margin: '4px 0 0' }}>
                  选定石坊/古矿档位与想要的剧情走向，一键生成「石皮外观 → 源天眼征兆 → 切开异象 → 掉落奇珍/大凶 → 全场震惊反应」完整爽章脚本！
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="primary-btn"
                  style={{ flex: 'none', padding: '0 16px', minHeight: 36 }}
                  onClick={() => setMiningRoll((r) => r + 1)}
                >
                  <Dices size={15} />
                  <span>开启源天眼 · 换一石/换一矿</span>
                </button>
                <button
                  type="button"
                  className={`pin-btn ${isPinned(`mine-${miningScenario.stoneName}`) ? 'pinned' : ''}`}
                  onClick={() =>
                    onTogglePin({
                      id: `mine-${miningScenario.stoneName}`,
                      sourceModule: 'expansion',
                      title: `挖矿/切石剧本 · ${miningScenario.stoneName}`,
                      subtitle: `${miningScenario.tierLabel} · 估值 ${miningScenario.trueValue}`,
                      snippet: `${miningScenario.itemDetail} 钩子：${miningScenario.nextPlotHook}`,
                    })
                  }
                >
                  <Pin size={13} />
                  <span>{isPinned(`mine-${miningScenario.stoneName}`) ? '已钉选' : '钉到写作板'}</span>
                </button>
              </div>
            </div>

            <div className="simulator-controls">
              <div>
                <div className="simulator-step-label">① 选择赌石石坊 / 源矿地点档位</div>
                <div className="pill-group">
                  {MINING_TIERS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`pill-btn ${miningTier === t.id ? 'active' : ''}`}
                      onClick={() => setMiningTier(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="simulator-step-label">② 选择想要的剧情爽点走向</div>
                <div className="pill-group">
                  {MINING_OUTCOMES.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`pill-btn ${miningOutcome === o.id ? 'active' : ''}`}
                      onClick={() => setMiningOutcome(o.id)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="simulator-output">
              <div className="simulator-output-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="tag tag-accent" style={{ fontWeight: 700 }}>
                    {miningScenario.outcomeLabel}
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 700 }}>{miningScenario.stoneName}</span>
                  <span className="tag tag-jade">投入：{miningScenario.costEstimate}</span>
                  <span className="tag tag-danger">实值：{miningScenario.trueValue}</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--c-text-2)' }}>
                  原著对照：
                  <ChapterLinkText text={miningScenario.canonAnchor} onOpenChapter={onOpenChapter} />
                </div>
              </div>

              <div className="grid-2" style={{ marginTop: 12 }}>
                <div className="sim-box">
                  <div className="sim-box-title">第一步：石皮外观 & 源天眼透视征兆</div>
                  <p>
                    <strong>外相：</strong>
                    {miningScenario.outerAppearance}
                  </p>
                  <p style={{ marginTop: 6, color: 'var(--c-accent)' }}>
                    <strong>源天眼看破：</strong>
                    {miningScenario.sourceEyeSign}
                  </p>
                  <div className="sim-box-title" style={{ marginTop: 10 }}>
                    第二步：解石手法 & 破石瞬间异象
                  </div>
                  <p>{miningScenario.cuttingProcess}</p>
                  <p style={{ marginTop: 6, fontStyle: 'italic' }}>{miningScenario.revealVision}</p>
                </div>

                <div className="sim-box">
                  <div className="sim-box-title">第三步：切出奇珍 / 大凶实况</div>
                  <p style={{ fontWeight: 600, color: 'var(--c-text)' }}>{miningScenario.itemDetail}</p>
                  <div className="sim-box-title" style={{ marginTop: 10 }}>
                    第四步：围观群众反应 & 后续剧情钩子
                  </div>
                  <p>{miningScenario.crowdReaction}</p>
                  <p style={{ marginTop: 6, color: 'var(--c-jade)' }}>
                    <strong>下一步推剧情：</strong>
                    {miningScenario.nextPlotHook}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <h2 className="section-heading">
            <Compass size={20} color="var(--c-accent)" />
            <span>一、源矿龙脉风水格局 & 源天术独门秘法（含红毛诅咒破解法）</span>
          </h2>

          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="pill-group">
              {(['全部', '基础龙脉', '绝世神脉', '大凶死地', '源术秘法'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`pill-btn ${veinGrade === g ? 'active' : ''}`}
                  onClick={() => setVeinGrade(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {filteredVeins.map((v) => (
              <article key={v.id} className="card">
                <div className="card-header">
                  <div>
                    <span
                      className={`tag ${
                        v.grade === '大凶死地'
                          ? 'tag-danger'
                          : v.grade === '绝世神脉'
                            ? 'tag-accent'
                            : 'tag-jade'
                      }`}
                      style={{ marginBottom: 4 }}
                    >
                      {v.grade}
                    </span>
                    <h3 className="card-title">{v.name}</h3>
                  </div>
                </div>
                <div className="kv-row">
                  <span className="kv-label">原著锚点</span>
                  <span className="kv-val">
                    <ChapterLinkText text={v.canonAnchor} onOpenChapter={onOpenChapter} />
                  </span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">地形征兆</span>
                  <span className="kv-val">{v.terrainSigns}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">源术原理</span>
                  <span className="kv-val">{v.expandedMechanics}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">常见产出</span>
                  <span className="kv-val" style={{ color: 'var(--c-jade)' }}>
                    {v.typicalFinds}
                  </span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">凶险反制</span>
                  <span className="kv-val" style={{ color: 'var(--c-danger)' }}>
                    {v.riskAndCounter}
                  </span>
                </div>
              </article>
            ))}
          </div>

          <h2 className="section-heading">
            <Gem size={20} color="var(--c-jade)" />
            <span>二、挖矿 & 切石全品类掉落图鉴（16 大奇珍与反杀陷阱）</span>
          </h2>

          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="pill-group">
              {(['全部', '奇源与神液', '封存古药与奇虫', '古器经文与石胎', '大凶与反杀陷阱'] as const).map(
                (grp) => (
                  <button
                    key={grp}
                    type="button"
                    className={`pill-btn ${treasureGroup === grp ? 'active' : ''}`}
                    onClick={() => setTreasureGroup(grp)}
                  >
                    {grp}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="grid-2">
            {filteredTreasures.map((t) => (
              <article key={t.id} className="card">
                <div className="card-header">
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span className="tag">{t.group}</span>
                      <span
                        className={`tag ${
                          t.rarity === '绝命大凶'
                            ? 'tag-danger'
                            : t.rarity === '惊世'
                              ? 'tag-accent'
                              : 'tag-jade'
                        }`}
                      >
                        {t.rarity}
                      </span>
                    </div>
                    <h3 className="card-title">{t.name}</h3>
                  </div>
                </div>
                <div className="kv-row">
                  <span className="kv-label">原著锚点</span>
                  <span className="kv-val">
                    <ChapterLinkText text={t.canonAnchor} onOpenChapter={onOpenChapter} />
                  </span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">外相质感</span>
                  <span className="kv-val">{t.appearanceCue}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">深度用途</span>
                  <span className="kv-val">{t.expandedLoreAndUse}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">估值参考</span>
                  <span className="kv-val" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                    {t.priceOrValue}
                  </span>
                </div>
                <div className="advisory-box tip" style={{ marginTop: 10, marginBottom: 0 }}>
                  <div className="advisory-body">
                    <strong>爽文名场面用法：</strong>
                    {t.sceneHook}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 5: 宝物丹药扩写与隐藏支线 ==================== */}
      {activeTab === 'lore' && (
        <div>
          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="search-field-wrap" style={{ minWidth: 0, flex: '1 1 240px' }}>
              <Search size={15} />
              <input
                type="text"
                className="inline-input"
                value={loreKw}
                onChange={(e) => setLoreKw(e.target.value)}
                placeholder="搜仙金、炼丹、悟道茶、天璇、秦岭、禁区支线…"
              />
            </div>
          </div>

          <h2 className="section-heading" style={{ marginTop: 8 }}>
            <Sparkles size={20} color="var(--c-accent)" />
            <span>一、原著一笔带过的法宝、炼器、丹药、阵纹与日常物品深度扩写（{filteredItems.length} 项）</span>
          </h2>

          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="pill-group">
              {(['全部', '仙金与炼器扩写', '炼丹与灵药扩写', '阵纹与空间宝物', '科技修仙与奇物'] as const).map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    className={`pill-btn ${itemCat === c ? 'active' : ''}`}
                    onClick={() => setItemCat(c)}
                  >
                    {c}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="grid-2">
            {filteredItems.map((item) => {
              const pid = `exp-item-${item.id}`
              return (
                <article key={item.id} className="card">
                  <div className="card-header">
                    <div>
                      <span className="tag tag-accent" style={{ marginBottom: 4 }}>
                        {item.category}
                      </span>
                      <h3 className="card-title">{item.name}</h3>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${isPinned(pid) ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pid,
                          sourceModule: 'expansion',
                          title: `物品扩写 · ${item.name}`,
                          subtitle: item.category,
                          snippet: item.expandedDetail,
                        })
                      }
                    >
                      <Pin size={13} />
                      <span>{isPinned(pid) ? '已钉选' : '钉选'}</span>
                    </button>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">原著留白</span>
                    <span className="kv-val">
                      <ChapterLinkText text={item.canonAnchor} onOpenChapter={onOpenChapter} />
                      <div style={{ fontSize: 12.5, color: 'var(--c-text-3)', marginTop: 2 }}>
                        {item.canonGap}
                      </div>
                    </span>
                  </div>
                  <div className="exp-block">
                    <div className="exp-block-title">二创细化规则与具象细节</div>
                    <p style={{ fontSize: 13.5, lineHeight: 1.68, margin: 0 }}>{item.expandedDetail}</p>
                  </div>
                  <div className="advisory-box tip" style={{ marginTop: 10, marginBottom: 0 }}>
                    <div className="advisory-body">
                      <strong>落笔场景示范：</strong>
                      {item.sceneWritingCue}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <h2 className="section-heading">
            <Compass size={20} color="var(--c-jade)" />
            <span>二、原著未写透的 12 条「黄金隐藏剧情支线」（脱离叶凡走出独立爽线！）</span>
          </h2>

          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="pill-group">
              {questRegions.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  className={`pill-btn ${questRegion === reg ? 'active' : ''}`}
                  onClick={() => setQuestRegion(reg)}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {filteredQuests.map((hq) => {
              const pid = `exp-hq-${hq.id}`
              return (
                <article key={hq.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span className="tag tag-jade">{hq.region}</span>
                        <span className="tag tag-accent">{hq.recommendedStage}</span>
                      </div>
                      <h3 className="card-title">{hq.title}</h3>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${isPinned(pid) ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pid,
                          sourceModule: 'expansion',
                          title: `隐藏支线 · ${hq.title}`,
                          subtitle: `${hq.region} · ${hq.recommendedStage}`,
                          snippet: `收益：${hq.snatchableRewards} 红颜/势力：${hq.haremAndFactionImpact}`,
                        })
                      }
                    >
                      <Pin size={13} />
                      <span>{isPinned(pid) ? '已钉选' : '钉选'}</span>
                    </button>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">原著埋线</span>
                    <span className="kv-val">
                      <ChapterLinkText text={hq.canonAnchor} onOpenChapter={onOpenChapter} />
                      <div style={{ fontSize: 12.5, color: 'var(--c-text-3)', marginTop: 2 }}>
                        {hq.canonGap}
                      </div>
                    </span>
                  </div>

                  <div className="exp-block">
                    <div className="exp-block-title">同人完整展开剧本（起 · 承 · 转 · 合）</div>
                    <ul className="detail-list">
                      {hq.expandedPlotArc.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="kv-row" style={{ marginTop: 8 }}>
                    <span className="kv-label">可收宝物</span>
                    <span className="kv-val" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                      {hq.snatchableRewards}
                    </span>
                  </div>
                  <div className="advisory-box tip" style={{ marginTop: 10, marginBottom: 0 }}>
                    <div className="advisory-body">
                      <strong>红颜与势力收获：</strong>
                      {hq.haremAndFactionImpact}
                    </div>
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
