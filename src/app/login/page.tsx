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
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setSubmitting(false)
    } else {
      router.push('/dashboard')
    }
  }

  if (loading) return null

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy-950 flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gold-400 rounded-lg flex items-center justify-center">
            <Scale className="w-5 h-5 text-navy-950" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Court of Appeal</p>
            <p className="text-navy-400 text-xs">Federal Republic of Nigeria</p>
          </div>
        </div>

        <div>
          <div className="mb-8">
            <div className="w-16 h-16 bg-gold-400/10 border border-gold-400/20 rounded-2xl flex items-center justify-center mb-6">
              <Shield className="w-8 h-8 text-gold-400" />
            </div>
            <h1 className="text-4xl text-white font-normal leading-tight mb-4">
              IT Service<br />Management
            </h1>
            <p className="text-navy-400 text-base leading-relaxed max-w-sm">
              Centralized platform for reporting, tracking, and resolving IT issues across the Court of Appeal.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Services', value: '5' },
              { label: 'Ticket Workflow', value: '4 Stages' },
              { label: 'Access Roles', value: '3' },
            ].map(item => (
              <div key={item.label} className="bg-navy-900 rounded-xl p-4 border border-navy-800">
                <p className="text-gold-400 text-xl font-semibold">{item.value}</p>
                <p className="text-navy-500 text-xs mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-navy-600 text-xs">
          © {new Date().getFullYear()} Court of Appeal — IT Department
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md animate-slide-up">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-navy-950 rounded-lg flex items-center justify-center">
              <Scale className="w-5 h-5 text-gold-400" />
            </div>
            <div>
              <p className="text-navy-950 font-semibold text-sm">Court of Appeal</p>
              <p className="text-slate-500 text-xs">IT Service Management</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl text-navy-950 font-normal mb-2">Welcome back</h2>
            <p className="text-slate-500 text-sm">Sign in to access the ITSM portal</p>
          </div>

          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <Input
              id="email"
              label="Email Address"
              type="email"
              placeholder="you@courtofappeal.gov.ng"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              id="password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={submitting}
            >
              Sign In
            </Button>
          </form>

          <div className="mt-8 p-4 bg-slate-50 rounded-lg border border-slate-100">
            <p className="text-xs font-semibold text-slate-600 mb-3">Demo Credentials</p>
            <div className="space-y-2">
              {[
                { role: 'Admin', email: 'admin@court.gov.ng', pass: 'password123' },
                { role: 'IT Staff', email: 'itstaff@court.gov.ng', pass: 'password123' },
                { role: 'Court Staff', email: 'staff@court.gov.ng', pass: 'password123' },
              ].map(cred => (
                <div
                  key={cred.role}
                  className="flex items-center justify-between cursor-pointer hover:bg-slate-100 p-2 rounded-md transition-colors"
                  onClick={() => { setEmail(cred.email); setPassword(cred.pass) }}
                >
                  <span className="text-xs font-medium text-navy-700">{cred.role}</span>
                  <span className="text-xs text-slate-500 font-mono">{cred.email}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">Click a row to auto-fill credentials</p>
          </div>
        </div>
      </div>
    </div>
  )
}
