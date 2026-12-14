import { BookOpen } from 'lucide-react'

interface ChapterLinkTextProps {
  text: string
  highlight?: string
  onOpenChapter: (seq: number, highlight?: string) => void
}

/**
 * 自动把文本里的「第 123 章」「第323-350章」「seq=117」等精确章号渲染成可点击跳转芯片，
 * 点击即在右侧滑出原著离线精读抽屉并高亮对应词条。
 */
export function ChapterLinkText({ text, highlight, onOpenChapter }: ChapterLinkTextProps) {
  // Match patterns like "第 123 章", "第323–350章", "第123章"
  const pat = /(第\s*(\d{1,4})(?:\s*[–—\-~至]\s*\d{1,4})?\s*章)/g
  const parts: React.ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null = pat.exec(text)

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={`t-${lastIndex}`}>{text.slice(lastIndex, match.index)}</span>)
    }
    const label = match[1]
    const seq = Number.parseInt(match[2], 10)
    if (seq >= 1 && seq <= 1824) {
      parts.push(
        <button
          key={`c-${match.index}`}
          type="button"
          className="chapter-link-chip"
          style={{ margin: '0 2px', verticalAlign: 'baseline' }}
          title={`点击直达第 ${seq} 章原著细纲与原文`}
          onClick={(e) => {
            e.stopPropagation()
            onOpenChapter(seq, highlight)
          }}
        >
          <BookOpen size={11} />
          <span>{label}</span>
        </button>,
      )
    } else {
      parts.push(<span key={`s-${match.index}`}>{label}</span>)
    }
    lastIndex = match.index + label.length
    match = pat.exec(text)
  }

  if (lastIndex < text.length) {
    parts.push(<span key={`end-${lastIndex}`}>{text.slice(lastIndex)}</span>)
  }

  return <>{parts}</>
}
