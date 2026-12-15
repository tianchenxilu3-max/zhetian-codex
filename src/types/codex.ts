export type ModuleId =
  | 'timeline'
  | 'chapters'
  | 'godview'
  | 'expansion'
  | 'geography'
  | 'cultivation'
  | 'treasures'
  | 'heroines'
  | 'characters'
  | 'guide'

export type RegionTag =
  | '地球'
  | '东荒南域'
  | '东荒北域'
  | '东荒中域'
  | '中州'
  | '北原'
  | '西漠'
  | '南岭'
  | '生命禁区'
  | '紫微古星'
  | '永恒星域'
  | '星空古路'
  | '宇宙全局'

export interface ParallelEvent {
  region: RegionTag
  title: string
  detail: string
  keyFigures: string[]
}

export interface TimelineNode {
  id: string
  order: number
  phase: '远古纪元' | '东荒崛起' | '北域中州' | '星海古路' | '帝路终战'
  title: string
  chapterRange: string
  timeAnchor: string
  yeFanAge: string
  yeFanRealm: string
  yeFanLocation: RegionTag
  worldPowerCeiling: string
  summary: string
  mainEvents: string[]
  parallelEvents: ParallelEvent[]
  opportunities: string[]
  butterflyWarnings: string[]
  relatedRegions: RegionTag[]
  tags: string[]
}

export interface FactionInfo {
  id: string
  name: string
  region: RegionTag
  category:
    | '荒古世家'
    | '东荒圣地'
    | '洞天与大寇'
    | '不朽皇朝'
    | '中州大教'
    | '北原西漠南岭'
    | '太古皇族'
    | '域外势力'
  imperialWeapon: string
  sutra: string
  founderOrPatriarch: string
  keyCharacters: string[]
  powerLevel: string
  stanceToYeFan: string
  description: string
  writerTips: string
}

export interface ForbiddenZone {
  id: string
  name: string
  location: string
  masters: string[]
  dangerLevel: '极危 · 至尊沉睡' | '绝命 · 岁月杀场' | '诡谲 · 皇道杀阵'
  rulesAndTraits: string
  treasuresInside: string
  plotNodes: string
  writerTips: string
}

export interface StarDomain {
  id: string
  name: string
  regionTag: RegionTag
  overview: string
  geographyFeatures: string
  keyLocations: string[]
  activeChapters: string
  suitableFor: string
}

export interface MapLandmark {
  id: string
  name: string
  region: RegionTag
  layer: 'sect' | 'forbidden' | 'loot' | 'heroine'
  x: number
  y: number
  yeFanStep?: number
  chapters: string
  danger: string
  highlights: string
  treasures: string
  heroinesNearby: string
  travelNote: string
}

export interface StarMapNode {
  id: string
  name: string
  subtitle: string
  region: RegionTag
  x: number
  y: number
  portalMethod: string
  chapters: string
  powerLevel: string
  keyFactions: string
  treasures: string
  heroines: string
  overview: string
}

export interface RealmStage {
  id: string
  order: number
  secretRealm: '轮海秘境' | '道宫秘境' | '四极秘境' | '化龙秘境' | '仙台秘境'
  name: string
  subLevels: string
  bodyPart: string
  lifespan: string
  combatScale: string
  breakthroughKey: string
  representatives: string
  writerNote: string
}

export interface EraPowerRow {
  era: string
  chapters: string
  walkingBoss: string
  youngGenius: string
  topDeterrent: string
  note: string
}

export interface PhysiqueEntry {
  id: string
  name: string
  category: '人族至强体质' | '人族特殊体质' | '妖族与太古血脉' | '经典轮海/道宫异象'
  tier: '顶级' | '一流' | '异象'
  traits: string
  weaknessOrCurse: string
  representatives: string[]
  writerTips: string
}

export interface WorldMechanicEntry {
  id: string
  category: '战力极限（八禁/神禁）' | '天劫与雷液' | '长生与活出多世' | '源术赌石与切石' | '域门与星际交通' | '修仙社会与称谓'
  title: string
  summary: string
  details: string[]
  writerUse: string
}

export interface NineSecretEntry {
  id: string
  word: string
  name: string
  creator: string
  domain: string
  effect: string
  canonLocation: string
  canonChapter: string
  snatchDifficulty: '低（早期可谋划）' | '中（需实力或契机）' | '高（重重因果/后期）'
  writerTips: string
}

export interface SutraEntry {
  id: string
  name: string
  creator: string
  ownerFaction: string
  bestRealm: string
  specialty: string
  riskOrLimit: string
}

export interface WeaponEntry {
  id: string
  name: string
  owner: string
  material: string
  category: '人族极道帝兵' | '太古古皇兵' | '仙器与奇兵'
  features: string
}

export interface ArtifactTier {
  level: number
  name: string
  realmMatch: string
  material: string
  priceRange: string
  examples: string
  features: string
}

export interface CommonArtifactEntry {
  id: string
  name: string
  tier: string
  origin: string
  effect: string
  estimatedPrice: string
  writerTips: string
}

export interface PillAndHerbEntry {
  id: string
  name: string
  category: '灵液与日常丹药' | '破境高阶宝丹' | '普通灵药与药王' | '半神药与圣药' | '域外科技进化液'
  realmUse: string
  appearance: string
  effect: string
  estimatedPrice: string
  whereToGet: string
}

export interface PriceItem {
  category: '日常消费与情报' | '丹药与灵药' | '法宝与神料' | '赌石与服务' | '战略重宝'
  item: string
  pricePureSource: string
  priceGodSource: string
  note: string
}

export interface ImmortalMetal {
  name: string
  colorTrait: string
  attribute: string
  famousWeapons: string
  canonStatus: '原著明写七大仙金' | '三部曲/读者补全探讨'
}

export interface ImmortalMedicine {
  name: string
  form: string
  location: string
  effect: string
  relatedFigures: string
}

export interface FireLayer {
  layer: number
  color: string
  dangerThreshold: string
  usage: string
}

export interface SourceTier {
  tier: string
  ratio: string
  appearance: string
  usage: string
}

export interface HeroineEntry {
  id: string
  name: string
  title: string
  region: RegionTag
  faction: string
  firstAppear: string
  routeType:
    | '感情空白 · 强推女主'
    | '意难平必救 · 高人气'
    | '改命/敌转友 · 戏剧张力'
    | '原著官配/高因果 · 慎衡'
    | '殿堂大帝 · 极高门槛'
  personalityTags: string[]
  appearanceKeywords: string
  physiqueAndDowry: string
  canonFate: string
  conquestHook: string
  haremChemistry: string
}

export interface CharacterEntry {
  id: string
  name: string
  aliases: string
  faction:
    | '主角核心团'
    | '弟子与后代'
    | '地球故人与燕国'
    | '人族守护大佬'
    | '东荒与五域天骄'
    | '域外与古路强者'
    | '太古万族'
    | '大帝与禁区至尊'
  firstAppear: string
  region: RegionTag
  physiqueOrPath: string
  appearanceAndVibe: string
  catchphrases: string[]
  personalityCore: string
  arcSummary: string
  antiOocTips: string
}

export interface OpeningArchetype {
  id: string
  name: string
  startPoint: string
  pros: string[]
  cons: string[]
  bestFor: string
  keyAdvice: string
}

export interface LoreMythBust {
  id: string
  topic: string
  wrongClaim: string
  canonFact: string
  sourceNote: string
}

export interface ButterflyCase {
  id: string
  action: string
  shortTermImpact: string
  chainReaction: string
  handlingAdvice: string
}

export interface PoisonRule {
  id: string
  title: string
  category: '后宫流高分心法' | '龙空雷区' | '战力与设定' | '人物与感情'
  whyReadersHate: string
  betterApproach: string
}

export interface LexiconGroup {
  category: string
  items: { phrase: string; usage: string }[]
}

export interface PinnedNote {
  id: string
  sourceModule: ModuleId
  title: string
  subtitle: string
  snippet: string
  pinnedAt: number
}

export interface HaremPlanItem {
  heroineId: string
  name: string
  region: RegionTag
  routeType: string
  stageNote: string
}

export interface WriterProjectState {
  protagonistName: string
  originRegion: RegionTag
  currentTimelineId: string
  currentRealm: string
  goldenFinger: string
  outlineNotes: string
  pinned: PinnedNote[]
  haremRoster: HaremPlanItem[]
}

export interface SearchHit {
  id: string
  module: ModuleId
  moduleLabel: string
  title: string
  subtitle: string
  snippet: string
  tags: string[]
  targetItemId?: string
}

export interface RegretFixEntry {
  id: string
  category: '红颜意难平（必救女主）' | '英烈与挚友意难平' | '故人与宿命遗憾'
  title: string
  targetCharacters: string
  canonChapter: string
  location: RegionTag
  canonTragedy: string
  rootCause: string
  bestInterventionWindow: string
  rescuePlan: string
  butterflyWarning: string
}

export interface SnatchLootEntry {
  id: string
  name: string
  category: '无主宝物/神药' | '功法秘术/传承' | '炼器神料/法宝' | '秘境/科技机缘'
  conflictLevel:
    | '完全无主 · 闭眼先拿'
    | '抢反派的 · 爽感拉满'
    | '共享不冲突 · 不坑叶凡'
    | '高危截胡 · 须控因果'
  canonChapter: string
  location: RegionTag
  exactPlace: string
  originalStatus: string
  minRequirement: string
  godViewStrategy: string
}

export interface StoneGamblingEntry {
  id: string
  stoneGarden: string
  canonChapter: string
  stoneAppearance: string
  cutResult: string
  buyPrice: string
  trueValue: string
  canonWinner: string
  fanficUse: string
}

export interface ChapterArcEntry {
  id: string
  volumeNo: number
  title: string
  chapterRange: string
  yeFanRealm: string
  yeFanAge: string
  mainRegion: RegionTag
  exactAnchors: string[]
  debutCharacters: string[]
  debutHeroines: string[]
  keyTreasuresAndArts: string[]
  summary: string
}

export interface CombatArtEntry {
  id: string
  name: string
  category: '人族古印与拳术' | '大帝禁忌帝术' | '道佛圣术与皇术' | '绝世古杀阵与源阵'
  creatorOrOrigin: string
  canonChapter: string
  effectAndScale: string
  howToObtain: string
  writingCue: string
}

export interface ChapterOutlineItem {
  /** 1..1824 连续标准序号 */
  seq: number
  /** 原著《遮天.txt》分隔块精确索引，用于纯本机零错位秒开原文 */
  b: number
  /** 原著清洗后精确章名 */
  t: string
  /** 地域 */
  r: RegionTag
  /** 本章叶凡境界 */
  lm: string
  /** 45–85 字精炼章节细纲 */
  s: string
  /** 核心出场人物 */
  c: string[]
  /** 核心宝物/丹药/秘术/物价 */
  i: string[]
  /** 里程碑/红颜/赌石/破境/大战/意难平/宝物/物价等标签 */
  g: string[]
}

export interface CanonTransactionRecord {
  seq: number
  chapterTitle: string
  item: string
  priceText: string
  quote: string
}

// ==================== v6.0 同人二创扩展引擎 ====================

export type ExpansionTabId = 'tribulation' | 'sutras' | 'physiques' | 'mining' | 'lore'

export type TalentTierId =
  | 'ordinary'
  | 'elite'
  | 'king-body'
  | 'eight-forbidden'
  | 'god-forbidden'
  | 'taboo-physique'

export type TribulationRealmId =
  | 'lunhai-daogong'
  | 'siji'
  | 'hualong'
  | 'xiantai-1-2'
  | 'zhandao'
  | 'saint'
  | 'saint-king'
  | 'great-saint'
  | 'quasi-emperor'

export interface TalentTierInfo {
  id: TalentTierId
  name: string
  shortLabel: string
  forbiddenSpan: string
  combatDesc: string
  canonExamples: string
  canonAnchor: string
  tribulationModifier: string
  fanficClarification: string
}

export interface TribulationRealmInfo {
  id: TribulationRealmId
  name: string
  shortLabel: string
  canonTriggerRule: string
  canonAnchor: string
  baseMortality: string
}

export interface TribulationBlueprint {
  realmName: string
  talentName: string
  severityBadge: string
  severityTone: 'jade' | 'accent' | 'danger'
  willTrigger: boolean
  canonAnchor: string
  cloudScaleAndVisuals: string
  waves: string[]
  imperialWeaponEchoes: string
  youngEmperors: string
  lootAndRewards: string
  borrowTribulationTactic: string
  sampleProse: string
  antiCollapseTip: string
}

export interface CanonTribulationBenchmark {
  id: string
  title: string
  canonChapter: string
  realm: string
  talentLevel: string
  phenomena: string
  outcomeAndUse: string
}

export interface ExpandedSutraEntry {
  id: string
  name: string
  category: '人族古皇帝经' | '太古皇经与天功' | '一笔带过绝世秘术'
  origin: string
  canonAnchor: string
  canonRawInfo: string
  expandedMechanics: string[]
  visualImagery: string
  drawbackOrCost: string
  bestBuildAndRoute: string
}

export interface ExpandedPhysiqueEntry {
  id: string
  name: string
  category: '至强帝姿体质' | '特殊神王与仙灵体质' | '太古血脉与圣灵' | '凡体与灵体扩写'
  canonAnchor: string
  canonRawInfo: string
  signatureVisions: string[]
  awakeningStages: string
  curseOrWeakness: string
  bestSutraAndHaremSynergy: string
}

export interface SourceVeinPattern {
  id: string
  name: string
  grade: '基础龙脉' | '绝世神脉' | '大凶死地' | '源术秘法'
  canonAnchor: string
  terrainSigns: string
  expandedMechanics: string
  typicalFinds: string
  riskAndCounter: string
}

export interface MiningTreasureCategory {
  id: string
  name: string
  group: '奇源与神液' | '封存古药与奇虫' | '古器经文与石胎' | '大凶与反杀陷阱'
  rarity: '常见' | '稀有' | '惊世' | '绝命大凶'
  canonAnchor: string
  appearanceCue: string
  expandedLoreAndUse: string
  priceOrValue: string
  sceneHook: string
}

export interface GeneratedMiningScenario {
  tierLabel: string
  outcomeLabel: string
  stoneName: string
  costEstimate: string
  trueValue: string
  outerAppearance: string
  sourceEyeSign: string
  cuttingProcess: string
  revealVision: string
  itemDetail: string
  crowdReaction: string
  nextPlotHook: string
  canonAnchor: string
}

export interface ExpandedItemLoreEntry {
  id: string
  name: string
  category: '仙金与炼器扩写' | '炼丹与灵药扩写' | '阵纹与空间宝物' | '科技修仙与奇物'
  canonAnchor: string
  canonGap: string
  expandedDetail: string
  sceneWritingCue: string
}

export interface HiddenSideQuestEntry {
  id: string
  title: string
  region: RegionTag
  recommendedStage: string
  canonAnchor: string
  canonGap: string
  expandedPlotArc: string[]
  snatchableRewards: string
  haremAndFactionImpact: string
}
