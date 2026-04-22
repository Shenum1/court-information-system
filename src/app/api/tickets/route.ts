import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: userProfile } = await supabase
    .from('users').select('role').eq('id', user.id).single()

  let query = supabase
    .from('tickets')
    .select(`*, creator:users!tickets_created_by_fkey(id, name, email, role), assignee:users!tickets_assigned_to_fkey(id, name, email, role)`)
    .order('created_at', { ascending: false })

  if (userProfile?.role === 'court_staff') {
    query = query.eq('created_by', user.id)
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ data })
}

export async function POST(request: NextRequest) {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()

  if (!body.title || !body.description || !body.service_category || !body.priority) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('tickets')
    .insert({
      title: body.title.trim(),
      description: body.description.trim(),
      service_category: body.service_category,
      priority: body.priority,
      status: 'Open',
      created_by: user.id,
      assigned_to: null,
    })
    .select(`*, creator:users!tickets_created_by_fkey(id, name, email, role)`)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ data }, { status: 201 })
}