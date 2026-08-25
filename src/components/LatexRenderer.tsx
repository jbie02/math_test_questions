import { memo } from 'react'
import { renderLatex } from '../utils/latex'

interface LatexRendererProps {
  content: string
  className?: string
}

export const LatexRenderer = memo(function LatexRenderer({ content, className = '' }: LatexRendererProps) {
  const html = renderLatex(content)
  return (
    <div
      className={`latex-content ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
})
