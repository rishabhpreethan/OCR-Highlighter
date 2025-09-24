import './globals.css'
import dynamic from 'next/dynamic'

const OcrHighlighter = dynamic(() => import('@/components/OcrHighlighter'), { ssr: false })

export default function Page() {
  return <OcrHighlighter />
}
