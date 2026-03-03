'use client'

import { useEffect, useState } from 'react'
import {
  getAuthority,
  subscribe,
} from './authStore'

export function useAuth() {

  const [auth, setAuth] =
    useState(getAuthority())

useEffect(() => {

  const unsubscribe = subscribe(() => {
    setAuth(getAuthority())
  })

  return () => {
    unsubscribe?.()
  }

}, [])

  return auth
}