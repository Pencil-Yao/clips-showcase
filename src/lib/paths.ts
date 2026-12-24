import type { ClipMeta } from '../types'

// The site is served with the whole clips/ tree as the web root, so every asset
// is reachable from the root: /<block>/<clip>/assets/<clip>.mp4
export const clipVideo = (c: ClipMeta) => `/${c.blockDir}/${c.id}/assets/${c.id}.mp4`
export const clipPoster = (c: ClipMeta) => `/${c.blockDir}/${c.id}/assets/${c.id}.jpg`
export const clipSpec = (c: ClipMeta) => `/${c.blockDir}/${c.id}/spec.js`
export const clipEngine = (c: ClipMeta) => `/${c.blockDir}/${c.id}/index.html`
export const clipSkill = (c: ClipMeta) => `/${c.blockDir}/${c.id}/SKILL.md`
export const masterFilm = '/master/out/video_1080_full.mp4'
export const contactSheet = '/master/out/contact-sheet.jpg'
