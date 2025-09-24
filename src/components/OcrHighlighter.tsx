"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import Tesseract from 'tesseract.js'

type WordBox = {
  text: string
  bbox: { x0: number; y0: number; x1: number; y1: number }
  conf: number
}

export default function OcrHighlighter() {
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null)
  const [words, setWords] = useState<WordBox[]>([])
  const [status, setStatus] = useState<string>("")
  const [query, setQuery] = useState<string>("")
  const imgRef = useRef<HTMLImageElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const onFile = async (file: File | null) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setImageUrl(url)
    setWords([])
    setStatus('Loading image…')

    // Get natural size first to map bounding boxes accurately
    await new Promise<void>((resolve) => {
      const img = new Image()
      img.onload = () => {
        setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight })
        resolve()
      }
      img.src = url
    })

    setStatus('Running OCR…')
    try {
      const result = await Tesseract.recognize(url, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setStatus(`OCR: ${(m.progress * 100).toFixed(0)}%`)
          }
        },
      })

      const words: WordBox[] = (result.data.words || []).map((w: any) => ({
        text: w.text || '',
        bbox: { x0: w.bbox.x0, y0: w.bbox.y0, x1: w.bbox.x1, y1: w.bbox.y1 },
        conf: Number(w.confidence ?? w.conf ?? 0),
      }))
      setWords(words)
      setStatus(`Found ${words.length} words`)
    } catch (e) {
      console.error(e)
      setStatus('OCR failed. Try a clearer image.')
    }
  }

  // Compute scale of displayed image vs its natural size
  const scale = useMemo(() => {
    if (!imgRef.current || !naturalSize) return { sx: 1, sy: 1 }
    const rect = imgRef.current.getBoundingClientRect()
    return { sx: rect.width / naturalSize.w, sy: rect.height / naturalSize.h }
  }, [imageUrl, naturalSize])

  // Recompute on window resize
  useEffect(() => {
    const handler = () => {
      if (!imgRef.current || !naturalSize) return
      // trigger rerender by updating state via setNaturalSize same values
      setNaturalSize({ ...naturalSize })
    }
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [naturalSize])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return new Set<number>()
    const set = new Set<number>()
    words.forEach((w, i) => {
      if ((w.text || '').toLowerCase().includes(q)) set.add(i)
    })
    return set
  }, [query, words])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">OCR Highlighter</h1>
          <p className="text-sm text-gray-600">Upload an image, then search a word to highlight it on the image.</p>
        </div>
        <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-brand text-white cursor-pointer hover:opacity-90">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0] || null)}
          />
          Upload Image
        </label>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          placeholder="Search word…"
          className="w-full md:w-80 px-3 py-2 rounded-md border border-gray-300"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="text-sm text-gray-500">{status}</span>
      </div>

      {imageUrl && (
        <div className="w-full" ref={containerRef}>
          <div className="relative inline-block max-w-full">
            <img
              ref={imgRef}
              src={imageUrl}
              alt="Uploaded"
              className="max-w-full h-auto select-none"
            />
            {/* Overlay */}
            <div className="pointer-events-none absolute inset-0">
              {naturalSize && words.map((w, i) => {
                const left = w.bbox.x0 * scale.sx
                const top = w.bbox.y0 * scale.sy
                const width = (w.bbox.x1 - w.bbox.x0) * scale.sx
                const height = (w.bbox.y1 - w.bbox.y0) * scale.sy
                const isHit = matches.has(i)
                const base = 'absolute box-border rounded-sm pointer-events-none'
                const border = isHit
                  ? 'border-4 border-purple-400 ring-2 ring-purple-300'
                  : 'border border-blue-500/40'
                const fill = isHit
                  ? 'bg-purple-300/50 shadow-[0_0_0_1px_rgba(0,0,0,0.35),0_0_14px_4px_rgba(234,179,8,0.7)]'
                  : 'bg-blue-300/10'
                return (
                  <div
                    key={i}
                    className={`${base} ${border} ${fill} ${isHit ? 'mix-blend-multiply' : ''}`}
                    style={{ left, top, width, height, zIndex: isHit ? 20 : 10 }}
                    title={w.text}
                  />
                )
              })}
            </div>
          </div>
        </div>
      )}

      {!imageUrl && (
        <div className="border border-dashed rounded-md p-8 text-center text-gray-500">
          No image uploaded yet. Click "Upload Image" to begin.
        </div>
      )}
    </div>
  )
}
