import { promises as fs } from 'fs'
import crypto from 'crypto'
import path from 'path'
import { sanitizeCommitMessage, ValidationError } from './validation'

const OWNER = process.env.GITHUB_REPO_OWNER || 'hemanthsudhan27-ship-it'
const REPO = process.env.GITHUB_REPO_NAME || 'joshy-travels'
const BRANCH = process.env.GITHUB_BRANCH || 'main'
const TOKEN = process.env.GITHUB_PAT

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 // 5 MB
const ALLOWED_UPLOAD_SUBFOLDERS = new Set([
  'uploads',
  'gallery',
  'packages',
  'destinations',
  'services',
  'about',
  'hero',
])

export interface GitHubFileResponse {
  name: string
  path: string
  sha: string
  size: number
  url: string
  html_url: string
  git_url: string
  download_url: string
  type: string
  content?: string
  encoding?: string
}

function resolveContainedPath(relativePath: string, allowedPrefix: 'src/data' | 'public/images'): string {
  if (!relativePath || relativePath.includes('\0') || relativePath.includes('\\')) {
    throw new ValidationError('Invalid file path.')
  }

  const normalizedPosix = path.posix.normalize(relativePath.replace(/^\/+/, ''))
  if (
    normalizedPosix.startsWith('..') ||
    normalizedPosix.includes('/../') ||
    !normalizedPosix.startsWith(`${allowedPrefix}/`)
  ) {
    throw new ValidationError('Access outside allowed repository directory is forbidden.')
  }

  const rootDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), allowedPrefix)
  const resolved = path.resolve(/*turbopackIgnore: true*/ process.cwd(), normalizedPosix)
  if (!resolved.startsWith(rootDir + path.sep)) {
    throw new ValidationError('Resolved path escapes allowed directory.')
  }

  return resolved
}

export function normalizeUploadFolder(requestedFolder: string): string {
  const cleaned = requestedFolder
    .trim()
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/^public\//, '')
    .replace(/^images\//, '')
    .replace(/\/+$/, '')

  if (!ALLOWED_UPLOAD_SUBFOLDERS.has(cleaned)) {
    throw new ValidationError('Invalid upload destination folder.')
  }

  return `public/images/${cleaned}`
}

interface DetectedImageFormat {
  ext: 'jpg' | 'png' | 'webp' | 'gif'
  mime: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'
}

function detectImageFormat(buffer: Buffer): DetectedImageFormat | null {
  if (buffer.length < 12) return null

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' }
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' }
  }

  // GIF87a or GIF89a
  const gifHeader = buffer.subarray(0, 6).toString('ascii')
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return { ext: 'gif', mime: 'image/gif' }
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' }
  }

  return null
}

/**
 * Fetch a file from the GitHub repository including its base64 content and SHA
 */
export async function getGitHubFile(
  filePath: string,
  options?: { fetchCache?: RequestCache; tags?: string[] }
): Promise<GitHubFileResponse | null> {
  if (!TOKEN) return null
  try {
    const encodedPath = filePath.split('/').map(encodeURIComponent).join('/')
    const url = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodedPath}?ref=${encodeURIComponent(BRANCH)}`
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        Accept: 'application/vnd.github.v3+json',
        'User-Agent': 'JJTravels-Admin',
      },
      ...(options?.tags
        ? { next: { tags: options.tags } }
        : { cache: options?.fetchCache ?? 'no-store' }),
    })

    if (!res.ok) {
      if (res.status === 404) return null
      console.warn(`GitHub API get file warning (${res.status})`)
      return null
    }

    return await res.json()
  } catch (err) {
    console.warn(`GitHub fetch error for ${filePath}:`, err)
    return null
  }
}

/**
 * Commit or update a file in the GitHub repository
 */
export async function putGitHubFile(
  filePath: string,
  contentBase64: string,
  message: string,
  sha?: string
) {
  if (!TOKEN) return null

  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/')
  const url = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodedPath}`
  const body: Record<string, unknown> = {
    message: sanitizeCommitMessage(message),
    content: contentBase64,
    branch: BRANCH,
  }

  // If SHA was not provided, attempt to fetch existing SHA to prevent 422 conflicts
  if (!sha) {
    const existing = await getGitHubFile(filePath)
    if (existing?.sha) {
      body.sha = existing.sha
    }
  } else {
    body.sha = sha
  }

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
      'User-Agent': 'JJTravels-Admin',
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const errorText = await res.text()
    console.error(`GitHub API PUT failed for ${filePath} (${res.status}):`, errorText)
    throw new Error('Upstream repository persistence failed.')
  }

  return await res.json()
}

/**
 * Read JSON data: attempts GitHub fetch first if TOKEN exists, falls back to local filesystem
 */
export async function readJsonData<T>(
  relativePath: string,
  defaultData: T,
  options?: { fetchCache?: RequestCache; tags?: string[] }
): Promise<T> {
  if (!relativePath.endsWith('.json')) {
    throw new ValidationError('Only JSON data files may be accessed.')
  }
  const localPath = resolveContainedPath(relativePath, 'src/data')

  // 1. At runtime on production, try reading latest committed content from GitHub repository
  //    During `next build` (phase-production-build), read the workspace JSON files directly
  if (TOKEN && process.env.NEXT_PHASE !== 'phase-production-build') {
    try {
      const ghFile = await getGitHubFile(relativePath, options)
      if (ghFile && ghFile.content) {
        const decoded = Buffer.from(ghFile.content, 'base64').toString('utf-8')
        return JSON.parse(decoded) as T
      }
    } catch (err) {
      console.warn(`GitHub read failed for ${relativePath}, falling back to local file:`, err)
    }
  }

  // 2. Read from local filesystem
  try {
    const raw = await fs.readFile(localPath, 'utf-8')
    return JSON.parse(raw) as T
  } catch {
    return defaultData
  }
}

/**
 * Save JSON data: writes to local filesystem and commits to GitHub repository
 */
export async function saveJsonData<T>(
  relativePath: string,
  data: T,
  commitMessage: string
): Promise<{ success: boolean; sha?: string }> {
  if (!relativePath.endsWith('.json')) {
    throw new ValidationError('Only JSON data files may be saved.')
  }
  const localPath = resolveContainedPath(relativePath, 'src/data')
  const jsonString = JSON.stringify(data, null, 2)
  const base64Content = Buffer.from(jsonString, 'utf-8').toString('base64')

  // 1. Write to local filesystem immediately for fast feedback
  try {
    await fs.mkdir(path.dirname(localPath), { recursive: true })
    await fs.writeFile(localPath, jsonString, 'utf-8')
  } catch (fsErr) {
    console.warn(`Local file write warning for ${relativePath}:`, fsErr)
  }

  // 2. Commit to GitHub if TOKEN is configured
  let commitResult = null
  if (TOKEN) {
    try {
      commitResult = await putGitHubFile(relativePath, base64Content, commitMessage)
    } catch (ghErr) {
      console.error(`GitHub commit failed for ${relativePath}:`, ghErr)
      throw ghErr
    }
  }

  return {
    success: true,
    sha: commitResult?.content?.sha,
  }
}

/**
 * Save an uploaded raster image file: validates size, folder, and magic bytes before saving
 */
export async function saveUploadedImage(
  folderPath: string, // e.g. "public/images/packages"
  file: File,
  commitPrefix = 'admin: upload image'
): Promise<{ filePath: string; publicUrl: string; dataUrl: string; rawUrl?: string }> {
  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new ValidationError('Invalid uploaded file.')
  }
  if (file.size <= 0) {
    throw new ValidationError('Uploaded file is empty.')
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ValidationError('Uploaded image exceeds the 5 MB size limit.')
  }

  const safeFolder = normalizeUploadFolder(folderPath)
  const buffer = Buffer.from(await file.arrayBuffer())
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new ValidationError('Uploaded image exceeds the 5 MB size limit.')
  }

  const detected = detectImageFormat(buffer)
  if (!detected) {
    throw new ValidationError(
      'Unsupported or invalid image file. Only JPEG, PNG, WebP, and GIF images are allowed.'
    )
  }

  const base64Content = buffer.toString('base64')
  const baseName = path.posix
    .basename(file.name || 'image')
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'image'

  const uniqueToken = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`
  const fileName = `${uniqueToken}-${baseName}.${detected.ext}`
  const repoFilePath = `${safeFolder}/${fileName}`
  const localPath = resolveContainedPath(repoFilePath, 'public/images')

  // Public URL accessible on the web
  const publicUrl = `/${repoFilePath.replace(/^public\//, '')}`
  const dataUrl = `data:${detected.mime};base64,${base64Content}`
  const rawUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${repoFilePath}`

  // 1. Write locally
  try {
    await fs.mkdir(path.dirname(localPath), { recursive: true })
    await fs.writeFile(localPath, buffer)
  } catch (fsErr) {
    console.warn(`Local image write warning:`, fsErr)
  }

  // 2. Commit to GitHub
  if (TOKEN) {
    try {
      await putGitHubFile(
        repoFilePath,
        base64Content,
        `${commitPrefix} ${fileName}`
      )
    } catch (ghErr) {
      console.warn(`GitHub image commit warning for ${fileName}:`, ghErr)
    }
  }

  return {
    filePath: repoFilePath,
    publicUrl,
    dataUrl,
    rawUrl,
  }
}
