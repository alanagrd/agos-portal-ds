export type StatusDS =
  | 'Gerada'
  | 'Em análise interna'
  | 'Alteração solicitada'
  | 'Aguardando aprovação da obra'
  | 'Aprovada';

export type TipoDS =
  | 'VALE'
  | 'FECHAMENTO'
  | 'DISPENSA'
  | 'OUTROS';

export interface Obra {
  id: string;
  nome: string;
  cliente: string;
  codigo_cliente: string | null;
  responsavel_nome: string;
  responsavel_email: string;
  emails_copia: string[];
  notificar_nf: boolean;
  emails_nf: string[];
  ativa: boolean;
  criado_em: string;
}

export interface DescricaoServico {
  id: string;
  obra_id: string;
  mes_referencia: string;
  status: StatusDS;
  tipo: TipoDS;
  token_aprovacao: string;
  numero_ds: string | null;
  criado_em: string;
  atualizado_em: string;
  obra?: Obra;
  versoes?: VersaoPDF[];
  historico?: HistoricoAcao[];
}

export interface VersaoPDF {
  id: string;
  ds_id: string;
  numero_versao: number;
  storage_path: string;
  enviado_por: string;
  criado_em: string;
}

export interface HistoricoAcao {
  id: string;
  ds_id: string;
  acao: string;
  autor: string;
  autor_email?: string;
  tipo: 'sistema' | 'interno' | 'cliente';
  resolvido?: boolean;
  criado_em: string;
}

export type PerfilUsuario = 'agos' | 'cliente'

export interface DestinatarioAprovacao {
  id: string;
  ds_id: string;
  nome: string;
  email: string;
  tipo: 'responsavel' | 'copia';
  token: string;
  criado_em: string;
}

export interface UsuarioAgos {
  id: string;
  nome: string;
  email: string;
}
