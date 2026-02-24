'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../lib/cloud/supabaseClient'

export default function ResetPasswordPage() {

  const router = useRouter()

  const [password,setPassword] = useState('')
  const [loading,setLoading] = useState(false)
  const [error,setError] = useState('')

  async function updatePassword(){

    if(password.length < 6){
      setError('Password too short')
      return
    }

    setLoading(true)
    setError('')

    /* ================= UPDATE AUTH PASSWORD ================= */

    const { error } =
      await supabase.auth.updateUser({
        password
      })

    if(error){
      setError(error.message)
      setLoading(false)
      return
    }

    /* ================= CLEAR RESET FLAG ================= */

    const {
      data:{user}
    } = await supabase.auth.getUser()

    if(user){
      await supabase
        .from('profiles')
        .update({
          must_reset_password:false
        })
        .eq('id',user.id)
    }

    router.replace('/switch')
  }

  return(
    <div
      style={{
        height:'100vh',
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        background:'#f8fafc'
      }}
    >

      <div className="card"
        style={{width:420,padding:32}}
      >

        <h2>Set New Password</h2>

        <input
          type="password"
          placeholder="New secure password"
          value={password}
          onChange={e=>setPassword(e.target.value)}
          style={{
            width:'100%',
            padding:12,
            marginTop:14
          }}
        />

        {error && (
          <div style={{color:'red',marginTop:10}}>
            {error}
          </div>
        )}

        <button
          onClick={updatePassword}
          disabled={loading}
          className="btn btn-primary"
          style={{width:'100%',marginTop:16}}
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>

      </div>
    </div>
  )
}