# OCR Highlighter

Client-side OCR with Tesseract.js + word highlighting overlay. Deployable to Vercel.

## Features
- Upload any image
- Runs OCR in your browser (no API keys)
- Search a word; all matches are highlighted directly on the image
- Responsive layout

## Tech
- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- Tesseract.js (runs WebAssembly in the browser)

## Getting Started

1. Install deps
```
npm install
```

2. Run dev
```
npm run dev
```
Open http://localhost:3007

3. Build
```
npm run build && npm start
```

## Deploy to Vercel
- Push to a Git repo and import into Vercel
- Framework: Next.js
- Build command: `next build`
- Output: `.next`
- No environment variables required

## Notes
- Tesseract.js downloads language data at runtime. Initial OCR may take a few seconds.
- Highlighting uses word-level bounding boxes. Phrase search highlights each matching word.
