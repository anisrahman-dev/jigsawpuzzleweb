import './BrandMark.css'

const WORDMARK_SRC = `${import.meta.env.BASE_URL}jigsawjam-wordmark.webp`

export function BrandMark() {
  return (
    <img
      className="brand-wordmark"
      src={WORDMARK_SRC}
      alt="JigsawJam"
      width={768}
      height={170}
      decoding="async"
      draggable={false}
    />
  )
}
