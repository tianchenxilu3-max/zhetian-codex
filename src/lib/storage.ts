import type { WriterProjectState } from '../types/codex'

const STORAGE_KEY = 'zhetian_codex_writer_state_v2'
const THEME_KEY = 'zhetian_codex_theme_v1'

export const DEFAULT_WRITER_STATE: WriterProjectState = {
  protagonistName: '（填写你的同人主角名）',
  originRegion: '东荒南域',
  currentTimelineId: 'node-01-taishan',
  currentRealm: '轮海 · 苦海境',
  goldenFinger: '例如：悟性逆天 / 仙灵宝塔 / 源术奇眼 / 先知情报差',
  outlineNotes:
    '第一卷大纲示例：\n1. 时间锚点：九龙拉棺降临前后，明确主角起身地与首收女主。\n2. 前期发育目标：灵墟/太玄拿《道经》与皆字秘，救下秦瑶、结缘薇薇与颜如玉。\n3. 圣城高潮：靠源术暴富赚取神源，救出姜太虚，布局安妙依与紫霞（先天道胎）。',
  pinned: [],
  haremRoster: [],
}

export function loadWriterState(): WriterProjectState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_WRITER_STATE
    const parsed = JSON.parse(raw) as Partial<WriterProjectState>
    return {
      ...DEFAULT_WRITER_STATE,
      ...parsed,
      pinned: Array.isArray(parsed.pinned) ? parsed.pinned : [],
      haremRoster: Array.isArray(parsed.haremRoster) ? parsed.haremRoster : [],
    }
  } catch {
    return DEFAULT_WRITER_STATE
  }
}

export function saveWriterState(state: WriterProjectState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // 忽略隐私模式或配额限制
  }
}

export function loadInitialTheme(): 'light' | 'dark' {
  try {
    const params = new URLSearchParams(window.location.search)
    const forced = params.get('theme')
    if (forced === 'dark' || forced === 'light') return forced
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark' || saved === 'light') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // ignore
  }
}

export function exportWriterMarkdown(
  state: WriterProjectState,
  currentTimelineTitle: string,
): string {
  const lines: string[] = [
    `# 《遮天》同人小说设定、后宫与大纲备忘`,
    '',
    '## 一、主角当前状态锚点',
    `- **主角姓名**：${state.protagonistName}`,
    `- **起始/当前地域**：${state.originRegion}`,
    `- **同步原著节点**：${currentTimelineTitle}`,
    `- **当前修为**：${state.currentRealm}`,
    `- **核心外挂/底牌**：${state.goldenFinger}`,
    '',
    '## 二、后宫红颜攻略规划清单',
  ]

  if (state.haremRoster.length === 0) {
    lines.push('（暂无已收录红颜，可在「红颜与后宫专库」一键添加）')
  } else {
    state.haremRoster.forEach((h, i) => {
      lines.push(
        `${i + 1}. **${h.name}**（${h.region} · ${h.routeType}）— ${h.stageNote || '待填写相遇/攻略计划'}`,
      )
    })
  }

  lines.push('', '## 三、章节大纲与灵感笔记', state.outlineNotes || '（暂无）', '')
  lines.push('## 四、已钉选的《遮天》原著参考资料')

  if (state.pinned.length === 0) {
    lines.push('（暂无钉选条目）')
  } else {
    for (const item of state.pinned) {
      lines.push(`### ${item.title}`)
      lines.push(`> ${item.subtitle}`)
      lines.push('')
      lines.push(item.snippet)
      lines.push('')
    }
  }

  return lines.join('\n')
}
