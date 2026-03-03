'use client'

import { useEffect, useState } from 'react'

export default function ThemeToggle() {

  const [mode, setMode] =
    useState<'light' | 'dark'>('light')

  useEffect(() => {
  const saved =
    (localStorage.getItem('tt_theme') as
      | 'light'
      | 'dark'
      | null) || 'light'

  document.documentElement.setAttribute(
    'data-theme',
    saved
  )

  setMode(saved)
}, [])
  function toggle() {

    const next =
      mode === 'light' ? 'dark' : 'light'

    setMode(next)

    localStorage.setItem('tt_theme', next)

    document.documentElement.dataset.theme =
      next
  }

  return (
  <button
    onClick={toggle}
    className="btn btn-outline"
    style={{
      position: 'fixed',
      right: 18,
      bottom: 18,
      zIndex: 9999
    }}
  >
    {mode === 'light'
      ? 'Dark Mode'
      : 'Lite Mode'}
  </button>
)
}