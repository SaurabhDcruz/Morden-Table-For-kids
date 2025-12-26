// Utilities
const el = id => document.getElementById(id)
const isPrime = n => {
  if (n <= 1) return false
  if (n <= 3) return true
  if (n % 2 === 0 || n % 3 === 0) return false
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false
  }
  return true
}

// root for theme toggling should be the documentElement so the entire UI uses updated CSS variables
const themeRoot = document.documentElement

const app = el('app')
const numberInput = el('numberInput')
const limitRange = el('limitRange')
const limitVal = el('limitVal')
const generateBtn = el('generateBtn')
const clearBtn = el('clearBtn')
const tableContainer = el('tableContainer')
const copyAll = el('copyAll')
const themeToggle = el('themeToggle')
const generatedInfo = el('generatedInfo')
const viewGridBtn = el('viewGrid')
const viewTableBtn = el('viewTable')
const presetButtons = Array.from(
  document.querySelectorAll('.presets .small-btn')
)

let viewMode = 'grid' // or 'table'

// render helpers
function renderGrid (n, limit) {
  const grid = document.createElement('div')
  grid.className = 'grid'
  for (let i = 1; i <= limit; i++) {
    const card = document.createElement('div')
    card.className = 'cell-card'
    card.tabIndex = 0
    const expr = document.createElement('div')
    expr.innerHTML = `<div class="expr">${n} × ${i}</div><div class="meta">${n} times ${i}</div>`
    const res = document.createElement('div')
    res.style.textAlign = 'right'
    const resVal = document.createElement('div')
    resVal.className = 'res'
    resVal.textContent = n * i
    const resMeta = document.createElement('div')
    resMeta.className = 'meta'
    let tags = []
    if ((n * i) % 2 === 0) tags.push('even')
    else tags.push('odd')
    if (isPrime(n * i)) tags.push('prime')
    resMeta.textContent = tags.join(' • ')

    res.appendChild(resVal)
    res.appendChild(resMeta)

    card.appendChild(expr)
    card.appendChild(res)

    // copy on click / keyboard (enter)
    card.addEventListener('click', () => {
      const text = `${n} × ${i} = ${n * i}`
      safeCopy(text)
      showToast(`Copied: ${text}`)
    })
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter') card.click()
    })

    grid.appendChild(card)
  }
  return grid
}

function renderTable(n, limit) {
  const wrapper = document.createElement('div')
  wrapper.className = 'table-scroll'   // 👈 scroll container

  const table = document.createElement('table')
  table.className = 'tbl'

  const thead = document.createElement('thead')
  const trHead = document.createElement('tr')

  ;['#', 'Expression', 'Result', 'Notes'].forEach(h => {
    const th = document.createElement('th')
    th.textContent = h
    trHead.appendChild(th)
  })

  thead.appendChild(trHead)
  table.appendChild(thead)

  const tbody = document.createElement('tbody')

  for (let i = 1; i <= limit; i++) {
    const tr = document.createElement('tr')

    const tdIdx = document.createElement('td')
    tdIdx.textContent = i

    const tdExp = document.createElement('td')
    tdExp.textContent = `${n} × ${i}`

    const tdRes = document.createElement('td')
    tdRes.textContent = `${n * i}`

    const tdNote = document.createElement('td')
    let notes = []
    if ((n * i) % 2 === 0) notes.push('even')
    else notes.push('odd')
    if (isPrime(n * i)) notes.push('prime')
    tdNote.textContent = notes.join(', ')

    tr.append(tdIdx, tdExp, tdRes, tdNote)

    tr.addEventListener('click', () => {
      const text = `${n} × ${i} = ${n * i}`
      safeCopy(text)
      showToast(`Copied: ${text}`)
    })

    tbody.appendChild(tr)
  }

  table.appendChild(tbody)
  wrapper.appendChild(table)

  return wrapper   // 👈 return wrapper instead of table
}


// safe clipboard copy with fallback
function safeCopy (text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text))
  } else {
    return fallbackCopy(text)
  }
}
function fallbackCopy (text) {
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.position = 'fixed'
  ta.style.left = '-9999px'
  document.body.appendChild(ta)
  ta.select()
  try {
    document.execCommand('copy')
  } catch (e) {}
  ta.remove()
}

function validateInputs () {
  const raw = (numberInput.value || '').toString()
  if (raw.trim() === '') {
    showToast('Please enter a number', true)
    numberInput.focus()
    return null
  }
  const n = Number(raw)
  if (!Number.isFinite(n) || Number.isNaN(n)) {
    showToast('Please enter a valid finite number', true)
    numberInput.focus()
    return null
  }
  let limit = Number(limitRange.value)
  if (!Number.isInteger(limit) || limit < 1) {
    showToast('Limit must be an integer ≥ 1', true)
    return null
  }
  return { n, limit }
}

function generate () {
  const valid = validateInputs()
  if (!valid) return
  const { n, limit } = valid

  tableContainer.innerHTML = ''
  const title = document.createElement('div')
  title.className = 'table-title'
  const h = document.createElement('div')
  h.innerHTML = `<strong>Table for ${n}</strong><div class="muted">1..${limit}</div>`
  title.appendChild(h)
  tableContainer.appendChild(title)

  const content =
    viewMode === 'grid' ? renderGrid(n, limit) : renderTable(n, limit)

  // smooth reveal
  content.style.opacity = 0
  content.style.transition = 'opacity .36s ease, transform .36s ease'
  content.style.transform = 'translateY(6px)'
  tableContainer.appendChild(content)
  requestAnimationFrame(() => {
    content.style.opacity = 1
    content.style.transform = 'translateY(0)'
  })

  generatedInfo.textContent = `Generated ${limit} rows for ${n}`
}

function clearAll () {
  numberInput.value = ''
  limitRange.value = 10
  limitVal.textContent = 10
  tableContainer.innerHTML = ''
  generatedInfo.textContent = 'Ready'
  // remove active states
  presetButtons.forEach(b => b.classList.remove('active'))
  viewGridBtn.classList.add('active')
  viewTableBtn.classList.remove('active')
  viewMode = 'grid'
  numberInput.focus()
}

function copyAllText () {
  const valid = validateInputs()
  if (!valid) return
  const { n, limit } = valid

  let text = `Multiplication table for ${n} (1..${limit})\n`
  for (let i = 1; i <= limit; i++) {
    text += `${n} × ${i} = ${n * i}\n`
  }
  safeCopy(text)
  showToast('Table copied to clipboard')
}

// small toasts
let toastTimer = null
function showToast (msg, isError = false) {
  if (toastTimer) clearTimeout(toastTimer)
  let t = document.getElementById('toastMsg')
  if (!t) {
    t = document.createElement('div')
    t.id = 'toastMsg'
    t.style.position = 'fixed'
    t.style.right = '20px'
    t.style.bottom = '20px'
    t.style.padding = '12px 16px'
    t.style.borderRadius = '10px'
    t.style.boxShadow = '0 12px 30px rgba(2,6,23,0.4)'
    t.style.zIndex = 99999
    t.style.transition = 'opacity .18s'
    document.body.appendChild(t)
  }
  t.textContent = msg
  t.style.background = isError ? 'rgba(184,28,28,0.9)' : 'rgba(11,22,40,0.9)'
  t.style.color = 'white'
  t.style.opacity = '1'
  toastTimer = setTimeout(() => {
    t.style.opacity = '0'
  }, 2200)
}

// wire events
generateBtn.addEventListener('click', generate)
clearBtn.addEventListener('click', clearAll)
limitRange.addEventListener(
  'input',
  () => (limitVal.textContent = limitRange.value)
)

// presets: update slider + label + active state + auto-generate
presetButtons.forEach(b => {
  b.addEventListener('click', () => {
    presetButtons.forEach(x => x.classList.remove('active'))
    b.classList.add('active')
    limitRange.value = b.dataset.preset
    limitVal.textContent = b.dataset.preset
    // regenerate immediately for user convenience
    generate()
  })
})

// view buttons: set view mode, active state, and re-render if table exists
function setView (mode) {
  viewMode = mode
  if (mode === 'grid') {
    viewGridBtn.classList.add('active')
    viewTableBtn.classList.remove('active')
  } else {
    viewGridBtn.classList.remove('active')
    viewTableBtn.classList.add('active')
  }
  // re-render current content if inputs valid
  const valid = validateInputs()
  if (valid) generate()
}
viewGridBtn.addEventListener('click', () => setView('grid'))
viewTableBtn.addEventListener('click', () => setView('table'))

copyAll.addEventListener('click', copyAllText)

// Theme toggle now toggles the attribute on document.documentElement (html),
// so CSS variables apply to the entire UI (body, header, controls, etc.)
themeToggle.addEventListener('click', () => {
  const current = themeRoot.getAttribute('data-theme') || 'dark'
  const next = current === 'dark' ? 'light' : 'dark'
  themeRoot.setAttribute('data-theme', next)
  // re-render so computed colors (text gradients/fallbacks) are applied immediately
  const valid = validateInputs()
  if (valid) generate()
  showToast(next === 'dark' ? 'Dark mode' : 'Light mode')
})

// allow enter to generate
numberInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') generateBtn.click()
})

// initial render on load
window.addEventListener('load', () => {
  // ensure initial active states are consistent
  viewGridBtn.classList.add('active')
  viewTableBtn.classList.remove('active')
  limitVal.textContent = limitRange.value
  // ensure html has a theme attribute (matches initial markup)
  if (!themeRoot.getAttribute('data-theme'))
    themeRoot.setAttribute('data-theme', 'dark')
  generate()
})
