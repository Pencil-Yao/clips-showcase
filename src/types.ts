export interface ParamMeta {
  key: string
  value: string
}

export interface ClipMeta {
  id: string
  block: string
  blockDir: string
  title: string
  tagline: string
  note: string
  desc: string
  frames: number
  duration: number
  beats: number
  posterFrame: number
  params: ParamMeta[]
  source: string
  specBlock: string
}

export interface CategoryMeta {
  id: string
  title: string
  name: string
  blurb: string
  count: number
  frames: number
  blocks: string[]
}

export interface BlockMeta {
  id: string
  title: string
  blurb: string
  count: number
  frames: number
}
