import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getResend, EMAIL_FROM } from '@/lib/resend'

const DB_LIMIT_MB = 500
const STORAGE_LIMIT_MB = 1024
const ALERTA_PERCENTUAL = 80
const ALERTA_EMAIL = 'alan.agrd@gmail.com'

interface ItemUso {
  nome: string
  usado: number
  limite: number
  percentual: number
}

function buildEmail(itens: ItemUso[]): string {
  const linhas = itens.map(item => `
    <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:16px;margin-bottom:12px;">
      <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#9a3412;">${item.nome}</p>
      <p style="margin:0 0 8px;font-size:13px;color:#c2410c;">
        ${item.usado.toFixed(1)} MB de ${item.limite} MB usados (<strong>${item.percentual.toFixed(1)}%</strong>)
      </p>
      <div style="background:#e5e7eb;border-radius:4px;height:8px;">
        <div style="background:#ea580c;border-radius:4px;height:8px;width:${Math.min(item.percentual, 100).toFixed(0)}%;"></div>
      </div>
    </div>
  `).join('')

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
  <body style="margin:0;padding:40px 20px;background:#f3f4f6;font-family:-apple-system,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
        <tr><td style="background:#E87722;padding:24px 32px;">
          <p style="margin:0;color:#fff;font-size:18px;font-weight:700;">AGOS Serviços</p>
          <p style="margin:4px 0 0;color:rgba(255,255,255,0.8);font-size:12px;">Portal de Descrições de Serviço</p>
        </td></tr>
        <tr><td style="padding:32px;">
          <p style="margin:0 0 8px;font-size:16px;font-weight:700;color:#111;">⚠️ Alerta de uso — Supabase Free</p>
          <p style="margin:0 0 20px;font-size:14px;color:#6b7280;">
            Um ou mais recursos estão acima de ${ALERTA_PERCENTUAL}% do limite do plano gratuito.
            Considere fazer upgrade ou remover dados antigos.
          </p>
          ${linhas}
          <p style="margin:20px 0 0;font-size:12px;color:#9ca3af;">
            Verifique em <a href="https://supabase.com/dashboard" style="color:#E87722;">supabase.com/dashboard</a> → Settings → Usage
          </p>
        </td></tr>
        <tr><td style="background:#f9fafb;padding:16px 32px;border-top:1px solid #e5e7eb;">
          <p style="margin:0;font-size:11px;color:#9ca3af;text-align:center;">E-mail automático do sistema de monitoramento.</p>
        </td></tr>
      </table>
    </td></tr></table>
  </body></html>`
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createClient()
  const alertas: ItemUso[] = []
  const metricas: Record<string, string> = {}

  // Tamanho do banco via função SQL
  const { data: dbMB, error: dbError } = await supabase.rpc('get_db_size_mb')
  if (dbError) {
    console.error('[monitor-uso] Erro ao checar DB:', dbError)
  } else {
    const dbSizeMB = Number(dbMB)
    const dbPercentual = (dbSizeMB / DB_LIMIT_MB) * 100
    metricas.db = `${dbSizeMB.toFixed(1)} MB (${dbPercentual.toFixed(1)}%)`
    if (dbPercentual >= ALERTA_PERCENTUAL) {
      alertas.push({ nome: 'Banco de Dados (PostgreSQL)', usado: dbSizeMB, limite: DB_LIMIT_MB, percentual: dbPercentual })
    }
  }

  // Tamanho do storage (todos os buckets)
  const { data: storageObjs, error: storageError } = await supabase
    .schema('storage')
    .from('objects')
    .select('metadata')

  if (storageError) {
    console.error('[monitor-uso] Erro ao checar storage:', storageError)
  } else {
    const totalBytes = (storageObjs ?? []).reduce((acc, obj: any) => acc + Number(obj.metadata?.size ?? 0), 0)
    const storageMB = totalBytes / (1024 * 1024)
    const storagePercentual = (storageMB / STORAGE_LIMIT_MB) * 100
    metricas.storage = `${storageMB.toFixed(1)} MB (${storagePercentual.toFixed(1)}%)`
    if (storagePercentual >= ALERTA_PERCENTUAL) {
      alertas.push({ nome: 'Storage (arquivos / PDFs)', usado: storageMB, limite: STORAGE_LIMIT_MB, percentual: storagePercentual })
    }
  }

  console.log('[monitor-uso]', metricas)

  if (alertas.length === 0) {
    return NextResponse.json({ status: 'ok', metricas })
  }

  const { error: emailError } = await getResend().emails.send({
    from: EMAIL_FROM,
    to: ALERTA_EMAIL,
    subject: `⚠️ Alerta: uso do Supabase acima de ${ALERTA_PERCENTUAL}%`,
    html: buildEmail(alertas),
  })

  if (emailError) {
    console.error('[monitor-uso] Erro ao enviar email:', emailError)
    return NextResponse.json({ status: 'alerta_sem_email', metricas, alertas, error: emailError }, { status: 500 })
  }

  return NextResponse.json({ status: 'alerta_enviado', metricas, alertas })
}
