import { useState, useMemo } from 'react'
import { ChevronRight, Check } from 'lucide-react'
import { knowledgeTree, getKnowledgePath } from '../data/knowledgePoints'
import type { KnowledgeNode } from '../types'
import { cn } from '../utils/cn'

interface KnowledgeTreeProps {
  selectedIds: string[]
  onChange: (ids: string[]) => void
  allowMultiple?: boolean
}

export function KnowledgeTree({ selectedIds, onChange, allowMultiple = true }: KnowledgeTreeProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleSelect = (id: string) => {
    if (allowMultiple) {
      if (selectedIds.includes(id)) {
        onChange(selectedIds.filter((i) => i !== id))
      } else {
        onChange([...selectedIds, id])
      }
    } else {
      onChange([id])
    }
  }

  const renderNode = (node: KnowledgeNode, depth: number = 0): React.ReactNode => {
    const isExpanded = expandedIds.has(node.id)
    const isSelected = selectedIds.includes(node.id)
    const hasChildren = node.children && node.children.length > 0

    return (
      <div key={node.id}>
        <div
          className={cn(
            'flex items-center gap-1 py-1 px-2 rounded-md cursor-pointer text-sm transition-colors',
            isSelected
              ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-300',
          )}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => toggleSelect(node.id)}
        >
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                toggleExpand(node.id)
              }}
              className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-600 rounded"
            >
              <ChevronRight
                size={14}
                className={cn('transition-transform', isExpanded && 'rotate-90')}
              />
            </button>
          ) : (
            <span className="w-5" />
          )}
          {isSelected && <Check size={14} className="shrink-0" />}
          <span className={cn(!isSelected && 'ml-5')}>{node.name}</span>
        </div>
        {hasChildren && isExpanded && (
          <div className="animate-fadeIn">
            {node.children!.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  const selectedPaths = useMemo(() => {
    return selectedIds.map((id) => {
      const path = getKnowledgePath(knowledgeTree, id)
      return path.map((n) => n.name).join(' > ')
    })
  }, [selectedIds])

  return (
    <div className="space-y-2">
      <div className="max-h-64 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-white dark:bg-slate-800">
        {knowledgeTree.map((node) => renderNode(node))}
      </div>
      {selectedPaths.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selectedPaths.map((path, i) => (
            <span
              key={i}
              className="inline-block px-2 py-0.5 text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded"
            >
              {path}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
