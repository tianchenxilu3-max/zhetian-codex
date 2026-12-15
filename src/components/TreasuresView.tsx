import {
  BookMarked,
  BookOpen,
  Calculator,
  Coins,
  Flame,
  FlaskConical,
  Gem,
  Pin,
  Search,
  Sparkles,
  Sword,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  ARTIFACT_TIERS,
  CANON_TRANSACTIONS,
  COMBAT_ARTS,
  COMMON_ARTIFACTS,
  FIRE_LAYERS,
  IMMORTAL_MEDICINES,
  IMMORTAL_METALS,
  MARKET_PRICES,
  NINE_SECRETS,
  PILLS_AND_HERBS,
  SOURCE_TIERS,
  SUTRAS,
  WEAPONS,
} from '../data/treasures'
import type {
  CombatArtEntry,
  ExpansionTabId,
  PillAndHerbEntry,
  PinnedNote,
  PriceItem,
  WeaponEntry,
} from '../types/codex'
import { ChapterLinkText } from './ChapterLinkText'

type TreasureTab = 'prices' | 'pills' | 'artifacts' | 'arts' | 'nine' | 'sutras' | 'metals'

interface TreasuresViewProps {
  onTogglePin: (note: Omit<PinnedNote, 'pinnedAt'>) => void
  isPinned: (id: string) => boolean
  onOpenChapter: (seq: number, highlight?: string) => void
  onOpenExpansion?: (tab: ExpansionTabId) => void
}

export function TreasuresView({
  onTogglePin,
  isPinned,
  onOpenChapter,
  onOpenExpansion,
}: TreasuresViewProps) {
  const [tab, setTab] = useState<TreasureTab>('prices')
  const [priceCat, setPriceCat] = useState<'全部' | PriceItem['category']>('全部')
  const [pillCat, setPillCat] = useState<'全部' | PillAndHerbEntry['category']>('全部')
  const [weaponCat, setWeaponCat] = useState<'全部' | WeaponEntry['category']>('全部')
  const [artCat, setArtCat] = useState<'全部' | CombatArtEntry['category']>('全部')
  const [kw, setKw] = useState('')

  // 源币物价与购买力计算器（含原著实证单位「方源」：1 方源 ≈ 3,300 斤纯净源）
  const [calcAmount, setCalcAmount] = useState('1')
  const [calcUnit, setCalcUnit] = useState<'normal' | 'pure' | 'fang' | 'god'>('god')

  const calcResult = useMemo(() => {
    const raw = parseFloat(calcAmount)
    const num = Number.isFinite(raw) && raw >= 0 ? raw : 0
    const pure =
      calcUnit === 'god'
        ? num * 100000
        : calcUnit === 'fang'
          ? num * 3300
          : calcUnit === 'pure'
            ? num
            : num / 10
    const normal = pure * 10
    const fang = pure / 3300
    const god = pure / 100000

    let tierDesc = '新手起步水平：够买几瓶百草液、基础灵器或在凡俗坊市吃喝无忧。'
    if (pure >= 1000000) {
      tierDesc =
        '顶级大能 / 圣地重宝级财力！可买十万年圣药、完整王者神兵、赌天字号镇园石王，甚至启动跨星系五色祭坛！'
    } else if (pure >= 100000) {
      tierDesc =
        '圣子 / 仙二大能核心身家（1–10 斤神源档）！可买一株完整万年药王、大能兵器、赌圣城天字号奇石或雇佣顶级杀手！'
    } else if (pure >= 10000) {
      tierDesc =
        '化龙 / 圣地长老级身家！可买化龙重器、高阶破境丹、赌地字号奇石园、反复乘坐跨大域域门！'
    } else if (pure >= 500) {
      tierDesc =
        '道宫 / 四极精英级财力！可买千年灵药、高阶道宫或初阶四极神兵、乘坐东荒跨域域门或在圣城酒楼豪掷请客！'
    } else if (pure >= 30) {
      tierDesc =
        '轮海巅峰 / 洞天核心级财力！可买玉蛇兰、赤血宝丹、高阶灵器或去圣城外围石坊小赌怡情。'
    }

    return { pure, normal, fang, god, tierDesc }
  }, [calcAmount, calcUnit])

  const q = kw.trim().toLowerCase()

  const filteredTransactions = useMemo(() => {
    if (!q) return CANON_TRANSACTIONS
    return CANON_TRANSACTIONS.filter(
      (t) =>
        t.item.toLowerCase().includes(q) ||
        t.priceText.toLowerCase().includes(q) ||
        t.quote.toLowerCase().includes(q) ||
        String(t.seq) === q,
    )
  }, [q])

  const filteredPrices = useMemo(() => {
    return MARKET_PRICES.filter((p) => {
      if (priceCat !== '全部' && p.category !== priceCat) return false
      if (!q) return true
      return (
        p.item.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.pricePureSource.toLowerCase().includes(q)
      )
    })
  }, [priceCat, q])

  const filteredPills = useMemo(() => {
    return PILLS_AND_HERBS.filter((p) => {
      if (pillCat !== '全部' && p.category !== pillCat) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.effect.toLowerCase().includes(q) ||
        p.appearance.toLowerCase().includes(q) ||
        p.whereToGet.toLowerCase().includes(q) ||
        p.realmUse.toLowerCase().includes(q)
      )
    })
  }, [pillCat, q])

  const filteredImmortalMeds = useMemo(() => {
    if (!q) return IMMORTAL_MEDICINES
    return IMMORTAL_MEDICINES.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q) ||
        m.form.toLowerCase().includes(q) ||
        m.effect.toLowerCase().includes(q) ||
        m.relatedFigures.toLowerCase().includes(q),
    )
  }, [q])

  const filteredCommonArtifacts = useMemo(() => {
    if (!q) return COMMON_ARTIFACTS
    return COMMON_ARTIFACTS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.tier.toLowerCase().includes(q) ||
        a.origin.toLowerCase().includes(q) ||
        a.effect.toLowerCase().includes(q) ||
        a.writerTips.toLowerCase().includes(q),
    )
  }, [q])

  const filteredWeapons = useMemo(() => {
    return WEAPONS.filter((w) => {
      if (weaponCat !== '全部' && w.category !== weaponCat) return false
      if (!q) return true
      return (
        w.name.toLowerCase().includes(q) ||
        w.owner.toLowerCase().includes(q) ||
        w.material.toLowerCase().includes(q) ||
        w.features.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q)
      )
    })
  }, [weaponCat, q])

  const filteredSutras = useMemo(() => {
    if (!q) return SUTRAS
    return SUTRAS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.creator.toLowerCase().includes(q) ||
        s.ownerFaction.toLowerCase().includes(q) ||
        s.bestRealm.toLowerCase().includes(q) ||
        s.specialty.toLowerCase().includes(q),
    )
  }, [q])

  const filteredCombatArts = useMemo(() => {
    return COMBAT_ARTS.filter((a) => {
      if (artCat !== '全部' && a.category !== artCat) return false
      if (!q) return true
      return (
        a.name.toLowerCase().includes(q) ||
        a.creatorOrOrigin.toLowerCase().includes(q) ||
        a.canonChapter.toLowerCase().includes(q) ||
        a.effectAndScale.toLowerCase().includes(q) ||
        a.howToObtain.toLowerCase().includes(q)
      )
    })
  }, [artCat, q])

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">丹药、法宝十阶、帝术杀阵与全时期源币物价宝库</h1>
        <p className="page-subtitle">
          全面补全写作刚需：内置<strong>实时源币换算器（含「1 方源 ≈ 3,300 斤纯净源」）</strong>、<strong>{CANON_TRANSACTIONS.length} 笔原著实价流水账</strong>、{MARKET_PRICES.length} 项明码物价、{PILLS_AND_HERBS.length} 组丹药灵药奇果、{IMMORTAL_MEDICINES.length} 株完整不死神药、{COMMON_ARTIFACTS.length} 件日常/中阶法宝炼材、{WEAPONS.length} 件极道帝兵/古皇兵/仙器、<strong>{COMBAT_ARTS.length} 项帝术/古印/古杀阵</strong>、神话九秘与 {SUTRAS.length} 部古皇帝经。
        </p>
      </header>

      {onOpenExpansion && (
        <div className="workshop-cta-banner">
          <div style={{ fontSize: 13.5, color: 'var(--c-text-2)' }}>
            <strong style={{ color: 'var(--c-accent)' }}>v6.0 二创深度扩写：</strong>
            原著一笔带过的古皇帝经/秘术没写修法？写挖矿赌石没灵感？直达工坊获取可直接落笔的深度设定！
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="primary-btn"
              style={{ flex: 'none', minHeight: 34, padding: '0 14px', fontSize: 12.5 }}
              onClick={() => onOpenExpansion('sutras')}
            >
              22 部帝经/秘术落笔手册
            </button>
            <button
              type="button"
              className="secondary-btn"
              style={{ minHeight: 34, padding: '0 12px', fontSize: 12.5 }}
              onClick={() => onOpenExpansion('mining')}
            >
              源矿挖矿与赌石盲盒 →
            </button>
            <button
              type="button"
              className="secondary-btn"
              style={{ minHeight: 34, padding: '0 12px', fontSize: 12.5 }}
              onClick={() => onOpenExpansion('lore')}
            >
              物品扩写与 12 条隐藏支线 →
            </button>
          </div>
        </div>
      )}

      <div className="toolbar-row">
        <div className="pill-group" role="tablist">
          <button
            type="button"
            className={`pill-btn ${tab === 'prices' ? 'active' : ''}`}
            onClick={() => setTab('prices')}
          >
            <Coins size={15} />
            <span>源币物价 ({MARKET_PRICES.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'pills' ? 'active' : ''}`}
            onClick={() => setTab('pills')}
          >
            <FlaskConical size={15} />
            <span>丹药与不死药 ({PILLS_AND_HERBS.length + IMMORTAL_MEDICINES.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'artifacts' ? 'active' : ''}`}
            onClick={() => setTab('artifacts')}
          >
            <Sword size={15} />
            <span>法宝与帝兵 ({COMMON_ARTIFACTS.length + WEAPONS.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'arts' ? 'active' : ''}`}
            onClick={() => setTab('arts')}
          >
            <Flame size={15} />
            <span>帝术与杀阵 ({COMBAT_ARTS.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'nine' ? 'active' : ''}`}
            onClick={() => setTab('nine')}
          >
            <Sparkles size={15} />
            <span>神话九秘 (9)</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'sutras' ? 'active' : ''}`}
            onClick={() => setTab('sutras')}
          >
            <BookMarked size={15} />
            <span>古皇帝经 ({SUTRAS.length})</span>
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'metals' ? 'active' : ''}`}
            onClick={() => setTab('metals')}
          >
            <Gem size={15} />
            <span>仙金 &amp; 火域</span>
          </button>
        </div>

        <div className="search-field-wrap">
          <Search size={15} />
          <input
            type="text"
            className="inline-input"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            placeholder="在当前分栏搜丹药、帝兵、物价或材质…"
          />
        </div>
      </div>

      {tab === 'prices' && (
        <div>
          <section className="calc-card" aria-label="源币物价换算器">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calculator size={18} color="var(--c-accent)" />
              <h2 className="card-title" style={{ fontSize: 17 }}>
                北斗「源币」购买力换算器（1 斤神源 = 10 万斤纯净源 · 1 方源 ≈ 3,300 斤纯净源）
              </h2>
            </div>

            <div className="calc-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="src-amount">
                  输入数量（斤）
                </label>
                <input
                  id="src-amount"
                  type="number"
                  min="0"
                  step="any"
                  className="inline-input mono"
                  value={calcAmount}
                  onChange={(e) => setCalcAmount(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="src-unit">
                  选择源单位
                </label>
                <select
                  id="src-unit"
                  className="inline-input"
                  value={calcUnit}
                  onChange={(e) =>
                    setCalcUnit(e.target.value as 'normal' | 'pure' | 'fang' | 'god')
                  }
                >
                  <option value="normal">普通源（斤）</option>
                  <option value="pure">纯净源（斤）</option>
                  <option value="fang">方源（一方 ≈ 3300 斤）</option>
                  <option value="god">神源（斤）</option>
                </select>
              </div>

              <div className="advisory-box loot" style={{ margin: 0 }}>
                <div className="advisory-title">这笔财力在北斗能买什么？</div>
                <div style={{ fontSize: 13 }}>{calcResult.tierDesc}</div>
              </div>
            </div>

            <div className="calc-result-row">
              <div className="kpi-item">
                <span className="kpi-label">折合普通源</span>
                <span className="kpi-val mono">
                  {calcResult.normal.toLocaleString('zh-CN', { maximumFractionDigits: 2 })} 斤
                </span>
              </div>
              <div className="kpi-item">
                <span className="kpi-label">折合纯净源（修仙界标准货币）</span>
                <span className="kpi-val mono" style={{ color: 'var(--c-accent)' }}>
                  {calcResult.pure.toLocaleString('zh-CN', { maximumFractionDigits: 2 })} 斤
                </span>
              </div>
              <div className="kpi-item">
                <span className="kpi-label">折合方源 / 神源</span>
                <span className="kpi-val mono" style={{ color: 'var(--c-jade)' }}>
                  {calcResult.fang.toLocaleString('zh-CN', { maximumFractionDigits: 2 })} 方 ·{' '}
                  {calcResult.god.toLocaleString('zh-CN', { maximumFractionDigits: 4 })} 斤神源
                </span>
              </div>
            </div>
          </section>

          <h2 className="section-heading" style={{ marginTop: 0 }}>
            <Coins size={19} color="var(--c-accent)" />
            <span>
              北斗修仙界实战购物物价对照表（当前显示 {filteredPrices.length} / {MARKET_PRICES.length} 项）
            </span>
          </h2>

          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="pill-group">
              {(
                ['全部', '日常消费与情报', '丹药与灵药', '法宝与神料', '赌石与服务', '战略重宝'] as const
              ).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`pill-btn ${priceCat === c ? 'active' : ''}`}
                  style={{ minHeight: 32, padding: '4px 10px', fontSize: 12 }}
                  onClick={() => setPriceCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>类别</th>
                  <th>商品 / 服务名称</th>
                  <th>纯净源参考价</th>
                  <th>神源折算</th>
                  <th>写作细节备注</th>
                </tr>
              </thead>
              <tbody>
                {filteredPrices.map((row) => (
                  <tr key={row.item}>
                    <td>
                      <span className="tag">{row.category}</span>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--c-text)' }}>{row.item}</td>
                    <td className="mono" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                      {row.pricePureSource}
                    </td>
                    <td className="mono" style={{ color: 'var(--c-jade)' }}>
                      {row.priceGodSource}
                    </td>
                    <td style={{ color: 'var(--c-text-2)' }}>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="section-heading">
            <BookOpen size={19} color="var(--c-jade)" />
            <span>
              原著正文实证交易与悬赏流水账（当前 {filteredTransactions.length} / {CANON_TRANSACTIONS.length} 笔 · 点击章号直读原文）
            </span>
          </h2>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>精准章回</th>
                  <th>交易 / 拍卖 / 悬赏事项</th>
                  <th>原著实价</th>
                  <th>原文依据摘录</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={`${tx.seq}-${tx.item}`}>
                    <td>
                      <button
                        type="button"
                        className="chapter-link-chip"
                        onClick={() => onOpenChapter(tx.seq, tx.item.slice(0, 4))}
                      >
                        <BookOpen size={11} />
                        <span>第 {tx.seq} 章</span>
                      </button>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--c-text)' }}>{tx.item}</td>
                    <td className="mono" style={{ color: 'var(--c-accent)', fontWeight: 700 }}>
                      {tx.priceText}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--c-text-2)' }}>{tx.quote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="section-heading">
            <Gem size={19} color="var(--c-accent)" />
            <span>源的五大品阶与外观特征</span>
          </h2>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>源等级</th>
                  <th>换算比例</th>
                  <th>外观描写</th>
                  <th>主要用途</th>
                </tr>
              </thead>
              <tbody>
                {SOURCE_TIERS.map((s) => (
                  <tr key={s.tier}>
                    <td style={{ fontWeight: 700, color: 'var(--c-text)' }}>{s.tier}</td>
                    <td style={{ color: 'var(--c-accent)', fontWeight: 600 }}>{s.ratio}</td>
                    <td>{s.appearance}</td>
                    <td>{s.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'pills' && (
        <div>
          <div className="card" style={{ marginBottom: 18, background: 'var(--c-surface-2)' }}>
            <strong style={{ fontSize: 13, color: 'var(--c-accent)' }}>
              遮天丹药特色提醒：
            </strong>
            <span style={{ fontSize: 13, color: 'var(--c-text-2)' }}>
              与传统凡人流不同，《遮天》中后期强横修士更崇尚直接炼化<strong>天然药王、圣药、不死神药与神泉</strong>（因天地精气暴烈纯粹）；前期洞天到化龙才高频使用百草液、赤血宝丹、破境丹等人工炼丹，永恒星域则流行高科技「血脉进化液」！
            </span>
          </div>

          <div className="toolbar-row" style={{ marginBottom: 16 }}>
            <div className="pill-group">
              {(
                ['全部', '灵液与日常丹药', '破境高阶宝丹', '普通灵药与药王', '半神药与圣药', '域外科技进化液'] as const
              ).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`pill-btn ${pillCat === c ? 'active' : ''}`}
                  style={{ minHeight: 32, padding: '4px 10px', fontSize: 12 }}
                  onClick={() => setPillCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {filteredPills.map((ph) => {
              const pinId = `ph-${ph.id}`
              const pinned = isPinned(pinId)
              return (
                <article key={ph.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <h3 className="card-title">{ph.name}</h3>
                        <span className="tag tag-jade">{ph.category}</span>
                      </div>
                      <div className="card-meta">适用阶段：{ph.realmUse}</div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'treasures',
                          title: ph.name,
                          subtitle: `${ph.category} · 估价：${ph.estimatedPrice}`,
                          snippet: `${ph.effect} 出处：${ph.whereToGet}`,
                        })
                      }
                    >
                      <Pin size={13} />
                    </button>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">参考物价</span>
                    <span className="kv-val mono" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
                      {ph.estimatedPrice}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">外观描写</span>
                    <span className="kv-val">{ph.appearance}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">核心药效</span>
                    <span className="kv-val">{ph.effect}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">获取途径</span>
                    <span className="kv-val">
                      <ChapterLinkText
                        text={ph.whereToGet}
                        highlight={ph.name.split(/[（(/]/)[0]}
                        onOpenChapter={onOpenChapter}
                      />
                    </span>
                  </div>
                </article>
              )
            })}
          </div>

          <h2 className="section-heading">
            <Sparkles size={19} color="var(--c-accent)" />
            <span>
              宇宙唯一 · 不死神药全录（当前显示 {filteredImmortalMeds.length} / {IMMORTAL_MEDICINES.length} 株 · 大帝延命第二世至宝）
            </span>
          </h2>
          <div className="grid-2">
            {filteredImmortalMeds.map((med) => (
              <article key={med.name} className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">{med.name}</h3>
                    <div className="card-meta">所在方位：{med.location}</div>
                  </div>
                  <span className="tag tag-accent">不死神药</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">形态特征</span>
                  <span className="kv-val">{med.form}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">逆天药效</span>
                  <span className="kv-val">{med.effect}</span>
                </div>
                <div className="kv-row">
                  <span className="kv-label">关联人物</span>
                  <span className="kv-val">{med.relatedFigures}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'artifacts' && (
        <div>
          {!q && (
            <>
              <h2 className="section-heading" style={{ marginTop: 0 }}>
                <Sword size={19} color="var(--c-accent)" />
                <span>一、《遮天》法宝兵器完整十级阶梯与参考估价</span>
              </h2>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>阶位</th>
                      <th>法宝层级名称</th>
                      <th>对应境界</th>
                      <th>常见炼制材质</th>
                      <th>参考物价</th>
                      <th>威能特征与代表</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ARTIFACT_TIERS.map((t) => (
                      <tr key={t.level}>
                        <td className="mono" style={{ fontWeight: 700, color: 'var(--c-accent)' }}>
                          T{t.level}
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--c-text)' }}>{t.name}</td>
                        <td>{t.realmMatch}</td>
                        <td>{t.material}</td>
                        <td className="mono" style={{ color: 'var(--c-jade)', fontWeight: 600 }}>
                          {t.priceRange}
                        </td>
                        <td>
                          <div>{t.features}</div>
                          <div style={{ fontSize: 12, color: 'var(--c-text-3)', marginTop: 4 }}>
                            例：{t.examples}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <h2 className="section-heading">
            <Sparkles size={19} color="var(--c-accent)" />
            <span>
              二、前中期高频实用法宝与奇物图鉴（当前显示 {filteredCommonArtifacts.length} / {COMMON_ARTIFACTS.length} 件）
            </span>
          </h2>
          <div className="grid-2">
            {filteredCommonArtifacts.map((a) => {
              const pinId = `art-${a.id}`
              const pinned = isPinned(pinId)
              return (
                <article key={a.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <h3 className="card-title">{a.name}</h3>
                        <span className="tag tag-accent">{a.tier}</span>
                      </div>
                      <div className="card-meta mono">参考价：{a.estimatedPrice}</div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'treasures',
                          title: a.name,
                          subtitle: `${a.tier} · ${a.estimatedPrice}`,
                          snippet: `${a.effect} 提示：${a.writerTips}`,
                        })
                      }
                    >
                      <Pin size={13} />
                    </button>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">原著出处</span>
                    <span className="kv-val">
                      <ChapterLinkText
                        text={a.origin}
                        highlight={a.name.split(/[（(/]/)[0]}
                        onOpenChapter={onOpenChapter}
                      />
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">功能威能</span>
                    <span className="kv-val">{a.effect}</span>
                  </div>
                  <div className="advisory-box loot" style={{ marginTop: 10 }}>
                    <div className="advisory-title">写手用法</div>
                    <div style={{ fontSize: 12 }}>{a.writerTips}</div>
                  </div>
                </article>
              )
            })}
          </div>

          <h2 className="section-heading">
            <Sword size={19} color="var(--c-danger)" />
            <span>
              三、极道帝兵、太古古皇兵与真仙器全录（当前显示 {filteredWeapons.length} / {WEAPONS.length} 件）
            </span>
          </h2>
          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="pill-group" aria-label="按兵器阵营筛选">
              {(['全部', '人族极道帝兵', '太古古皇兵', '仙器与奇兵'] as const).map((wc) => (
                <button
                  key={wc}
                  type="button"
                  className={`pill-btn ${weaponCat === wc ? 'active' : ''}`}
                  style={{ minHeight: 32, padding: '4px 10px', fontSize: 12 }}
                  onClick={() => setWeaponCat(wc)}
                >
                  {wc}
                </button>
              ))}
            </div>
          </div>
          <div className="grid-2">
            {filteredWeapons.map((wp) => {
              const pinId = `wp-${wp.id}`
              const pinned = isPinned(pinId)
              return (
                <article key={wp.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <h3 className="card-title">{wp.name}</h3>
                        <span className="tag tag-accent">{wp.category}</span>
                      </div>
                      <div className="card-meta">归属：{wp.owner}</div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'treasures',
                          title: wp.name,
                          subtitle: `归属：${wp.owner} · 材质：${wp.material}`,
                          snippet: wp.features,
                        })
                      }
                    >
                      <Pin size={13} />
                    </button>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">炼制材质</span>
                    <span className="kv-val" style={{ fontWeight: 600, color: 'var(--c-text)' }}>
                      {wp.material}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">威能特点</span>
                    <span className="kv-val">{wp.features}</span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'arts' && (
        <div>
          <div className="toolbar-row" style={{ marginBottom: 14 }}>
            <div className="pill-group">
              {(
                [
                  '全部',
                  '人族古印与拳术',
                  '大帝禁忌帝术',
                  '道佛圣术与皇术',
                  '绝世古杀阵与源阵',
                ] as const
              ).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`pill-btn ${artCat === c ? 'active' : ''}`}
                  style={{ minHeight: 32, padding: '4px 10px', fontSize: 12 }}
                  onClick={() => setArtCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <span className="tag tag-accent">
              当前显示 {filteredCombatArts.length} / {COMBAT_ARTS.length} 项
            </span>
          </div>

          <div className="grid-2">
            {filteredCombatArts.map((ca) => {
              const pinId = `ca-${ca.id}`
              const pinned = isPinned(pinId)
              return (
                <article key={ca.id} className="card">
                  <div className="card-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <h3 className="card-title">{ca.name}</h3>
                        <span className="tag tag-accent">{ca.category}</span>
                      </div>
                      <div className="card-meta">
                        来源：{ca.creatorOrOrigin} · 章节：
                        <ChapterLinkText
                          text={ca.canonChapter}
                          highlight={ca.name.split(/[（(/]/)[0]}
                          onOpenChapter={onOpenChapter}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'treasures',
                          title: `秘术 · ${ca.name}`,
                          subtitle: `${ca.category} · ${ca.creatorOrOrigin}`,
                          snippet: `${ca.effectAndScale} 描写参考：${ca.writingCue}`,
                        })
                      }
                    >
                      <Pin size={13} />
                    </button>
                  </div>

                  <div className="kv-row">
                    <span className="kv-label">威能特点</span>
                    <span className="kv-val">{ca.effectAndScale}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">同人获取</span>
                    <span className="kv-val" style={{ color: 'var(--c-accent)' }}>
                      {ca.howToObtain}
                    </span>
                  </div>
                  <div className="quote-chip" style={{ marginTop: 10 }}>
                    描写示范：{ca.writingCue}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'nine' && (
        <div>
          <div className="advisory-box warning" style={{ marginBottom: 20 }}>
            <div className="advisory-title">防串戏提醒：原著九秘为「临、兵、斗、者、皆、数、组、前、行」</div>
            <div style={{ fontSize: 13 }}>
              辰东特意将道教传统九字真言中的「阵列」改为「数组」（数字秘、组字秘），写作时切勿顺手写成「阵字秘 / 列字秘」。
            </div>
          </div>

          <div className="nine-grid">
            {NINE_SECRETS.map((sec) => {
              const pinId = `sec-${sec.id}`
              const pinned = isPinned(pinId)
              const diffClass = sec.snatchDifficulty.startsWith('低')
                ? 'tag-jade'
                : sec.snatchDifficulty.startsWith('中')
                  ? 'tag-accent'
                  : 'tag-danger'
              return (
                <article key={sec.id} className="card">
                  <div className="card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="secret-word-badge">{sec.word}</div>
                      <div>
                        <h3 className="card-title" style={{ fontSize: 16 }}>
                          {sec.name}
                        </h3>
                        <div className="card-meta">{sec.creator}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'treasures',
                          title: `${sec.name}（${sec.domain}）`,
                          subtitle: `出处：${sec.canonLocation} · ${sec.canonChapter}`,
                          snippet: `${sec.effect} 同人建议：${sec.writerTips}`,
                        })
                      }
                    >
                      <Pin size={13} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                    <span className="tag">{sec.domain}</span>
                    <span className={`tag ${diffClass}`}>截胡难度：{sec.snatchDifficulty}</span>
                  </div>

                  <p style={{ fontSize: 13, color: 'var(--c-text-2)' }}>{sec.effect}</p>

                  <div className="kv-row" style={{ marginTop: 10 }}>
                    <span className="kv-label">原著出处</span>
                    <span className="kv-val" style={{ fontSize: 12 }}>
                      {sec.canonLocation}
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">登场阶段</span>
                    <span className="kv-val mono" style={{ fontSize: 12 }}>
                      {sec.canonChapter}
                    </span>
                  </div>
                  <div className="advisory-box loot" style={{ marginTop: 12 }}>
                    <div className="advisory-title">同人谋划建议</div>
                    <div style={{ fontSize: 12 }}>{sec.writerTips}</div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'sutras' && (
        <div>
          <div
            className="card"
            style={{
              marginBottom: 20,
              background: 'var(--c-accent-soft)',
              borderColor: 'var(--c-accent-border)',
            }}
          >
            <strong style={{ fontSize: 14, color: 'var(--c-accent)' }}>
              五大秘境「古今公认最强单卷」速记口诀：
            </strong>
            <div style={{ fontSize: 14, marginTop: 6, color: 'var(--c-text)' }}>
              <strong>轮海</strong>修《道经》 · <strong>道宫</strong>修《西皇经》 ·{' '}
              <strong>四极</strong>修《恒宇经》 · <strong>化龙</strong>修《太皇经》 ·{' '}
              <strong>仙台/全境</strong>参《无始经》《虚空经》《太阳/太阴真经》！
            </div>
          </div>

          <div className="grid-2">
            {filteredSutras.map((s) => {
              const pinId = `sut-${s.id}`
              const pinned = isPinned(pinId)
              return (
                <article key={s.id} className="card">
                  <div className="card-header">
                    <div>
                      <h3 className="card-title">{s.name}</h3>
                      <div className="card-meta">开创者：{s.creator}</div>
                    </div>
                    <button
                      type="button"
                      className={`pin-btn ${pinned ? 'pinned' : ''}`}
                      onClick={() =>
                        onTogglePin({
                          id: pinId,
                          sourceModule: 'treasures',
                          title: s.name,
                          subtitle: `${s.bestRealm} · 归属：${s.ownerFaction}`,
                          snippet: `${s.specialty} 风险：${s.riskOrLimit}`,
                        })
                      }
                    >
                      <Pin size={13} />
                      <span>{pinned ? '已钉选' : '钉选'}</span>
                    </button>
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <span className="tag tag-accent">{s.bestRealm}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">传承势力</span>
                    <span className="kv-val">{s.ownerFaction}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">核心专长</span>
                    <span className="kv-val">{s.specialty}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">风险限制</span>
                    <span className="kv-val" style={{ color: 'var(--c-danger)' }}>
                      {s.riskOrLimit}
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'metals' && (
        <div>
          <h2 className="section-heading" style={{ marginTop: 0 }}>
            <Gem size={19} color="var(--c-accent)" />
            <span>九大仙金速查表（炼制极道帝兵的终极神料）</span>
          </h2>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>仙金名称</th>
                  <th>外观特征</th>
                  <th>法则属性</th>
                  <th>代表极道兵器</th>
                  <th>原著状态</th>
                </tr>
              </thead>
              <tbody>
                {IMMORTAL_METALS.map((m) => (
                  <tr key={m.name}>
                    <td style={{ fontWeight: 700, color: 'var(--c-accent)' }}>{m.name}</td>
                    <td>{m.colorTrait}</td>
                    <td>{m.attribute}</td>
                    <td>{m.famousWeapons}</td>
                    <td>
                      <span className={`tag ${m.canonStatus.includes('明写') ? 'tag-jade' : ''}`}>
                        {m.canonStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="section-heading">
            <Flame size={19} color="var(--c-danger)" />
            <span>晋国火域 · 九层神火颜色与危险阈值（全东荒最佳免费炼器地）</span>
          </h2>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>火域层数</th>
                  <th>火焰颜色</th>
                  <th>承受境界门槛</th>
                  <th>炼器与剧情用途</th>
                </tr>
              </thead>
              <tbody>
                {FIRE_LAYERS.map((f) => (
                  <tr key={f.layer}>
                    <td className="mono" style={{ fontWeight: 700 }}>
                      第 {f.layer} 层
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--c-accent)' }}>{f.color}</td>
                    <td>{f.dangerThreshold}</td>
                    <td>{f.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
