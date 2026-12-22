import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const require = createRequire(import.meta.url)

// Compile server TypeScript modules into an isolated temp directory for Node test execution
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joshy-sec-test-'))

function loadTsModule(relPath) {
  const fullPath = path.resolve(process.cwd(), relPath)
  const source = fs.readFileSync(fullPath, 'utf-8')
  const rewritten = source
    .replace(/@\/lib\/validation/g, './validation.cjs')
    .replace(/from '\.\/validation'/g, "from './validation.cjs'")
    .replace(/@\/utils\/supabase\/server/g, './supabase-stub.cjs')

  const transpiled = ts.transpileModule(rewritten, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  })

  const baseName = path.basename(relPath, '.ts') + '.cjs'
  const outPath = path.join(tmpDir, baseName)
  fs.writeFileSync(outPath, transpiled.outputText, 'utf-8')
  return require(outPath)
}

// Stub @/utils/supabase/server so auth.ts pure functions can be tested in isolation
fs.writeFileSync(
  path.join(tmpDir, 'supabase-stub.cjs'),
  'exports.createClient = async () => { throw new Error("stub"); };',
  'utf-8'
)

const validation = loadTsModule('src/lib/validation.ts')
const github = loadTsModule('src/lib/github.ts')
const auth = loadTsModule('src/lib/auth.ts')

test.after(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

test('sanitizeHref rejects dangerous schemes and protocol-relative URLs', () => {
  assert.equal(validation.sanitizeHref('javascript:alert(1)', '/'), '/')
  assert.equal(validation.sanitizeHref('JAVASCRIPT:alert(document.cookie)', '/'), '/')
  assert.equal(validation.sanitizeHref('data:text/html,<script>alert(1)</script>', '/'), '/')
  assert.equal(validation.sanitizeHref('vbscript:msgbox(1)', '/'), '/')
  assert.equal(validation.sanitizeHref('//evil.example/phish', '/'), '/')
  assert.equal(validation.sanitizeHref('/destinations', '/'), '/destinations')
  assert.equal(validation.sanitizeHref('#custom-trip', '/'), '#custom-trip')
  assert.equal(
    validation.sanitizeHref('https://joshytravels.com/about', '/'),
    'https://joshytravels.com/about'
  )
})

test('sanitizeImageSrc rejects SVG data URLs, path traversal, and insecure HTTP URLs', () => {
  assert.equal(validation.sanitizeImageSrc('data:image/svg+xml;base64,PHN2Zz4=', ''), '')
  assert.equal(validation.sanitizeImageSrc('data:text/html;base64,PGh0bWw+', ''), '')
  assert.equal(validation.sanitizeImageSrc('/images/../../src/app/page.tsx', ''), '')
  assert.equal(validation.sanitizeImageSrc('http://example.com/a.jpg', ''), '')
  assert.equal(
    validation.sanitizeImageSrc('/images/hero/hero-hd.jpg', ''),
    '/images/hero/hero-hd.jpg'
  )
  assert.equal(
    validation.sanitizeImageSrc('https://raw.githubusercontent.com/org/repo/main/img.png', ''),
    'https://raw.githubusercontent.com/org/repo/main/img.png'
  )
  assert.equal(
    validation.sanitizeImageSrc('data:image/png;base64,AAAA', ''),
    'data:image/png;base64,AAAA'
  )
})

test('sanitizeSlug and sanitizeCommitMessage enforce safe values', () => {
  assert.equal(validation.sanitizeSlug('Bali Escape 2026!'), 'bali-escape-2026')
  assert.throws(() => validation.sanitizeSlug('///'), validation.ValidationError)

  const cleaned = validation.sanitizeCommitMessage('admin: update\r\n\nSigned-off-by: x\x00')
  assert.equal(cleaned.includes('\r'), false)
  assert.equal(cleaned.includes('\n'), false)
  assert.equal(cleaned.includes('\x00'), false)
})

test('validateDestinationInput & validateHomeData drop mass-assigned keys and unsafe URLs', () => {
  const dest = validation.validateDestinationInput({
    name: 'Swiss Alps',
    slug: 'swiss-alps',
    coverImage: 'javascript:alert(1)',
    galleryImages: ['/images/a.jpg', 'data:image/svg+xml;base64,AAAA'],
    unexpectedAdminFlag: true,
  })
  assert.equal(dest.unexpectedAdminFlag, undefined)
  assert.equal(dest.coverImage, '/images/destinations/malaysia.jpg')
  assert.deepEqual(dest.galleryImages, ['/images/a.jpg'])

  const home = validation.validateHomeData({
    hero: {
      overline: 'TRAVEL',
      titleLine1: 'EXPLORE',
      titleLine2: 'WORLD',
      titleLine3: 'US',
      buttonText: 'Go',
      buttonHref: 'javascript:alert(1)',
    },
    serviceShortcuts: [],
    aboutSneak: {
      overline: 'ABOUT',
      title: 'Title',
      paragraph: 'Body',
      buttonText: 'More',
      buttonHref: '//evil.com',
      image: 'data:image/svg+xml;base64,PHN2Zz4=',
    },
  })
  assert.equal(home.hero.buttonHref, '/destinations')
  assert.equal(home.aboutSneak.buttonHref, '/about')
  assert.equal(home.aboutSneak.image, '/images/about/amalfi-hd.jpg')
})

test('validateEnquiryUpdate & validatePublicEnquiry enforce strict validation', () => {
  assert.throws(
    () => validation.validateEnquiryUpdate({ id: 'enq-1', status: 'superadmin' }),
    validation.ValidationError
  )
  assert.equal(
    validation.validateEnquiryUpdate({ id: 'enq-1', status: 'converted', notes: 'Booked' }).status,
    'converted'
  )

  assert.throws(
    () => validation.validatePublicEnquiry({ name: 'Test', phone: '123', destination: 'Goa' }),
    validation.ValidationError
  )
  assert.throws(
    () =>
      validation.validatePublicEnquiry({
        name: 'Test',
        phone: '+91 9876543210',
        destination: 'Goa',
        email: 'bad-email',
      }),
    validation.ValidationError
  )
  assert.throws(
    () =>
      validation.validatePublicEnquiry({
        name: 'Bot',
        phone: '+91 9876543210',
        destination: 'Goa',
        website: 'https://spam.example',
      }),
    validation.ValidationError
  )
})

test('checkRateLimit blocks requests past threshold within window', () => {
  const key = `test-rl-${Date.now()}`
  assert.equal(validation.checkRateLimit(key, 2, 60_000).allowed, true)
  assert.equal(validation.checkRateLimit(key, 2, 60_000).allowed, true)
  const blocked = validation.checkRateLimit(key, 2, 60_000)
  assert.equal(blocked.allowed, false)
  assert.ok(blocked.retryAfterSeconds >= 1)
})

test('normalizeUploadFolder and readJsonData block path traversal', async () => {
  assert.equal(github.normalizeUploadFolder('gallery'), 'public/images/gallery')
  assert.equal(github.normalizeUploadFolder('public/images/about'), 'public/images/about')
  assert.throws(
    () => github.normalizeUploadFolder('public/images/../../src/app'),
    validation.ValidationError
  )
  assert.throws(() => github.normalizeUploadFolder('../etc'), validation.ValidationError)
  assert.throws(() => github.normalizeUploadFolder('arbitrary-dir'), validation.ValidationError)

  await assert.rejects(() => github.readJsonData('../../.env.local', {}), validation.ValidationError)
  await assert.rejects(() => github.readJsonData('src/app/page.tsx', {}), validation.ValidationError)
})

test('saveUploadedImage rejects SVG XSS, spoofed MIME/extensions, and >5MB files', async () => {
  const svgFile = new File(['<svg onload="alert(1)"></svg>'], 'xss.svg', {
    type: 'image/svg+xml',
  })
  await assert.rejects(
    () => github.saveUploadedImage('public/images/gallery', svgFile),
    validation.ValidationError
  )

  const spoofedPng = new File(['<html><script>alert(1)</script></html>'], 'evil.png', {
    type: 'image/png',
  })
  await assert.rejects(
    () => github.saveUploadedImage('public/images/gallery', spoofedPng),
    validation.ValidationError
  )

  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
  const oversized = new File(
    [Buffer.concat([pngHeader, Buffer.alloc(5 * 1024 * 1024 + 1)])],
    'big.png',
    { type: 'image/png' }
  )
  await assert.rejects(
    () => github.saveUploadedImage('public/images/gallery', oversized),
    validation.ValidationError
  )
})

test('isAuthorizedAdminUser enforces confirmed email, non-anonymous, app_metadata.role, and ADMIN_EMAILS', () => {
  const prevAllowlist = process.env.ADMIN_EMAILS
  try {
    delete process.env.ADMIN_EMAILS
    assert.equal(auth.isAuthorizedAdminUser(null), false)
    assert.equal(
      auth.isAuthorizedAdminUser({ email: 'a@b.com', email_confirmed_at: '2026-01-01', is_anonymous: true }),
      false
    )
    assert.equal(
      auth.isAuthorizedAdminUser({ email: 'a@b.com', email_confirmed_at: null }),
      false
    )
    assert.equal(
      auth.isAuthorizedAdminUser({
        email: 'editor@b.com',
        email_confirmed_at: '2026-01-01',
        app_metadata: { role: 'editor' },
        user_metadata: { role: 'admin' }, // Must NOT escalate via user_metadata
      }),
      false
    )
    assert.equal(
      auth.isAuthorizedAdminUser({
        email: 'admin@b.com',
        email_confirmed_at: '2026-01-01',
        app_metadata: { role: 'admin' },
      }),
      true
    )

    process.env.ADMIN_EMAILS = 'boss@joshytravels.com'
    assert.equal(
      auth.isAuthorizedAdminUser({
        email: 'other@joshytravels.com',
        email_confirmed_at: '2026-01-01',
        app_metadata: { role: 'admin' },
      }),
      false
    )
    assert.equal(
      auth.isAuthorizedAdminUser({
        email: 'boss@joshytravels.com',
        email_confirmed_at: '2026-01-01',
        app_metadata: { role: 'admin' },
      }),
      true
    )
  } finally {
    if (prevAllowlist === undefined) delete process.env.ADMIN_EMAILS
    else process.env.ADMIN_EMAILS = prevAllowlist
  }
})

test('isSameOriginRequest blocks cross-origin and cross-site requests', () => {
  const crossOriginReq = new Request('https://joshytravels.com/api/admin/home', {
    method: 'PUT',
    headers: {
      host: 'joshytravels.com',
      origin: 'https://attacker.example',
    },
  })
  assert.equal(auth.isSameOriginRequest(crossOriginReq), false)

  const crossSiteHeaderReq = new Request('https://joshytravels.com/api/admin/home', {
    method: 'PUT',
    headers: {
      host: 'joshytravels.com',
      'sec-fetch-site': 'cross-site',
    },
  })
  assert.equal(auth.isSameOriginRequest(crossSiteHeaderReq), false)

  const sameOriginReq = new Request('https://joshytravels.com/api/admin/home', {
    method: 'PUT',
    headers: {
      host: 'joshytravels.com',
      origin: 'https://joshytravels.com',
      'sec-fetch-site': 'same-origin',
    },
  })
  assert.equal(auth.isSameOriginRequest(sameOriginReq), true)
})
