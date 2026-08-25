/**
 * OCR 引擎封装：基于 tesseract.js（浏览器端识别，无服务器、无需 API Key）。
 * - 中文 + 英文混合识别（chi_sim + eng）
 * - 语言包优先走 jsdelivr CDN（国内可访问），失败自动回退官方 CDN
 * - 图片过大时先压缩到 2400px，提升识别速度
 * - 提供进度回调与状态中文文案
 */
import { createWorker } from 'tesseract.js'

export interface OcrProgress {
  status: string   // 中文状态文案
  progress: number // 0-1
}

const LANGS = 'chi_sim+eng'
// 主 CDN：jsdelivr 托管的完整 tessdata（含 best_int 高质量中文模型）
const LANG_PATH_PRIMARY = 'https://cdn.jsdelivr.net/gh/naptha/tessdata@gh-pages/4.0.0_best_int/'
// 回退：官方 CDN
const LANG_PATH_FALLBACK = 'https://tessdata.projectnaptha.com/4.0.0/'

const STATUS_TEXT: Record<string, string> = {
  'loading tesseract core': '加载识别引擎…',
  'initializing tesseract': '初始化引擎…',
  'loading language traineddata': '下载语言包（首次约 15MB，请稍候）…',
  'initializing api': '初始化识别 API…',
  'recognizing text': '正在识别文字…',
}

function statusText(status: string): string {
  return STATUS_TEXT[status] ?? status
}

// 读取图片并绘制到 canvas（超长边压缩到 MAX_SIZE，提升识别速度与稳定性）
function loadToCanvas(file: File, maxSize = 2400): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      try {
        let { width, height } = img
        const scale = Math.min(1, maxSize / Math.max(width, height))
        width = Math.max(1, Math.round(width * scale))
        height = Math.max(1, Math.round(height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('无法创建画布')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas)
      } catch (err) {
        reject(err)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('图片读取失败，请换一张图片'))
    }
    img.src = url
  })
}

let cachedWorker: Awaited<ReturnType<typeof createWorker>> | null = null

async function getWorker(onProgress?: (p: OcrProgress) => void): Promise<Awaited<ReturnType<typeof createWorker>>> {
  if (cachedWorker) return cachedWorker

  const logger = (m: { status: string; progress: number }) => {
    if (onProgress) onProgress({ status: statusText(m.status), progress: m.progress ?? 0 })
  }

  const options = {
    logger,
    errorHandler: (err: unknown) => console.error('[OCR]', err),
  }

  try {
    cachedWorker = await createWorker(LANGS, 1, { ...options, langPath: LANG_PATH_PRIMARY })
  } catch {
    // 主 CDN 不可用，回退官方 CDN
    console.warn('[OCR] 主 CDN 下载失败，回退官方 CDN')
    cachedWorker = await createWorker(LANGS, 1, { ...options, langPath: LANG_PATH_FALLBACK })
  }

  // 保留词间距，便于公式/选项的切分
  await cachedWorker.setParameters({ preserve_interword_spaces: '1' })
  return cachedWorker
}

/** 释放 OCR worker（释放内存；语言包已缓存，再次使用会快速重建） */
export async function releaseOcrWorker(): Promise<void> {
  if (cachedWorker) {
    try {
      await cachedWorker.terminate()
    } catch { /* ignore */ }
    cachedWorker = null
  }
}

/**
 * 识别图片中的文字，返回纯文本（不在此处解析结构）。
 * @param file 图片文件
 * @param onProgress 进度回调
 */
export async function recognizeImage(file: File, onProgress?: (p: OcrProgress) => void): Promise<string> {
  const canvas = await loadToCanvas(file)
  const worker = await getWorker(onProgress)
  const { data } = await worker.recognize(canvas)
  return data.text ?? ''
}
