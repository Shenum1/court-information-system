'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Scale, Shield, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (!loading && user) router.push('/dashboard')
  }, [user, loading, router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setSubmitting(false) }
    else router.push('/dashboard')
  }

  if (loading) return null

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-black flex-col justify-between p-12 border-r border-neutral-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gold-400 rounded-lg flex items-center justify-center">
            <Scale className="w-5 h-5 text-black" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Court of Appeal</p>
            <p className="text-neutral-400 text-xs">Federal Republic of Nigeria</p>
          </div>
        </div>

        <div>
          <div className="mb-8">
            <div className="w-16 h-16 bg-gold-400/10 border border-gold-400/30 rounded-2xl flex items-center justify-center mb-6">
              <Shield className="w-8 h-8 text-gold-400" />
            </div>
            <h1 className="text-4xl text-white font-bold leading-tight mb-4">
              IT Service<br />Management
            </h1>
            <p className="text-neutral-400 text-base leading-relaxed max-w-sm">
              Centralized platform for reporting, tracking, and resolving IT issues across the Court of Appeal.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Services',       value: '5' },
              { label: 'Ticket Stages',  value: '4' },
              { label: 'Access Roles',   value: '3' },
            ].map(item => (
              <div key={item.label} className="bg-neutral-900 rounded-xl p-4 border border-neutral-800">
                <p className="text-gold-400 text-xl font-bold">{item.value}</p>
                <p className="text-neutral-500 text-xs mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-neutral-600 text-xs">© {new Date().getFullYear()} Court of Appeal — IT Department</p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-white">
        <div className="w-full max-w-md animate-slide-up">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
              <Scale className="w-5 h-5 text-gold-400" />
            </div>
            <div>
              <p className="text-black font-semibold text-sm">Court of Appeal</p>
              <p className="text-neutral-500 text-xs">IT Service Management</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl text-black font-bold mb-2">Welcome back</h2>
            <p className="text-neutral-500 text-sm">Sign in to access the ITSM portal</p>
          </div>

          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <Input id="email" label="Email Address" type="email"
              placeholder="you@courtofappeal.gov.ng"
              value={email} onChange={e => setEmail(e.target.value)} required />
            <Input id="password" label="Password" type="password"
              placeholder="Enter your password"
              value={password} onChange={e => setPassword(e.target.value)} required />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-6 bg-black text-white font-semibold rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting && <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
              Sign In
            </button>
          </form>

          <div className="mt-8 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
            <p className="text-xs font-semibold text-neutral-600 mb-3">Demo Credentials</p>
            <div className="space-y-2">
              {[
                { role: 'Admin',        email: 'admin@court.gov.ng',    pass: 'password123' },
                { role: 'IT Staff',     email: 'itstaff@court.gov.ng',  pass: 'password123' },
                { role: 'Court Staff',  email: 'staff@court.gov.ng',    pass: 'password123' },
              ].map(cred => (
                <div
                  key={cred.role}
                  className="flex items-center justify-between cursor-pointer hover:bg-neutral-100 p-2 rounded-md transition-colors"
                  onClick={() => { setEmail(cred.email); setPassword(cred.pass) }}
                >
                  <span className="text-xs font-semibold text-black">{cred.role}</span>
                  <span className="text-xs text-neutral-500 font-mono">{cred.email}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-neutral-400 mt-2">Click a row to auto-fill</p>
          </div>
        </div>
      </div>
    </div>
  )
}