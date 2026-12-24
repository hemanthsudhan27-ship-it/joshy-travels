import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const require = createRequire(import.meta.url)
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joshy-seo-test-'))

function loadTsModule(relPath, targetName) {
  const fullPath = path.resolve(process.cwd(), relPath)
  const source = fs.readFileSync(fullPath, 'utf-8')
  const rewritten = source
    .replace(/@\/lib\/validation/g, './validation.cjs')
    .replace(/@\/lib\/seo\/config/g, './config.cjs')
    .replace(/@\/lib\/seo\/canonical/g, './canonical.cjs')
    .replace(/['"]\.\/config['"]/g, '"./config.cjs"')
    .replace(/['"]\.\/canonical['"]/g, '"./canonical.cjs"')

  const transpiled = ts.transpileModule(rewritten, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  })

  const outPath = path.join(tmpDir, `${targetName}.cjs`)
  fs.writeFileSync(outPath, transpiled.outputText, 'utf-8')
  return require(outPath)
}

loadTsModule('src/lib/validation.ts', 'validation')
const configMod = loadTsModule('src/lib/seo/config.ts', 'config')
const canonicalMod = loadTsModule('src/lib/seo/canonical.ts', 'canonical')
const seoValMod = loadTsModule('src/lib/seo/validation.ts', 'seo-validation')
const schemaMod = loadTsModule('src/lib/seo/structured-data.ts', 'structured-data')
const sitemapMod = loadTsModule('src/lib/seo/sitemap.ts', 'sitemap')
const overviewMod = loadTsModule('src/lib/seo/overview.ts', 'overview')

const seoSettings = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/seo-settings.json'), 'utf-8')
)
const businessProfile = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/business-profile.json'), 'utf-8')
)
const destinations = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/destinations.json'), 'utf-8')
)
const packages = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/packages.json'), 'utf-8')
)
const guides = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/guides.json'), 'utf-8')
)

test('normalizeSiteUrl & buildCanonicalUrl enforce clean canonical URLs', () => {
  assert.equal(configMod.normalizeSiteUrl('https://joshytravels.com/'), 'https://joshytravels.com')
  assert.equal(
    canonicalMod.buildCanonicalUrl('/destinations/kerala/?utm_source=test', 'https://joshytravels.com'),
    'https://joshytravels.com/destinations/kerala'
  )
  assert.equal(
    canonicalMod.buildCanonicalUrl('/', 'https://joshytravels.com'),
    'https://joshytravels.com'
  )
  // Unsafe canonical override is rejected and falls back cleanly
  assert.equal(
    canonicalMod.buildCanonicalUrl('/about', 'https://joshytravels.com', 'javascript:alert(1)'),
    'https://joshytravels.com/about'
  )
})

test('serializeJsonLd escapes script breakout characters and TravelAgency omits fake ratings', () => {
  const escaped = schemaMod.serializeJsonLd({
    title: '</script><script>alert(1)</script>&test',
  })
  assert.equal(escaped.includes('<'), false)
  assert.equal(escaped.includes('>'), false)
  assert.equal(escaped.includes('&'), false)

  const org = schemaMod.buildTravelAgencyJsonLd(businessProfile, 'https://joshytravels.com')
  assert.equal(org['@type'], 'TravelAgency')
  assert.equal(org.name, 'Joshy Tours & Travels LLP')
  assert.equal(org.address.postalCode, '673004')
  assert.equal(Array.isArray(org.department), true)
  assert.equal(org.department.length, 1)
  assert.equal(org.aggregateRating, undefined)
})

test('buildSitemapEntries includes Kerala and published packages while excluding drafts and noindex', () => {
  const modifiedPackages = [
    ...packages,
    {
      ...packages[0],
      id: 'pkg-draft',
      slug: 'draft-only-package',
      published: false,
    },
    {
      ...packages[0],
      id: 'pkg-noindex',
      slug: 'noindex-package',
      published: true,
      seo: { noIndex: true },
    },
  ]

  const entries = sitemapMod.buildSitemapEntries({
    settings: seoSettings,
    destinations,
    packages: modifiedPackages,
    guides,
  })

  const urls = entries.map((e) => e.url)
  assert.equal(urls.includes('https://joshytravels.com'), true)
  assert.equal(urls.includes('https://joshytravels.com/destinations/kerala'), true)
  assert.equal(
    urls.includes('https://joshytravels.com/packages/kerala-family-tour-package-munnar-thekkady-alleppey'),
    true
  )
  assert.equal(urls.includes('https://joshytravels.com/packages/draft-only-package'), false)
  assert.equal(urls.includes('https://joshytravels.com/packages/noindex-package'), false)
  // Draft guides remain excluded until published
  assert.equal(
    urls.some((u) => u.includes('/guides/best-kerala-tour-packages-from-calicut')),
    false
  )
})

test('validateRedirectInput rejects admin overrides, self-redirects, and loops', () => {
  assert.throws(
    () =>
      seoValMod.validateRedirectInput(
        { sourcePath: '/admin/secret', destinationPath: '/' },
        []
      ),
    /cannot override/i
  )
  assert.throws(
    () =>
      seoValMod.validateRedirectInput(
        { sourcePath: '/seo', destinationPath: '/' },
        []
      ),
    /cannot override/i
  )
  assert.throws(
    () =>
      seoValMod.validateRedirectInput(
        { sourcePath: '/old-slug', destinationPath: '/old-slug' },
        []
      ),
    /cannot be identical/i
  )
  assert.throws(
    () =>
      seoValMod.validateRedirectInput(
        { sourcePath: '/b', destinationPath: '/a' },
        [{ id: 'r1', sourcePath: '/a', destinationPath: '/b', permanent: true, active: true, createdAt: '' }]
      ),
    /circular/i
  )

  const valid = seoValMod.validateRedirectInput(
    { sourcePath: '/old-kerala/', destinationPath: '/destinations/kerala', permanent: true },
    []
  )
  assert.equal(valid.sourcePath, '/old-kerala')
  assert.equal(valid.destinationPath, '/destinations/kerala')
})

test('validateSeoSettings rejects invalid GA4 IDs and accepts valid config', () => {
  assert.throws(
    () =>
      seoValMod.validateSeoSettings(
        { ...seoSettings, gaMeasurementId: 'INVALID-123' },
        seoSettings
      ),
    /G-XXXXXXXXXX/i
  )
  const valid = seoValMod.validateSeoSettings(
    {
      ...seoSettings,
      gaMeasurementId: 'G-TEST123456',
      googleSiteVerification: 'verify_token_12345',
    },
    seoSettings
  )
  assert.equal(valid.gaMeasurementId, 'G-TEST123456')
  assert.equal(valid.googleSiteVerification, 'verify_token_12345')
})

test('computeSeoOverviewMetrics returns real project counts without fake metrics', () => {
  const metrics = overviewMod.computeSeoOverviewMetrics({
    settings: seoSettings,
    profile: businessProfile,
    destinations,
    packages,
    guides,
    faqs: [],
    redirects: [],
  })
  assert.equal(metrics.publishedDestinations, 8)
  assert.equal(metrics.publishedPackages, 3)
  assert.equal(metrics.publishedGuides, 0)
  assert.equal(metrics.draftGuides, 6)
  assert.equal(metrics.totalPublishedIndexablePages, 20)
})

test.after(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true })
})
