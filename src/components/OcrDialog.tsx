import { useEffect, useRef, useState } from 'react'
import {
  ScanText, X, ImagePlus, Loader2, RefreshCw, ChevronDown,
  Plus, Trash2, Eye, EyeOff, Check,
} from 'lucide-react'
import { recognizeImage, type OcrProgress } from '../utils/ocr'
import { parseOcrText } from '../utils/parseQuestion'
import { LatexRenderer } from './LatexRenderer'
import { cn } from '../utils/cn'

export interface OcrConfirmResult {
  stem: string       // 题干（含 LaTeX）
  options: string[]  // 选项内容
  answer: string     // 答案（选择题为字母串，如 "AC"）
  analysis: string   // 解析
}

interface OcrDialogProps {
  onClose: () => void
  onConfirm: (result: OcrConfirmResult) => void
}

const LETTERS = 'ABCDEFGHIJ'

export function OcrDialog({ onClose, onConfirm }: OcrDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [imageUrl, setImageUrl] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [recognizing, setRecognizing] = useState(false)
  const [progress, setProgress] = useState<OcrProgress | null>(null)
  const [rawText, setRawText] = useState('')
  const [showRaw, setShowRaw] = useState(false)
  const [showPreview, setShowPreview] = useState(true)

  // 可编辑的结果字段（识别后由用户校对）
  const [stem, setStem] = useState('')
  const [options, setOptions] = useState<string[]>(['', '', '', ''])
  const [answer, setAnswer] = useState('')
  const [analysis, setAnalysis] = useState('')

  // 卸载时释放
  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl)
    }
  }, [imageUrl])

  const pickFile = (f: File | null | undefined) => {
    if (!f) return
    if (imageUrl) URL.revokeObjectURL(imageUrl)
    setFile(f)
    setImageUrl(URL.createObjectURL(f))
    setRawText('')
    setProgress(null)
  }

  const handleRun = async () => {
    if (!file) return
    setRecognizing(true)
    setProgress({ status: '准备识别…', progress: 0 })
    try {
      const text = await recognizeImage(file, (p) => setProgress(p))
      setRawText(text)
      const parsed = parseOcrText(text)
      setStem(parsed.stem)
      setOptions(parsed.options.length >= 2 ? parsed.options : ['', '', '', ''])
      setAnswer(parsed.answer)
      setAnalysis(parsed.analysis)
    } catch (err) {
      console.error('OCR 识别失败:', err)
      alert('识别失败：' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setRecognizing(false)
    }
  }

  const handleConfirm = () => {
    onConfirm({ stem: stem.trim(), options, answer: answer.trim(), analysis: analysis.trim() })
    onClose()
  }

  const updateOption = (i: number, v: string) => {
    setOptions(options.map((o, idx) => (idx === i ? v : o)))
  }

  const fieldClass =
    'w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
              <ScanText size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">图片识别题目</h2>
              <p className="text-xs text-slate-400">
                识别后请校对，个别不准确的地方可直接修改；单选/多选类型回到编辑区自行指定
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* 主体 */}
        <div className="flex-1 overflow-y-auto p-5 grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-4">
          {/* 左：图片 + 识别控制 */}
          <div className="space-y-3">
            <div className="border border-dashed border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900/50">
              {imageUrl ? (
                <img src={imageUrl} alt="题目图片" className="w-full max-h-72 object-contain" />
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-56 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-brand-600 transition-colors"
                >
                  <ImagePlus size={32} />
                  <span className="text-sm">点击选择题目图片（截图/拍照均可）</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = '' }}
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <ImagePlus size={15} />
                选择图片
              </button>
              <button
                onClick={handleRun}
                disabled={!file || recognizing}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-sm bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {recognizing ? <Loader2 size={15} className="animate-spin" /> : <ScanText size={15} />}
                {recognizing ? '识别中…' : (rawText ? '重新识别' : '开始识别')}
              </button>
            </div>

            {/* 进度条 */}
            {recognizing && progress && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{progress.status}</span>
                  <span>{Math.round(progress.progress * 100)}%</span>
                </div>
                <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 transition-all duration-200"
                    style={{ width: `${Math.max(4, Math.round(progress.progress * 100))}%` }}
                  />
                </div>
              </div>
            )}

            {/* 原始文本 */}
            {rawText && (
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setShowRaw(!showRaw)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <span>OCR 原始文本（参考）</span>
                  <ChevronDown size={14} className={cn('transition-transform', showRaw && 'rotate-180')} />
                </button>
                {showRaw && (
                  <pre className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 whitespace-pre-wrap max-h-40 overflow-y-auto border-t border-slate-100 dark:border-slate-700">
                    {rawText}
                  </pre>
                )}
              </div>
            )}
          </div>

          {/* 右：可编辑字段 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">识别结果（可直接修改）</span>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-brand-600 transition-colors"
              >
                {showPreview ? <EyeOff size={13} /> : <Eye size={13} />}
                {showPreview ? '关闭预览' : '开启预览'}
              </button>
            </div>

            {/* 题干 */}
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1 block">
                题干 <span className="text-slate-300 dark:text-slate-500">（支持 $公式$）</span>
              </label>
              <textarea
                value={stem}
                onChange={(e) => setStem(e.target.value)}
                rows={4}
                placeholder="识别出的题干..."
                className={fieldClass}
              />
              {showPreview && stem && (
                <div className="mt-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <LatexRenderer content={stem} className="text-sm text-slate-700 dark:text-slate-200" />
                </div>
              )}
            </div>

            {/* 选项 */}
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1 block">
                选项 <span className="text-slate-300 dark:text-slate-500">（仅选择题需要，填空题/解答题可忽略）</span>
              </label>
              <div className="space-y-1.5">
                {options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-5 text-sm font-medium text-slate-400 shrink-0">{LETTERS[i]}.</span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateOption(i, e.target.value)}
                      placeholder={`选项 ${LETTERS[i]} 内容`}
                      className="flex-1 px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 font-mono"
                    />
                    {options.length > 2 && (
                      <button
                        onClick={() => setOptions(options.filter((_, idx) => idx !== i))}
                        className="p-1 text-slate-300 hover:text-red-500"
                        title="删除该选项"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                {options.length < 6 && (
                  <button
                    onClick={() => setOptions([...options, ''])}
                    className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700"
                  >
                    <Plus size={12} />
                    添加选项
                  </button>
                )}
              </div>
              {showPreview && options.some((o) => o.trim()) && (
                <div className="mt-1.5 space-y-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  {options.map((o, i) => o.trim() && (
                    <div key={i} className="flex items-start gap-1">
                      <span className="text-sm font-medium text-slate-400 shrink-0">{LETTERS[i]}.</span>
                      <LatexRenderer content={o} className="text-sm text-slate-700 dark:text-slate-200" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 答案 */}
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1 block">
                答案{' '}
                <span className="text-slate-300 dark:text-slate-500">
                  （选择题填字母如 A / AC；填空解答题填文字与公式）
                </span>
              </label>
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="识别出的答案..."
                className={fieldClass}
              />
              {showPreview && answer && (
                <div className="mt-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <LatexRenderer content={answer} className="text-sm text-slate-700 dark:text-slate-200" />
                </div>
              )}
            </div>

            {/* 解析 */}
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1 block">
                解析 <span className="text-slate-300 dark:text-slate-500">（可选）</span>
              </label>
              <textarea
                value={analysis}
                onChange={(e) => setAnalysis(e.target.value)}
                rows={3}
                placeholder="识别出的解析过程..."
                className={fieldClass}
              />
              {showPreview && analysis && (
                <div className="mt-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <LatexRenderer content={analysis} className="text-sm text-slate-600 dark:text-slate-300" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 底部 */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 dark:border-slate-700">
          <p className="text-xs text-slate-400 hidden sm:block">
            提示：识别质量受图片清晰度影响，公式复杂时可手动修正 LaTeX
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleConfirm}
              disabled={recognizing}
              className="flex items-center gap-1.5 px-4 py-2 text-sm bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50"
            >
              <Check size={15} />
              填入编辑器
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
