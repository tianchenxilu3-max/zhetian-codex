import { CHAPTER_ARCS } from '../data/chapterIndex'
import { CHAPTER_OUTLINES } from '../data/chapterOutlines'
import { CHARACTERS } from '../data/characters'
import { PHYSIQUES, REALM_STAGES, WORLD_MECHANICS } from '../data/cultivation'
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
import { FACTIONS, FORBIDDEN_ZONES, STAR_DOMAINS } from '../data/geography'
import { REGRET_FIXES, SNATCH_LOOTS, STONE_GAMBLING_RECORDS } from '../data/godView'
import { HEROINES } from '../data/heroines'
import { BEIDOU_LANDMARKS, STAR_MAP_NODES } from '../data/maps'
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
import type { SearchHit } from '../types/codex'

const ALL_HITS: SearchHit[] = [
  ...REGRET_FIXES.map((r) => ({
    id: `reg-${r.id}`,
    module: 'godview' as const,
    moduleLabel: '遗憾救赎',
    title: r.title,
    subtitle: `${r.targetCharacters} · ${r.canonChapter}`,
    snippet: `${r.canonTragedy} 介入：${r.bestInterventionWindow} 方案：${r.rescuePlan}`,
    tags: ['意难平', '遗憾', r.category, r.location],
  })),
  ...SNATCH_LOOTS.map((l) => ({
    id: `loot-${l.id}`,
    module: 'godview' as const,
    moduleLabel: '先手截胡',
    title: l.name,
    subtitle: `${l.canonChapter} · ${l.location}（${l.conflictLevel}）`,
    snippet: `${l.exactPlace} ${l.originalStatus} ${l.godViewStrategy}`,
    tags: ['截胡', '上帝视角', '宝物', l.location, l.category],
  })),
  ...STONE_GAMBLING_RECORDS.map((g) => ({
    id: `gmb-${g.id}`,
    module: 'godview' as const,
    moduleLabel: '圣城赌石',
    title: `${g.stoneGarden} · ${g.canonChapter}`,
    subtitle: `切出：${g.cutResult}`,
    snippet: `外观：${g.stoneAppearance} 策略：${g.fanficUse}`,
    tags: ['赌石', '切石', '圣城', '石坊'],
  })),
  ...CHAPTER_ARCS.map((a) => ({
    id: `arc-${a.id}`,
    module: 'godview' as const,
    moduleLabel: '1822章索引',
    title: `${a.chapterRange} ${a.title}`,
    subtitle: `${a.mainRegion} · ${a.yeFanRealm}`,
    snippet: `${a.exactAnchors.join(' ')} 红颜：${a.debutHeroines.join('、')} 人物：${a.debutCharacters.join('、')} 宝物：${a.keyTreasuresAndArts.join('、')}`,
    tags: ['章节', '目录', a.mainRegion],
  })),
  ...COMBAT_ARTS.map((ca) => ({
    id: `ca-${ca.id}`,
    module: 'treasures' as const,
    moduleLabel: '帝术杀阵',
    title: ca.name,
    subtitle: `${ca.category} · ${ca.creatorOrOrigin}（${ca.canonChapter}）`,
    snippet: `${ca.effectAndScale} 获取：${ca.howToObtain}`,
    tags: ['秘术', '帝术', '杀阵', ca.category],
  })),
  ...HEROINES.map((h) => ({
    id: `hr-${h.id}`,
    module: 'heroines' as const,
    moduleLabel: '红颜后宫库',
    title: `${h.name} · ${h.title}`,
    subtitle: `${h.region} · ${h.routeType} · 初登场：${h.firstAppear}`,
    snippet: `性格：${h.personalityTags.join('/')} 嫁妆：${h.physiqueAndDowry} 攻略：${h.conquestHook}`,
    tags: [h.region, h.routeType, ...h.personalityTags],
    targetItemId: h.id,
  })),
  ...TIMELINE_NODES.map((n) => ({
    id: `tl-${n.id}`,
    module: 'timeline' as const,
    moduleLabel: '双轨时间线',
    title: n.title,
    subtitle: `${n.chapterRange} · ${n.yeFanAge}`,
    snippet: `${n.summary} ${n.mainEvents.join(' ')} ${n.parallelEvents.map((p) => `${p.region}:${p.title}:${p.detail}`).join(' ')}`,
    tags: [n.phase, n.yeFanLocation, ...n.tags],
    targetItemId: n.id,
  })),
  ...BEIDOU_LANDMARKS.map((lm) => ({
    id: `lm-${lm.id}`,
    module: 'geography' as const,
    moduleLabel: '北斗交互地标',
    title: lm.name,
    subtitle: `${lm.region} · ${lm.chapters}`,
    snippet: `${lm.highlights} 宝物：${lm.treasures} 附近红颜：${lm.heroinesNearby}`,
    tags: [lm.region, '地图'],
    targetItemId: lm.id,
  })),
  ...STAR_MAP_NODES.map((sn) => ({
    id: `sn-${sn.id}`,
    module: 'geography' as const,
    moduleLabel: '宇宙星图',
    title: sn.name,
    subtitle: `${sn.subtitle} · ${sn.chapters}`,
    snippet: `${sn.overview} 传送：${sn.portalMethod} 宝物：${sn.treasures}`,
    tags: [sn.region, '星图'],
  })),
  ...STAR_DOMAINS.map((d) => ({
    id: `dom-${d.id}`,
    module: 'geography' as const,
    moduleLabel: '地理星域',
    title: d.name,
    subtitle: d.activeChapters,
    snippet: `${d.overview} ${d.keyLocations.join('、')}`,
    tags: [d.regionTag, ...d.keyLocations.slice(0, 3)],
    targetItemId: d.id,
  })),
  ...FORBIDDEN_ZONES.map((z) => ({
    id: `zone-${z.id}`,
    module: 'geography' as const,
    moduleLabel: '生命禁区',
    title: z.name,
    subtitle: `${z.location} · ${z.masters.join(' / ')}`,
    snippet: `${z.rulesAndTraits} ${z.treasuresInside}`,
    tags: ['生命禁区', z.location],
    targetItemId: z.id,
  })),
  ...FACTIONS.map((f) => ({
    id: `fac-${f.id}`,
    module: 'geography' as const,
    moduleLabel: '势力档案',
    title: f.name,
    subtitle: `${f.region} · ${f.imperialWeapon}`,
    snippet: `${f.description} ${f.sutra} ${f.keyCharacters.join('、')}`,
    tags: [f.region, f.category],
    targetItemId: f.id,
  })),
  ...PILLS_AND_HERBS.map((p) => ({
    id: `ph-${p.id}`,
    module: 'treasures' as const,
    moduleLabel: '丹药灵药',
    title: p.name,
    subtitle: `${p.category} · 估价：${p.estimatedPrice}`,
    snippet: `${p.effect} 获取：${p.whereToGet}`,
    tags: [p.category, '丹药', '灵药', '物价'],
  })),
  ...COMMON_ARTIFACTS.map((a) => ({
    id: `art-${a.id}`,
    module: 'treasures' as const,
    moduleLabel: '常用法宝',
    title: a.name,
    subtitle: `${a.tier} · 估价：${a.estimatedPrice}`,
    snippet: `${a.effect} 出处：${a.origin}`,
    tags: ['法宝', a.tier],
  })),
  ...ARTIFACT_TIERS.map((t) => ({
    id: `tier-${t.level}`,
    module: 'treasures' as const,
    moduleLabel: '法宝等级',
    title: `法宝 ${t.level} 阶：${t.name}`,
    subtitle: `${t.realmMatch} · 参考价：${t.priceRange}`,
    snippet: `${t.features} 代表：${t.examples}`,
    tags: ['法宝等级', '物价'],
  })),
  ...MARKET_PRICES.map((mp, idx) => ({
    id: `mp-${idx}`,
    module: 'treasures' as const,
    moduleLabel: '源币物价',
    title: mp.item,
    subtitle: `纯净源：${mp.pricePureSource} | 神源：${mp.priceGodSource}`,
    snippet: mp.note,
    tags: ['物价', mp.category],
  })),
  ...REALM_STAGES.map((r) => ({
    id: `rlm-${r.id}`,
    module: 'cultivation' as const,
    moduleLabel: '修炼境界',
    title: r.name,
    subtitle: `${r.secretRealm} · 寿元：${r.lifespan}`,
    snippet: `${r.subLevels} ${r.combatScale} ${r.breakthroughKey} ${r.writerNote}`,
    tags: [r.secretRealm],
    targetItemId: r.id,
  })),
  ...WORLD_MECHANICS.map((wm) => ({
    id: `wm-${wm.id}`,
    module: 'cultivation' as const,
    moduleLabel: '进阶机制',
    title: wm.title,
    subtitle: wm.category,
    snippet: `${wm.summary} ${wm.details.join(' ')}`,
    tags: [wm.category, '规则'],
  })),
  ...PHYSIQUES.map((p) => ({
    id: `phy-${p.id}`,
    module: 'cultivation' as const,
    moduleLabel: '体质异象',
    title: p.name,
    subtitle: `${p.category} · 代表：${p.representatives.join('、')}`,
    snippet: `${p.traits} ${p.weaknessOrCurse}`,
    tags: [p.category, p.tier],
    targetItemId: p.id,
  })),
  ...NINE_SECRETS.map((s) => ({
    id: `sec-${s.id}`,
    module: 'treasures' as const,
    moduleLabel: '神话九秘',
    title: `${s.name}（${s.creator}）`,
    subtitle: `${s.domain} · ${s.canonChapter}`,
    snippet: `${s.effect} ${s.canonLocation} ${s.writerTips}`,
    tags: ['九秘', s.word],
    targetItemId: s.id,
  })),
  ...SUTRAS.map((s) => ({
    id: `sut-${s.id}`,
    module: 'treasures' as const,
    moduleLabel: '古皇帝经',
    title: s.name,
    subtitle: `${s.bestRealm} · ${s.ownerFaction}`,
    snippet: `${s.specialty} ${s.riskOrLimit}`,
    tags: ['帝经', s.creator],
    targetItemId: s.id,
  })),
  ...WEAPONS.map((w) => ({
    id: `wp-${w.id}`,
    module: 'treasures' as const,
    moduleLabel: '极道帝兵',
    title: w.name,
    subtitle: `${w.owner} · 材质：${w.material}`,
    snippet: w.features,
    tags: [w.category],
    targetItemId: w.id,
  })),
  ...IMMORTAL_METALS.map((m) => ({
    id: `mt-${m.name}`,
    module: 'treasures' as const,
    moduleLabel: '九大仙金',
    title: m.name,
    subtitle: m.attribute,
    snippet: `${m.colorTrait} 代表兵器：${m.famousWeapons}`,
    tags: ['仙金'],
  })),
  ...IMMORTAL_MEDICINES.map((m) => ({
    id: `med-${m.name}`,
    module: 'treasures' as const,
    moduleLabel: '不死神药',
    title: m.name,
    subtitle: m.location,
    snippet: `${m.effect} 关联人物：${m.relatedFigures}`,
    tags: ['不死药'],
  })),
  ...CHARACTERS.map((c) => ({
    id: `ch-${c.id}`,
    module: 'characters' as const,
    moduleLabel: '全角色库',
    title: `${c.name}（${c.aliases}）`,
    subtitle: `${c.faction} · 初登场：${c.firstAppear}`,
    snippet: `${c.physiqueOrPath} ${c.personalityCore} ${c.antiOocTips} ${c.catchphrases.join(' ')}`,
    tags: [c.faction, c.region],
    targetItemId: c.id,
  })),
  ...LORE_MYTH_BUSTS.map((m) => ({
    id: `my-${m.id}`,
    module: 'guide' as const,
    moduleLabel: '设定纠错',
    title: m.topic,
    subtitle: '云读者误区排雷',
    snippet: `误区：${m.wrongClaim} 真相：${m.canonFact}`,
    tags: ['纠错', '龙空考据'],
  })),
  ...OPENING_ARCHETYPES.map((o) => ({
    id: `op-${o.id}`,
    module: 'guide' as const,
    moduleLabel: '开局流派',
    title: o.name,
    subtitle: o.startPoint,
    snippet: `${o.bestFor} ${o.keyAdvice}`,
    tags: ['开局', '同人指南'],
  })),
  ...BUTTERFLY_CASES.map((b) => ({
    id: `bf-${b.id}`,
    module: 'guide' as const,
    moduleLabel: '蝴蝶效应',
    title: b.action,
    subtitle: b.shortTermImpact,
    snippet: `${b.chainReaction} ${b.handlingAdvice}`,
    tags: ['蝴蝶效应'],
  })),
  ...POISON_RULES.map((p) => ({
    id: `po-${p.id}`,
    module: 'guide' as const,
    moduleLabel: '创作心法',
    title: p.title,
    subtitle: p.category,
    snippet: `${p.whyReadersHate} ${p.betterApproach}`,
    tags: ['排雷', '后宫', p.category],
  })),
  ...CANON_TRANSACTIONS.map((tx, idx) => ({
    id: `tx-${idx}`,
    module: 'chapters' as const,
    moduleLabel: '原著实价',
    title: `${tx.item}（${tx.priceText}）`,
    subtitle: `第 ${tx.seq} 章 ${tx.chapterTitle} · 点击直读原文`,
    snippet: tx.quote,
    tags: ['物价', '原著交易', `第${tx.seq}章`],
    targetItemId: String(tx.seq),
  })),
  ...TALENT_TIERS.map((t) => ({
    id: `exp-tal-${t.id}`,
    module: 'expansion' as const,
    moduleLabel: '天才与渡劫',
    title: t.name,
    subtitle: `${t.forbiddenSpan} · ${t.canonAnchor}`,
    snippet: `${t.combatDesc} ${t.tribulationModifier} ${t.fanficClarification}`,
    tags: ['渡劫', '天劫', '八禁', '神禁', '天才分级', '少年大帝'],
    targetItemId: 'tribulation',
  })),
  ...EXPANDED_SUTRAS.map((s) => ({
    id: `exp-sut-${s.id}`,
    module: 'expansion' as const,
    moduleLabel: '帝经秘术扩写',
    title: `${s.name}（二创落笔扩写）`,
    subtitle: `${s.category} · ${s.origin}`,
    snippet: `${s.expandedMechanics.join(' ')} ${s.visualImagery} ${s.bestBuildAndRoute}`,
    tags: ['帝经扩写', '秘术', s.category, '二创'],
    targetItemId: 'sutras',
  })),
  ...EXPANDED_PHYSIQUES.map((p) => ({
    id: `exp-phy-${p.id}`,
    module: 'expansion' as const,
    moduleLabel: '体质深扩',
    title: `${p.name}（体质深度扩写）`,
    subtitle: `${p.category} · ${p.canonAnchor}`,
    snippet: `${p.signatureVisions.join(' ')} ${p.awakeningStages} ${p.bestSutraAndHaremSynergy}`,
    tags: ['体质扩写', '异象', p.category, '二创'],
    targetItemId: 'physiques',
  })),
  ...SOURCE_VEIN_PATTERNS.map((v) => ({
    id: `exp-vein-${v.id}`,
    module: 'expansion' as const,
    moduleLabel: '源矿与龙脉',
    title: v.name,
    subtitle: `${v.grade} · ${v.canonAnchor}`,
    snippet: `${v.terrainSigns} ${v.expandedMechanics} ${v.typicalFinds}`,
    tags: ['源矿', '挖矿', '龙脉', '源术', '赌石', v.grade],
    targetItemId: 'mining',
  })),
  ...MINING_TREASURE_CATEGORIES.map((m) => ({
    id: `exp-mine-${m.id}`,
    module: 'expansion' as const,
    moduleLabel: '挖矿切石图鉴',
    title: m.name,
    subtitle: `${m.group} · ${m.rarity} · ${m.priceOrValue}`,
    snippet: `${m.appearanceCue} ${m.expandedLoreAndUse} ${m.sceneHook}`,
    tags: ['挖矿', '切石', '赌石', '神源', m.group],
    targetItemId: 'mining',
  })),
  ...EXPANDED_ITEM_LORE.map((il) => ({
    id: `exp-item-${il.id}`,
    module: 'expansion' as const,
    moduleLabel: '宝物丹药扩写',
    title: il.name,
    subtitle: `${il.category} · ${il.canonAnchor}`,
    snippet: `${il.expandedDetail} ${il.sceneWritingCue}`,
    tags: ['宝物扩写', '炼丹', '炼器', '仙金', il.category],
    targetItemId: 'lore',
  })),
  ...HIDDEN_SIDE_QUESTS.map((hq) => ({
    id: `exp-hq-${hq.id}`,
    module: 'expansion' as const,
    moduleLabel: '隐藏支线',
    title: hq.title,
    subtitle: `${hq.region} · ${hq.recommendedStage}`,
    snippet: `${hq.canonGap} ${hq.expandedPlotArc.join(' ')} 收获：${hq.snatchableRewards}`,
    tags: ['隐藏支线', '剧情扩写', hq.region],
    targetItemId: 'lore',
  })),
  ...CHAPTER_OUTLINES.map((ch) => ({
    id: `chp-${ch.seq}`,
    module: 'chapters' as const,
    moduleLabel: `第${ch.seq}章细纲`,
    title: `第 ${ch.seq} 章 ${ch.t}`,
    subtitle: `${ch.r} · ${ch.lm} · 点击直读本机原文`,
    snippet: `${ch.s} 人物：${ch.c.join('、')} 物品：${ch.i.join('、')}`,
    tags: [ch.r, ...ch.g, `第${ch.seq}章`, String(ch.seq)],
    targetItemId: String(ch.seq),
  })),
]

export function searchCodex(query: string, limit = 40): SearchHit[] {
  const clean = query.trim().toLowerCase()
  if (!clean) {
    return ALL_HITS.slice(0, 14)
  }
  const tokens = clean.split(/\s+/).filter(Boolean)

  const scored = ALL_HITS.map((item) => {
    const titleL = item.title.toLowerCase()
    const subL = item.subtitle.toLowerCase()
    const tagsL = item.tags.join(' ').toLowerCase()
    const snipL = item.snippet.toLowerCase()

    let score = 0
    for (const tk of tokens) {
      if (titleL.includes(tk)) score += 12
      else if (tagsL.includes(tk)) score += 7
      else if (subL.includes(tk)) score += 5
      else if (snipL.includes(tk)) score += 2
      else return { item, score: 0 }
    }
    return { item, score }
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)

  return scored.slice(0, limit).map((s) => s.item)
}
