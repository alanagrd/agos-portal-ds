'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import { createClient } from '@/lib/supabase/client'
import { Obra } from '@/types'

function EmailsNF({
  emails,
  onChange,
}: {
  emails: string[]
  onChange: (emails: string[]) => void
}) {
  const atualizar = (i: number, val: string) => {
    const novo = [...emails]
    novo[i] = val
    onChange(novo)
  }
  const adicionar = () => onChange([...emails, ''])
  const remover = (i: number) => onChange(emails.filter((_, idx) => idx !== i))

  return (
    <div className="space-y-2">
      {emails.map((email, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            value={email}
            onChange={e => atualizar(i, e.target.value)}
            placeholder={`nf${i + 1}@empresa.com.br`}
            type="email"
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#8BAB3E]"
          />
          <button
            onClick={() => remover(i)}
            className="w-8 h-8 flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        onClick={adicionar}
        className="text-xs text-[#8BAB3E] hover:underline font-medium"
      >
        + Adicionar e-mail para NF
      </button>
    </div>
  )
}

function EmailsCopia({
  emails,
  onChange,
}: {
  emails: string[]
  onChange: (emails: string[]) => void
}) {
  const atualizar = (i: number, val: string) => {
    const novo = [...emails]
    novo[i] = val
    onChange(novo)
  }
  const adicionar = () => onChange([...emails, ''])
  const remover = (i: number) => onChange(emails.filter((_, idx) => idx !== i))

  return (
    <div className="space-y-2">
      {emails.map((email, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            value={email}
            onChange={e => atualizar(i, e.target.value)}
            placeholder={`email${i + 2}@empresa.com.br`}
            type="email"
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#8BAB3E]"
          />
          <button
            onClick={() => remover(i)}
            className="w-8 h-8 flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        onClick={adicionar}
        className="text-xs text-[#8BAB3E] hover:underline font-medium"
      >
        + Adicionar e-mail em cópia
      </button>
    </div>
  )
}

export default function ObrasPage() {
  const [obras, setObras] = useState<Obra[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  // Nova obra
  const [nome, setNome] = useState('')
  const [cliente, setCliente] = useState('')
  const [codigoCliente, setCodigoCliente] = useState('')
  const [respNome, setRespNome] = useState('')
  const [respEmail, setRespEmail] = useState('')
  const [emailsCopia, setEmailsCopia] = useState<string[]>([])
  const [notificarNF, setNotificarNF] = useState(false)
  const [emailsNF, setEmailsNF] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  // Edição
  const [editando, setEditando] = useState<Obra | null>(null)
  const [editNome, setEditNome] = useState('')
  const [editCliente, setEditCliente] = useState('')
  const [editCodigoCliente, setEditCodigoCliente] = useState('')
  const [editRespNome, setEditRespNome] = useState('')
  const [editRespEmail, setEditRespEmail] = useState('')
  const [editEmailsCopia, setEditEmailsCopia] = useState<string[]>([])
  const [editNotificarNF, setEditNotificarNF] = useState(false)
  const [editEmailsNF, setEditEmailsNF] = useState<string[]>([])
  const [savingEdit, setSavingEdit] = useState(false)

  // Exclusão
  const [excluindoId, setExcluindoId] = useState<string | null>(null)

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => { loadObras() }, [])

  const loadObras = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }
    const { data } = await supabase.from('obras').select('*').order('nome')
    if (data) setObras(data)
    setLoading(false)
  }

  const salvarObra = async () => {
    if (!nome || !cliente || !respNome || !respEmail) return
    setSaving(true)
    await supabase.from('obras').insert({
      nome, cliente,
      codigo_cliente: codigoCliente.trim() || null,
      responsavel_nome: respNome,
      responsavel_email: respEmail,
      emails_copia: emailsCopia.filter(e => e.trim()),
      notificar_nf: notificarNF,
      emails_nf: emailsNF.filter(e => e.trim()),
    })
    setNome(''); setCliente(''); setCodigoCliente(''); setRespNome(''); setRespEmail('')
    setEmailsCopia([]); setNotificarNF(false); setEmailsNF([])
    setShowForm(false)
    setSaving(false)
    loadObras()
  }

  const abrirEdicao = (obra: Obra) => {
    setEditando(obra)
    setEditNome(obra.nome)
    setEditCliente(obra.cliente)
    setEditCodigoCliente(obra.codigo_cliente || '')
    setEditRespNome(obra.responsavel_nome)
    setEditRespEmail(obra.responsavel_email)
    setEditEmailsCopia(obra.emails_copia || [])
    setEditNotificarNF(obra.notificar_nf || false)
    setEditEmailsNF(obra.emails_nf || [])
  }

  const salvarEdicao = async () => {
    if (!editando || !editNome || !editCliente || !editRespNome || !editRespEmail) return
    setSavingEdit(true)
    await supabase.from('obras').update({
      nome: editNome,
      cliente: editCliente,
      codigo_cliente: editCodigoCliente.trim() || null,
      responsavel_nome: editRespNome,
      responsavel_email: editRespEmail,
      emails_copia: editEmailsCopia.filter(e => e.trim()),
      notificar_nf: editNotificarNF,
      emails_nf: editEmailsNF.filter(e => e.trim()),
    }).eq('id', editando.id)
    setSavingEdit(false)
    setEditando(null)
    loadObras()
  }

  const toggleAtiva = async (obra: Obra) => {
    await supabase.from('obras').update({ ativa: !obra.ativa }).eq('id', obra.id)
    loadObras()
  }

  const excluirObra = async (obra: Obra) => {
    setExcluindoId(obra.id)

    const { count } = await supabase
      .from('descricoes_servico')
      .select('id', { count: 'exact', head: true })
      .eq('obra_id', obra.id)

    if ((count ?? 0) > 0) {
      alert(`Não é possível excluir "${obra.nome}": existem ${count} DS(s) vinculada(s) a esta obra. Desative a obra ou remova as DSs primeiro.`)
      setExcluindoId(null)
      return
    }

    if (!confirm(`Excluir definitivamente a obra "${obra.nome}"? Esta ação não pode ser desfeita.`)) {
      setExcluindoId(null)
      return
    }

    await supabase.from('obras').delete().eq('id', obra.id)
    setExcluindoId(null)
    loadObras()
  }

  const camposBase = (
    vals: { nome: string; cliente: string; codigoCliente: string; respNome: string; respEmail: string },
    sets: { setNome: (v: string) => void; setCliente: (v: string) => void; setCodigoCliente: (v: string) => void; setRespNome: (v: string) => void; setRespEmail: (v: string) => void }
  ) => [
    { label: 'Nome da obra', val: vals.nome, set: sets.setNome, placeholder: 'Ex: Edifício Horizonte', col: 'col-span-2' },
    { label: 'Construtora / Cliente', val: vals.cliente, set: sets.setCliente, placeholder: 'Ex: LBL Engenharia', col: '' },
    { label: 'Código do cliente', val: vals.codigoCliente, set: sets.setCodigoCliente, placeholder: 'Ex: 1234', col: '' },
    { label: 'Responsável (nome)', val: vals.respNome, set: sets.setRespNome, placeholder: 'Ex: Eng. Ricardo Matos', col: '' },
    { label: 'E-mail principal', val: vals.respEmail, set: sets.setRespEmail, placeholder: 'ricardo@lbl.com.br', col: '' },
  ]

  return (
    <div className="min-h-screen bg-[#F8F9FB]">
      <Header />
      <div className="max-w-3xl mx-auto px-5 py-7">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg font-bold text-[#111]">Obras</h1>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-[#8BAB3E] hover:bg-[#7a9a35] text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
            + Nova Obra
          </button>
        </div>

        {/* Formulário nova obra */}
        {showForm && (
          <div className="bg-white rounded-xl border border-gray-100 p-6 mb-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Nova obra</h2>
            <div className="grid grid-cols-2 gap-3 mb-3">
              {camposBase(
                { nome, cliente, codigoCliente, respNome, respEmail },
                { setNome, setCliente, setCodigoCliente, setRespNome, setRespEmail }
              ).map(f => (
                <div key={f.label} className={f.col}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                  <input value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#8BAB3E]" />
                </div>
              ))}
            </div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-2">E-mails em cópia</label>
              <EmailsCopia emails={emailsCopia} onChange={setEmailsCopia} />
            </div>
            <div className="mb-4 border border-gray-100 rounded-lg p-3 bg-gray-50">
              <label className="flex items-center gap-2 cursor-pointer select-none mb-2">
                <input
                  type="checkbox"
                  checked={notificarNF}
                  onChange={e => setNotificarNF(e.target.checked)}
                  className="w-4 h-4 accent-[#8BAB3E]"
                />
                <span className="text-xs font-medium text-gray-700">Notificar sobre Nota Fiscal ao aprovar DS</span>
              </label>
              {notificarNF && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">E-mails que receberão o aviso de NF:</p>
                  <EmailsNF emails={emailsNF} onChange={setEmailsNF} />
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={salvarObra} disabled={saving || !nome || !cliente || !respNome || !respEmail}
                className="bg-[#8BAB3E] hover:bg-[#7a9a35] disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
                {saving ? 'Salvando...' : 'Salvar'}
              </button>
              <button onClick={() => setShowForm(false)} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Modal edição */}
        {editando && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-sm font-bold text-gray-800 mb-4">Editar obra</h2>
              <div className="grid grid-cols-2 gap-3 mb-3">
                {camposBase(
                  { nome: editNome, cliente: editCliente, codigoCliente: editCodigoCliente, respNome: editRespNome, respEmail: editRespEmail },
                  { setNome: setEditNome, setCliente: setEditCliente, setCodigoCliente: setEditCodigoCliente, setRespNome: setEditRespNome, setRespEmail: setEditRespEmail }
                ).map(f => (
                  <div key={f.label} className={f.col}>
                    <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                    <input value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#8BAB3E]" />
                  </div>
                ))}
              </div>
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-600 mb-2">E-mails em cópia</label>
                <EmailsCopia emails={editEmailsCopia} onChange={setEditEmailsCopia} />
              </div>
              <div className="mb-5 border border-gray-100 rounded-lg p-3 bg-gray-50">
                <label className="flex items-center gap-2 cursor-pointer select-none mb-2">
                  <input
                    type="checkbox"
                    checked={editNotificarNF}
                    onChange={e => setEditNotificarNF(e.target.checked)}
                    className="w-4 h-4 accent-[#8BAB3E]"
                  />
                  <span className="text-xs font-medium text-gray-700">Notificar sobre Nota Fiscal ao aprovar DS</span>
                </label>
                {editNotificarNF && (
                  <div>
                    <p className="text-xs text-gray-500 mb-2">E-mails que receberão o aviso de NF:</p>
                    <EmailsNF emails={editEmailsNF} onChange={setEditEmailsNF} />
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={salvarEdicao} disabled={savingEdit || !editNome || !editCliente || !editRespNome || !editRespEmail}
                  className="flex-1 bg-[#8BAB3E] hover:bg-[#7a9a35] disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors">
                  {savingEdit ? 'Salvando...' : 'Salvar alterações'}
                </button>
                <button onClick={() => setEditando(null)} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lista */}
        {loading ? (
          <p className="text-sm text-gray-400 text-center py-12">Carregando...</p>
        ) : (
          <div className="flex flex-col gap-3">
            {obras.map(obra => (
              <div key={obra.id} className="bg-white rounded-xl border border-gray-100 px-6 py-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#111] text-sm">{obra.nome}</span>
                    {!obra.ativa && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Inativa</span>}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {obra.codigo_cliente && <span className="font-medium text-gray-500">[{obra.codigo_cliente}]</span>} {obra.cliente} · {obra.responsavel_nome} · {obra.responsavel_email}
                    {obra.emails_copia?.length > 0 && (
                      <span className="ml-1 text-gray-300">+{obra.emails_copia.length} em cópia</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => abrirEdicao(obra)}
                    className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 transition-colors">
                    Editar
                  </button>
                  <button onClick={() => toggleAtiva(obra)}
                    className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 transition-colors">
                    {obra.ativa ? 'Desativar' : 'Ativar'}
                  </button>
                  <button onClick={() => excluirObra(obra)} disabled={excluindoId === obra.id}
                    className="text-xs text-red-400 hover:text-red-600 hover:bg-red-50 border border-gray-200 rounded-lg px-3 py-1.5 transition-colors disabled:opacity-50">
                    {excluindoId === obra.id ? '...' : 'Excluir'}
                  </button>
                </div>
              </div>
            ))}
            {obras.length === 0 && <p className="text-sm text-gray-400 text-center py-12">Nenhuma obra cadastrada.</p>}
          </div>
        )}
      </div>
    </div>
  )
}
