
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { encryptText } from '@/lib/crypto'

const allowedTypes = ['zakat', 'infak', 'sedekah', 'wakaf'] as const

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { message: 'Silakan login terlebih dahulu.' },
        { status: 401 }
      )
    }

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profileError || profile?.role !== 'donatur') {
      return NextResponse.json(
        {
          message: 'Hanya pengguna dengan role donatur yang dapat melakukan donasi.',
        },
        { status: 403 }
      )
    }

    const body = await request.json()

    const programId = String(body.programId || '')
    const type = String(body.type || '')

    const amount =
      typeof body.amount === 'number'
        ? body.amount
        : typeof body.amount === 'string' && /^\d+$/.test(body.amount)
          ? Number(body.amount)
          : NaN

    const isAnonymous = body.isAnonymous

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

    if (!uuidPattern.test(programId)) {
      return NextResponse.json(
        { message: 'Program donasi tidak valid.' },
        { status: 400 }
      )
    }

    if (!allowedTypes.includes(type as typeof allowedTypes[number])) {
      return NextResponse.json(
        { message: 'Jenis donasi tidak valid.' },
        { status: 400 }
      )
    }

    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      amount > 100000000000
    ) {
      return NextResponse.json(
        { message: 'Nominal donasi tidak valid.' },
        { status: 400 }
      )
    }

    if (typeof isAnonymous !== 'boolean') {
      return NextResponse.json(
        { message: 'Pilihan anonim tidak valid.' },
        { status: 400 }
      )
    }

    const { data: program, error: programError } = await supabase
      .from('programs')
      .select('id')
      .eq('id', programId)
      .single()

    if (programError || !program) {
      return NextResponse.json(
        { message: 'Program donasi tidak ditemukan.' },
        { status: 404 }
      )
    }

    const encryptedAmount = encryptText(String(amount))

    const { data: donation, error: donationError } = await supabase
      .from('donations')
      .insert({
        user_id: user.id,
        program_id: programId,
        type,
        amount_enc: encryptedAmount,
        is_anonymous: isAnonymous,
      })
      .select('id')
      .single()

    if (donationError || !donation) {
      console.error('Donation insert error:', donationError?.message)

      return NextResponse.json(
        { message: 'Donasi gagal disimpan. Silakan coba lagi.' },
        { status: 500 }
      )
    }

    const admin = createAdminClient()

    const { error: auditError } = await admin
      .from('audit_logs')
      .insert({
        actor_id: user.id,
        action: 'donation_created',
        object_type: 'donation',
        object_id: donation.id,
      })

    if (auditError) {
      console.error('Donation audit error:', auditError.message)

      return NextResponse.json(
        {
          message: 'Donasi tersimpan, tetapi pencatatan audit gagal. Hubungi administrator.',
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        message: 'Donasi berhasil dicatat.',
        donationId: donation.id,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Donation API error:', error)

    return NextResponse.json(
      { message: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    )
  }
}
