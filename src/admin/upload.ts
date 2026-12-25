import { useSyncExternalStore } from 'react'
import { api, ApiError } from './api'

const MAX_IMAGE_SIDE = 1920
const IMAGE_QUALITY = 0.86
const CHUNK_TRIES = 4

export type StoredFile = { url: string; size: number }

export type StoredBuild = StoredFile & {
  files: number
  /** Files left out because a web server might run them. */
  skipped: number
  aspectRatio: number | null
}

type Progress = (fraction: number) => void

let chunkSize = 1024 * 1024
let running = 0
const listeners = new Set<() => void>()

function changeRunning(step: number) {
  running += step
  listeners.forEach((listener) => listener())
}

export const isUploading = () => running > 0

export function useUploading() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }, isUploading)
}

/** Marks the whole job as running, including the work before and after the transfer. */
async function track<T>(job: () => Promise<T>): Promise<T> {
  changeRunning(1)
  try {
    return await job()
  } finally {
    changeRunning(-1)
  }
}

export function setChunkSize(bytes: number) {
  chunkSize = bytes
}

/** Sends a file in pieces, so its size is not bound by the hosting's upload limit. */
async function send<T>(file: Blob, name: string, kind: 'image' | 'video' | 'webgl', onProgress?: Progress): Promise<T> {
  const uploadId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
  if (file.size === 0) throw new Error(`"${name}" is empty.`)

  for (let offset = 0; offset < file.size; offset += chunkSize) {
    const form = new FormData()
    form.set('uploadId', uploadId)
    form.set('offset', String(offset))
    form.set('chunk', file.slice(offset, offset + chunkSize), 'chunk')
    await sendChunk(form)
    onProgress?.(Math.min(1, (offset + chunkSize) / file.size))
  }
  return api.finishUpload<T>({ uploadId, kind, name, size: file.size })
}

/** Tries again after a dropped connection. The server ignores pieces it already has. */
async function sendChunk(form: FormData) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await api.uploadChunk(form)
    } catch (error) {
      const temporary = error instanceof ApiError && (error.status === 0 || error.status >= 500)
      if (!temporary || attempt === CHUNK_TRIES) throw error
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt))
    }
  }
}

const toWebp = (canvas: HTMLCanvasElement) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', IMAGE_QUALITY))

function drawScaled(source: CanvasImageSource, width: number, height: number) {
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas
}

/** Shrinks photos and screenshots to a size that loads quickly. Keeps GIFs, which may be animated. */
async function optimizeImage(file: File): Promise<Blob> {
  if (file.type === 'image/gif') return file
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(`"${file.name}" is not a supported image. Use JPG, PNG, WebP, GIF or AVIF.`)
  }
  const optimized = await toWebp(drawScaled(bitmap, bitmap.width, bitmap.height))
  const tooLarge = Math.max(bitmap.width, bitmap.height) > MAX_IMAGE_SIDE
  bitmap.close()
  return optimized && (tooLarge || optimized.size < file.size) ? optimized : file
}

export async function uploadImage(file: File, onProgress?: Progress) {
  if (file.type === 'image/svg+xml') throw new Error('SVG images are not supported. Export the image as PNG or WebP.')
  return track(async () => send<StoredFile>(await optimizeImage(file), file.name, 'image', onProgress))
}

/** Takes a frame near the start of a video, to show before it plays. */
async function captureFrame(file: File): Promise<Blob | null> {
  const video = document.createElement('video')
  const address = URL.createObjectURL(file)
  try {
    video.muted = true
    video.preload = 'auto'
    video.src = address
    await waitFor(video, 'loadeddata')
    video.currentTime = Math.min(1, video.duration / 2 || 0)
    await waitFor(video, 'seeked')
    return await toWebp(drawScaled(video, video.videoWidth, video.videoHeight))
  } catch {
    return null // The video still works without a cover image.
  } finally {
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(address)
  }
}

const waitFor = (video: HTMLVideoElement, event: string) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), 10_000)
    video.addEventListener(event, () => { clearTimeout(timer); resolve() }, { once: true })
    video.addEventListener('error', () => { clearTimeout(timer); reject(new Error('unsupported')) }, { once: true })
  })

export async function uploadVideo(file: File, onProgress?: Progress) {
  return track(async () => {
    const stored = await send<StoredFile>(file, file.name, 'video', onProgress)
    const frame = await captureFrame(file)
    const poster = frame ? await send<StoredFile>(frame, `${file.name}-cover`, 'image') : undefined
    return { ...stored, poster: poster?.url }
  })
}

export async function uploadBuild(file: File, onProgress?: Progress) {
  if (!file.name.toLowerCase().endsWith('.zip')) {
    throw new Error('Upload the build as one ZIP file. Right-click the build folder, then choose "Compress to ZIP file".')
  }
  return track(() => send<StoredBuild>(file, file.name, 'webgl', onProgress))
}
