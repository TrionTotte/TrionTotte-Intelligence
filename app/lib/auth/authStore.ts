type AuthState =
  | 'booting'
  | 'authenticated'
  | 'unauthenticated'

type Authority = {
  state: AuthState
  role: string | null
  orgId: string | null
}

let authority: Authority = {
  state: 'booting',
  role: null,
  orgId: null,
}

const listeners = new Set<() => void>()

export function getAuthority() {
  return authority
}

export function setAuthority(
  next: Authority
) {
  authority = next
  listeners.forEach(l => l())
}

export function subscribe(
  cb: () => void
): () => void {

  listeners.add(cb)

  return () => {
    listeners.delete(cb)
  }
}