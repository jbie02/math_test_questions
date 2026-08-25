import { useState } from 'react'
import { Image as ImageIcon, Table as TableIcon, X, Pencil } from 'lucide-react'
import type { TableData } from '../types'
import { createSampleTable, tableSize } from '../utils/normalize'
import { TableEditor } from './TableEditor'
import { cn } from '../utils/cn'

interface AttachmentEditorProps {
  images: string[]
  tables: TableData[]
  onChange: (images: string[], tables: TableData[]) => void
  compact?: boolean
  hint?: string
}

// 附件管理器：图片 + 表格的上传、预览、编辑、删除
export function AttachmentEditor({ images, tables, onChange, compact = false, hint }: AttachmentEditorProps) {
  const [editingTableIdx, setEditingTableIdx] = useState<number | null>(null)

  // 上传图片
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => {
        onChange([...images, reader.result as string], tables)
      }
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  // 添加表格
  const addTable = () => {
    const next = [...tables, createSampleTable()]
    onChange(images, next)
    setEditingTableIdx(next.length - 1)
  }

  const updateTable = (idx: number, data: TableData) => {
    const next = tables.map((t, i) => (i === idx ? data : t))
    onChange(images, next)
  }

  const removeTable = (idx: number) => {
    onChange(images, tables.filter((_, i) => i !== idx))
    if (editingTableIdx === idx) setEditingTableIdx(null)
  }

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx), tables)
  }

  return (
    <div className={cn('space-y-1.5', compact && 'text-xs')}>
      {/* 上传按钮 */}
      <div className="flex items-center gap-2 flex-wrap">
        <label
          className={cn(
            'flex items-center gap-1 border border-dashed rounded-lg cursor-pointer text-slate-500 hover:border-brand-400 hover:text-brand-600 transition-colors',
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-sm',
          )}
        >
          <ImageIcon size={compact ? 12 : 16} />
          图片
          <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
        </label>
        <button
          onClick={addTable}
          className={cn(
            'flex items-center gap-1 border border-dashed rounded-lg cursor-pointer text-slate-500 hover:border-brand-400 hover:text-brand-600 transition-colors',
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-sm',
          )}
        >
          <TableIcon size={compact ? 12 : 16} />
          表格
        </button>
        {hint && !compact && <span className="text-xs text-slate-400">{hint}</span>}
      </div>

      {/* 图片列表 */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((img, i) => (
            <div key={i} className="relative group">
              <img
                src={img}
                alt={`图片${i + 1}`}
                className="w-16 h-16 object-cover rounded-lg border border-slate-200 dark:border-slate-600 cursor-zoom-in"
                onClick={() => window.open(img, '_blank')}
                title="点击查看大图"
              />
              <button
                onClick={() => removeImage(i)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
              >
                <X size={11} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 表格列表 */}
      {tables.map((t, i) => {
        const { rows, cols } = tableSize(t)
        const editing = editingTableIdx === i
        return (
          <div key={i} className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={cn('text-slate-500 flex items-center gap-1', compact ? 'text-[11px]' : 'text-xs')}>
                <TableIcon size={compact ? 11 : 13} />
                表格 {i + 1}（{rows}×{cols}）
              </span>
              <button
                onClick={() => setEditingTableIdx(editing ? null : i)}
                className={cn(
                  'flex items-center gap-1 rounded text-slate-400 hover:text-brand-600 transition-colors',
                  compact ? 'p-0.5 text-[11px]' : 'px-1.5 py-0.5 text-xs',
                )}
                title={editing ? '收起' : '编辑表格'}
              >
                <Pencil size={compact ? 11 : 12} />
                {editing ? '收起' : '编辑'}
              </button>
              <button
                onClick={() => removeTable(i)}
                className={cn('text-slate-400 hover:text-red-500', compact ? 'p-0.5 text-[11px]' : 'px-1.5 py-0.5 text-xs')}
                title="删除表格"
              >
                <X size={compact ? 11 : 12} />
              </button>
            </div>
            {editing && <TableEditor data={t} onChange={(d) => updateTable(i, d)} onClose={() => setEditingTableIdx(null)} />}
          </div>
        )
      })}
    </div>
  )
}
