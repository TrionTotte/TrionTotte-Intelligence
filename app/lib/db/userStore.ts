export type Role = 'physio' | 'coach' | 'analyst'

export type StaffUser = {
  id: string
  name: string
  role: Role
  pinHash: string
  orgId: string
  teamIds: string[]
  createdAt: number
  active: boolean
}

const KEY = 'tt_users'

function hashPin(pin: string) {
  return btoa(pin + 'tt-secure')
}

/* =========================
   CORE STORAGE
========================= */

export function getUsers(): StaffUser[] {
  if (typeof window === 'undefined') return []
  return JSON.parse(localStorage.getItem(KEY) || '[]')
}

export function saveUsers(users: StaffUser[]) {
  localStorage.setItem(KEY, JSON.stringify(users))
}

export function addUser(user: StaffUser) {
  const users = getUsers()
  users.push(user)
  saveUsers(users)
}

/* =========================
   AUTH / SESSION
========================= */

export function verifyPin(userId: string, pin: string) {
  const users = getUsers()
  const user = users.find(u => u.id === userId)

  if (!user) return false
  if (!user.active) return false

  return user.pinHash === hashPin(pin)
}

export function setCurrentUser(id: string) {
  localStorage.setItem('tt_current_user_id', id)
}

export function getCurrentUser(): StaffUser | null {
  const id = localStorage.getItem('tt_current_user_id')
  return getUsers().find(u => u.id === id) || null
}

export function clearCurrentUser() {
  localStorage.removeItem('tt_current_user')
}
/* =========================
   CREATION
========================= */

export function createStaffUser(
  name: string,
  role: Role,
  pin: string,
  orgId: string
) {
  const newUser: StaffUser = {
    id: crypto.randomUUID(),
    name,
    role,
    pinHash: hashPin(pin),
    orgId,
    teamIds: [],
    createdAt: Date.now(),
    active: true,
  }

  addUser(newUser)
}

/* =========================
   ADMIN CONTROLS
========================= */

export function updateUserRole(userId: string, role: Role) {
  const users = getUsers()
  const updated = users.map(u =>
    u.id === userId ? { ...u, role } : u
  )
  saveUsers(updated)
}

export function toggleUserActive(userId: string) {
  const users = getUsers()
  const updated = users.map(u =>
    u.id === userId ? { ...u, active: !u.active } : u
  )
  saveUsers(updated)
}



export function resetUserPin(userId: string, newPin: string) {
  const users = getUsers()
  const updated = users.map(u =>
    u.id === userId
      ? { ...u, pinHash: hashPin(newPin) }
      : u
  )
  saveUsers(updated)
}

/* =========================
   HELPERS
========================= */

export function getActiveUsers() {
  return getUsers().filter(u => u.active)
}

export function getUsersByRole(role: Role) {
  return getUsers().filter(u => u.role === role && u.active)
}

export function getUsersForTeam(teamId: string) {
  return getUsers().filter(
    u => u.active && u.teamIds.includes(teamId)
  )

}
export function assignTeams(userId: string, teamIds: string[]) {
  const users = getUsers()

  const updated = users.map(u => {
    if (u.id !== userId) return u
    return { ...u, teamIds }
  })

  saveUsers(updated)
}


