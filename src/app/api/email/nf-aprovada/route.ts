import { NextRequest, NextResponse } from 'next/server'
import { getResend, EMAIL_FROM } from '@/lib/resend'
import { templateNFAprovada } from '@/lib/email-templates'

export async function POST(req: NextRequest) {
  try {
    const { emailsNF, obraNome, mesReferencia, numerods, dsLink } = await req.json() as {
      emailsNF: string[]
      obraNome: string
      mesReferencia: string
      numerods: string | null
      dsLink: string
    }

    if (!emailsNF?.length) {
      return NextResponse.json({ ok: true })
    }

    const { subject, html } = templateNFAprovada({ obraNome, mesReferencia, numerods, dsLink })

    const results = await Promise.allSettled(
      emailsNF.map(email =>
        getResend().emails.send({ from: EMAIL_FROM, to: email, subject, html })
      )
    )

    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        console.error(`[email/nf-aprovada] Falha ao enviar para ${emailsNF[i]}:`, r.reason)
      } else if (r.value.error) {
        console.error(`[email/nf-aprovada] Resend error para ${emailsNF[i]}:`, r.value.error)
      }
    })
  } catch (err) {
    console.error('[email/nf-aprovada] Unexpected error:', err)
  }

  return NextResponse.json({ ok: true })
}
