import type { ClipMeta } from '../types'

// The deployable media tree lives next to the app:
//   media/<block>/<clip>/assets/<clip>.mp4   (re-encoded H.264 crf 20)
//   media/<block>/<clip>/index.html         (that clip's own engine page)
// Paths are relative, so the same build works from a local server and from
// GitHub Pages (project sites live under /<repo>/).
export const clipVideo = (c: ClipMeta) => `media/${c.blockDir}/${c.id}/assets/${c.id}.mp4`
export const clipPoster = (c: ClipMeta) => `media/${c.blockDir}/${c.id}/assets/${c.id}.jpg`
export const clipSpec = (c: ClipMeta) => `media/${c.blockDir}/${c.id}/spec.js`
export const clipEngine = (c: ClipMeta) => `media/${c.blockDir}/${c.id}/index.html`
export const clipSkill = (c: ClipMeta) => `media/${c.blockDir}/${c.id}/SKILL.md`
export const contactSheet = 'media/contact-sheet.jpg'
