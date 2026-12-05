import { useEffect, useState } from 'react';
import { Pencil, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState, PageLoader } from '@/components/ui/Feedback';
import { Field, Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/admin/PageHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import * as adminService from '@/services/admin.service';
import type { AdminUser } from '@/types';

export function UsersPage() {
  useDocumentTitle('Usuários');
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'CUSTOMER' as 'CUSTOMER' | 'ADMIN', active: true, password: '' });

  async function load() {
    setLoading(true); setError('');
    try { setUsers(await adminService.listAdminUsers()); }
    catch (e) { setError(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  function openEdit(account: AdminUser) {
    setEditing(account); setFormError('');
    setForm({ name: account.name, email: account.email, phone: account.phone, role: account.role, active: account.active, password: '' });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editing) return;
    setSaving(true); setFormError('');
    try {
      await adminService.updateAdminUser(editing.id, { ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), ...(form.password ? { password: form.password } : {}) });
      setEditing(null); showToast('Cadastro do usuário atualizado.'); await load();
    } catch (e) { setFormError(getApiErrorMessage(e)); }
    finally { setSaving(false); }
  }

  return <div>
    <PageHeader title="Usuários" description="Consulte e atualize os dados das contas cadastradas na loja." eyebrow="Gerenciamento" />
    {loading ? <PageLoader label="Carregando usuários..." /> : error ? <EmptyState icon={Users} title="Não foi possível carregar os usuários" description={error} action={<Button onClick={() => void load()}>Tentar novamente</Button>} /> : users.length === 0 ? <EmptyState icon={Users} title="Nenhum usuário cadastrado" /> :
      <div className="overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm">
        <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-brand-50/70 text-xs uppercase tracking-wide text-muted"><tr><th className="px-5 py-4">Usuário</th><th className="px-5 py-4">Telefone</th><th className="px-5 py-4">Perfil</th><th className="px-5 py-4">Situação</th><th className="px-5 py-4">Cadastro</th><th className="px-5 py-4">Ação</th></tr></thead>
          <tbody className="divide-y divide-brand-50">{users.map((account) => <tr key={account.id}>
            <td className="px-5 py-4"><p className="font-semibold text-ink">{account.name}{account.id === currentUser?.id ? ' (você)' : ''}</p><p className="text-xs text-muted">{account.email}</p></td>
            <td className="px-5 py-4 text-muted">{account.phone}</td><td className="px-5 py-4 text-muted">{account.role === 'ADMIN' ? 'Administrador' : 'Cliente'}</td>
            <td className="px-5 py-4"><span className={account.active ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700' : 'rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700'}>{account.active ? 'Ativo' : 'Inativo'}</span></td>
            <td className="px-5 py-4 text-xs text-muted">{new Date(account.createdAt).toLocaleDateString('pt-BR')}</td>
            <td className="px-5 py-4"><Button size="sm" variant="outline" onClick={() => openEdit(account)}><Pencil className="h-3.5 w-3.5" /> Editar</Button></td>
          </tr>)}</tbody>
        </table></div>
      </div>}

    <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Editar usuário" description="Atualize os dados da conta. Deixe a senha em branco para mantê-la.">
      <form onSubmit={save} className="space-y-4">
        <Field label="Nome completo" required><Input required minLength={2} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="E-mail" required><Input required type="email" maxLength={160} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Telefone" required><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Perfil"><Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'CUSTOMER' | 'ADMIN' })}><option value="CUSTOMER">Cliente</option><option value="ADMIN">Administrador</option></Select></Field>
          <Field label="Situação"><Select value={form.active ? 'active' : 'inactive'} onChange={(e) => setForm({ ...form, active: e.target.value === 'active' })}><option value="active">Ativo</option><option value="inactive">Inativo</option></Select></Field>
        </div>
        <Field label="Nova senha" hint="Mínimo 8 caracteres, com letras e números. Deixe em branco para não alterar."><Input type="password" minLength={8} maxLength={72} autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        {formError && <p role="alert" className="text-sm text-rose-600">{formError}</p>}
        <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setEditing(null)}>Cancelar</Button><Button type="submit" loading={saving}>Salvar cadastro</Button></div>
      </form>
    </Modal>
  </div>;
}
