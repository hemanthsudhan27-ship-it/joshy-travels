import assert from 'node:assert/strict'

const BASE_URL = process.env.AUDIT_BASE_URL || 'http://127.0.0.1:3100'

async function run() {
  console.log(`Running live HTTP security checks against ${BASE_URL}`)

  // 1. Security headers on homepage
  const homeRes = await fetch(`${BASE_URL}/`, { redirect: 'manual' })
  assert.equal(homeRes.status, 200)
  assert.equal(homeRes.headers.get('x-powered-by'), null, 'X-Powered-By must be disabled')
  assert.equal(homeRes.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(homeRes.headers.get('x-frame-options'), 'DENY')
  assert.equal(homeRes.headers.get('referrer-policy'), 'strict-origin-when-cross-origin')
  assert.ok(homeRes.headers.get('content-security-policy'), 'CSP header must be present')
  assert.ok(homeRes.headers.get('permissions-policy'), 'Permissions-Policy header must be present')
  assert.ok(homeRes.headers.get('strict-transport-security'), 'HSTS header must be present')
  console.log('PASS: Security headers verified on /')

  // 2. Unauthenticated /admin redirects to /admin/login
  const adminRes = await fetch(`${BASE_URL}/admin`, { redirect: 'manual' })
  assert.ok(
    adminRes.status === 307 || adminRes.status === 308 || adminRes.status === 302,
    `Expected redirect from /admin, got ${adminRes.status}`
  )
  const location = adminRes.headers.get('location') || ''
  assert.ok(location.includes('/admin/login'), `Expected redirect to /admin/login, got ${location}`)
  console.log('PASS: Unauthenticated /admin redirected to /admin/login')

  // 3. Unauthenticated login page handles malformed or spoofed ?error safely
  const badErrorRes = await fetch(`${BASE_URL}/admin/login?error=%E0%A4%A`)
  assert.equal(badErrorRes.status, 200)
  const spoofErrorRes = await fetch(`${BASE_URL}/admin/login?error=Call%20Attacker%20Support`)
  assert.equal(spoofErrorRes.status, 200)
  const spoofHtml = await spoofErrorRes.text()
  assert.equal(spoofHtml.includes('Call Attacker Support'), false, 'Login page must not reflect arbitrary query error')
  console.log('PASS: Login error query parameter reflection & crash prevented')

  // 4. Unauthenticated admin API access checks
  const unauthChecks = [
    { method: 'GET', path: '/api/admin/enquiries' },
    { method: 'PUT', path: '/api/admin/enquiries', body: { id: 'x', status: 'archived' } },
    { method: 'DELETE', path: '/api/admin/enquiries?id=x' },
    { method: 'PUT', path: '/api/admin/home', body: {} },
    { method: 'PUT', path: '/api/admin/about', body: {} },
    { method: 'POST', path: '/api/admin/destinations', body: { name: 'X', slug: 'x' } },
    { method: 'PUT', path: '/api/admin/destinations', body: { id: 'x' } },
    { method: 'DELETE', path: '/api/admin/destinations?id=x' },
    { method: 'POST', path: '/api/admin/gallery', body: { title: 'X', image: '/images/a.jpg' } },
    { method: 'PUT', path: '/api/admin/gallery', body: { id: 'x' } },
    { method: 'DELETE', path: '/api/admin/gallery?id=x' },
    { method: 'POST', path: '/api/admin/reviews', body: { author: 'X', quote: 'Y' } },
    { method: 'PUT', path: '/api/admin/reviews', body: { id: 'x' } },
    { method: 'DELETE', path: '/api/admin/reviews?id=x' },
    { method: 'POST', path: '/api/admin/services', body: { title: 'X' } },
    { method: 'PUT', path: '/api/admin/services', body: {} },
    { method: 'DELETE', path: '/api/admin/services?id=x' },
    { method: 'POST', path: '/api/admin/upload' },
  ]

  for (const check of unauthChecks) {
    const res = await fetch(`${BASE_URL}${check.path}`, {
      method: check.method,
      headers: check.body ? { 'Content-Type': 'application/json' } : undefined,
      body: check.body ? JSON.stringify(check.body) : undefined,
    })
    assert.equal(res.status, 401, `Expected 401 for ${check.method} ${check.path}, got ${res.status}`)
  }
  console.log(`PASS: All ${unauthChecks.length} unauthenticated admin API endpoints rejected with 401`)

  // 5. Cross-origin CSRF rejection on state-changing routes
  const csrfRes = await fetch(`${BASE_URL}/api/admin/home`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://evil.example',
    },
    body: JSON.stringify({}),
  })
  assert.equal(csrfRes.status, 403, `Expected 403 for cross-origin PUT, got ${csrfRes.status}`)

  const publicCsrfRes = await fetch(`${BASE_URL}/api/enquiries`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://evil.example',
    },
    body: JSON.stringify({}),
  })
  assert.equal(publicCsrfRes.status, 403, `Expected 403 for cross-origin POST /api/enquiries, got ${publicCsrfRes.status}`)
  console.log('PASS: Cross-origin state-changing requests blocked with 403')

  // 6. Public GET /api/admin/destinations excludes unpublished drafts
  const destRes = await fetch(`${BASE_URL}/api/admin/destinations`)
  assert.equal(destRes.status, 200)
  const destJson = await destRes.json()
  assert.ok(Array.isArray(destJson.items))
  assert.equal(
    destJson.items.some((d) => d.published === false),
    false,
    'Unauthenticated GET /api/admin/destinations must not return drafts'
  )
  console.log('PASS: Public destinations endpoint excludes unpublished drafts')

  // 7. Public POST /api/enquiries validation & rate-limit enforcement (non-destructive invalid payloads)
  for (let i = 0; i < 5; i++) {
    const res = await fetch(`${BASE_URL}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test', phone: '123', destination: 'Goa' }),
    })
    assert.equal(res.status, 400, `Expected 400 on invalid enquiry #${i + 1}, got ${res.status}`)
  }
  const rlRes = await fetch(`${BASE_URL}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test', phone: '123', destination: 'Goa' }),
  })
  assert.equal(rlRes.status, 429, `Expected 429 rate-limit on 6th request, got ${rlRes.status}`)
  assert.ok(rlRes.headers.get('retry-after'), 'Retry-After header must be set on 429')
  console.log('PASS: Public /api/enquiries validation (400) & rate-limiting (429) verified')
}

run().catch((err) => {
  console.error('SECURITY TEST FAILED:', err)
  process.exit(1)
})
