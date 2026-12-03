-- Campos para notificação de NF após aprovação da DS pela obra
alter table obras add column if not exists notificar_nf boolean not null default false;
alter table obras add column if not exists emails_nf text[] not null default '{}';
