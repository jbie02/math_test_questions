import { useMemo } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import type { TableData } from '../types'
import { cn } from '../utils/cn'

interface TableEditorProps {
  data: TableData
  onChange: (data: TableData) => void
  onClose?: () => void
}

// 表格编辑器：网格输入，每格支持 LaTeX，可增删行列
export function TableEditor({ data, onChange, onClose }: TableEditorProps) {
  const rows = data.length || 1
  const cols = data.length > 0 ? data[0].length : 1

  const totalCells = useMemo(() => rows * cols, [rows, cols])

  // 更新单个格子
  const updateCell = (ri: number, ci: number, value: string) => {
    const next = data.map((r) => [...r])
    if (!next[ri]) next[ri] = []
    next[ri][ci] = value
    onChange(next)
  }

  const addRow = () => {
    const next = [...data.map((r) => [...r]), Array.from({ length: cols }, () => '')]
    onChange(next)
  }

  const removeRow = () => {
    if (rows <= 1) return
    onChange(data.slice(0, -1))
  }

  const addCol = () => {
    onChange(data.map((r) => [...r, '']))
  }

  const removeCol = () => {
    if (cols <= 1) return
    onChange(data.map((r) => r.slice(0, -1)))
  }

  const clearTable = () => {
    if (confirm('清空表格所有内容？')) {
      onChange(Array.from({ length: rows }, () => Array.from({ length: cols }, () => '')))
    }
  }

  return (
    <div className="border border-slate-200 dark:border-slate-600 rounded-lg p-2 bg-slate-50 dark:bg-slate-900/50">
      {/* 工具栏 */}
      <div className="flex items-center gap-1 mb-2 flex-wrap">
        <span className="text-[10px] text-slate-400 mr-1">行</span>
        <button
          onClick={addRow}
          className="flex items-center justify-center w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
          title="添加行"
        >
          <Plus size={11} />
        </button>
        <button
          onClick={removeRow}
          disabled={rows <= 1}
          className="flex items-center justify-center w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-40"
          title="删除行"
        >
          <Minus size={11} />
        </button>
        <span className="text-[10px] text-slate-400 mx-1">列</span>
        <button
          onClick={addCol}
          className="flex items-center justify-center w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
          title="添加列"
        >
          <Plus size={11} />
        </button>
        <button
          onClick={removeCol}
          disabled={cols <= 1}
          className="flex items-center justify-center w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-40"
          title="删除列"
        >
          <Minus size={11} />
        </button>
        <span className="text-[10px] text-slate-400 mx-2">
          当前 {rows} × {cols}（共 {totalCells} 格，每格支持 LaTeX）
        </span>
        <div className="flex-1" />
        <button
          onClick={clearTable}
          className="text-[10px] text-slate-400 hover:text-red-500 px-1"
        >
          清空
        </button>
        {onClose && (
          <button
            onClick={onClose}
            className="p-0.5 text-slate-400 hover:text-red-500"
            title="关闭表格编辑"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* 网格 */}
      <div className="overflow-x-auto">
        <table className="border-collapse">
          <tbody>
            {Array.from({ length: rows }, (_, ri) => (
              <tr key={ri}>
                {Array.from({ length: cols }, (_, ci) => (
                  <td key={ci} className="p-0 border border-slate-200 dark:border-slate-600">
                    <input
                      type="text"
                      value={data[ri]?.[ci] ?? ''}
                      onChange={(e) => updateCell(ri, ci, e.target.value)}
                      placeholder=""
                      className={cn(
                        'w-20 px-1.5 py-1 text-xs bg-transparent text-slate-700 dark:text-slate-200',
                        'focus:outline-none focus:ring-1 focus:ring-brand-500 font-mono',
                      )}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
