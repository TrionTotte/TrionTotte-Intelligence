'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type UserRole = 'physio' | 'head_physio'

type User = {
  id: string
  name: string
  email: string
  role: UserRole
}

export default function OnboardingUsersPage() {
  const router = useRouter()

  const [users, setUsers] = useState<User[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<UserRole>('physio')
  const [loading, setLoading] = useState(false)

  function addUser() {
    if (!name || !email.includes('@')) return

    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email,
      role,
    }

    setUsers((prev) => [...prev, newUser])
    setName('')
    setEmail('')
    setRole('physio')
  }

  async function completeOnboarding() {
    if (users.length === 0) return

    setLoading(true)

    /**
     * TODO:
     * Replace with API call using your existing SQL.
     * This is where users get persisted.
     */
    console.log('CREATING USERS:', users)

    await new Promise((r) => setTimeout(r, 800))

    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center px-6 py-10">
      <div className="w-full max-w-4xl">
        {/* HEADER */}
        <header className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            Set Up Your Team
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Add physiotherapists who will use the system
          </p>
        </header>

        {/* ADD USER */}
        <section className="bg-white border rounded-2xl p-6 mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Add User
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
            />

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
            />

            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="border rounded-lg px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="physio">Physio</option>
              <option value="head_physio">Head Physio</option>
            </select>

            <button
              onClick={addUser}
              className="bg-black text-white rounded-lg px-4 py-2 hover:bg-gray-900 transition"
            >
              Add
            </button>
          </div>

          <p className="text-xs text-gray-400 mt-3">
            Users will receive an invite to set their password.
          </p>
        </section>

        {/* USERS LIST */}
        <section className="bg-white border rounded-2xl p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Team Members
          </h2>

          {users.length === 0 ? (
            <p className="text-sm text-gray-500">
              No users added yet.
            </p>
          ) : (
            <div className="space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex justify-between items-center border rounded-lg px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {u.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {u.email}
                    </p>
                  </div>
                  <span className="text-sm text-gray-600 capitalize">
                    {u.role.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* CTA */}
        <div className="flex justify-end mt-8">
          <button
            disabled={users.length === 0 || loading}
            onClick={completeOnboarding}
            className="px-8 py-3 rounded-xl bg-black text-white font-medium disabled:opacity-40 hover:bg-gray-900 transition"
          >
            {loading ? 'Finalising…' : 'Continue to Dashboard'}
          </button>
        </div>
      </div>
    </div>
  )
}
