import { memo } from 'react'
import type { TableData } from '../types'
import { LatexRenderer } from './LatexRenderer'
import { cn } from '../utils/cn'

interface TableRendererProps {
  data: TableData
  className?: string
}

// 渲染表格（每格支持 LaTeX）
export const TableRenderer = memo(function TableRenderer({ data, className = '' }: TableRendererProps) {
  if (!data || data.length === 0) return null

  return (
    <div className={cn('overflow-x-auto my-2', className)}>
      <table className="border-collapse w-auto max-w-full text-sm">
        <tbody>
          {data.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className="border border-slate-300 dark:border-slate-600 px-3 py-1.5 text-slate-700 dark:text-slate-200 min-w-[48px] align-middle"
                >
                  <LatexRenderer content={cell || ''} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
})
