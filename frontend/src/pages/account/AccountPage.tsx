import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LayoutDashboard, LogOut, Package, ShieldCheck, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Form';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { cn, formatPhoneInput, getInitials } from '@/lib/format';
import { profileSchema, type ProfileFormValues } from '@/lib/validation';

export function AccountPage() {
  useDocumentTitle('Minha conta');
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', phone: '' },
  });

  useEffect(() => {
    if (user) {
      reset({ name: user.name, phone: user.phone });
    }
  }, [user, reset]);

  async function onSubmit(values: ProfileFormValues) {
    setError('');
    try {
      await updateProfile(values);
      showToast('Seus dados foram atualizados.');
      reset(values);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  if (!user) return null;

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div className="container-page py-8 md:py-12">
      <div className="mb-8">
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
          Sua conta
        </p>
        <h1 className="font-display text-4xl text-ink">Minha conta</h1>
        <p className="mt-1.5 text-sm text-muted">Gerencie seus dados e acompanhe seus pedidos.</p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10">
        <aside className="space-y-4">
          <div className="rounded-3xl border border-brand-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
                {getInitials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
            </div>
            <span
              className={cn(
                'mt-4 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide',
                user.role === 'ADMIN'
                  ? 'bg-brand-50 text-brand-700'
                  : 'bg-emerald-50 text-emerald-700',
              )}
            >
              <ShieldCheck className="h-3 w-3" />
              {user.role === 'ADMIN' ? 'Administração' : 'Cliente'}
            </span>
          </div>

          <nav className="rounded-3xl border border-brand-100 bg-white p-2 shadow-sm" aria-label="Menu da conta">
            <Link
              to="/minha-conta"
              className="flex items-center gap-2.5 rounded-xl bg-brand-50 px-3 py-2.5 text-sm font-semibold text-brand-800"
            >
              <UserRound className="h-4 w-4" /> Meus dados
            </Link>
            {user.role === 'CUSTOMER' ? (
              <Link
                to="/meus-pedidos"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-brand-50 hover:text-ink"
              >
                <Package className="h-4 w-4" /> Meus pedidos
              </Link>
            ) : (
              <Link
                to="/admin"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-brand-50 hover:text-ink"
              >
                <LayoutDashboard className="h-4 w-4" /> Painel administrativo
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" /> Sair da conta
            </button>
          </nav>
        </aside>

        <div className="space-y-6">
          <section className="rounded-3xl border border-brand-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-2xl text-ink">Dados pessoais</h2>
            <p className="mt-1 text-sm text-muted">
              Essas informações são usadas para identificar e contatar você sobre os pedidos.
            </p>

            {error ? (
              <div
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                role="alert"
              >
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nome completo" htmlFor="name" error={errors.name?.message} required>
                  <Input id="name" invalid={Boolean(errors.name)} {...register('name')} />
                </Field>
                <Field label="Telefone / WhatsApp" htmlFor="phone" error={errors.phone?.message} required>
                  <Controller
                    control={control}
                    name="phone"
                    render={({ field }) => (
                      <Input
                        id="phone"
                        type="tel"
                        invalid={Boolean(errors.phone)}
                        {...field}
                        onChange={(event) => field.onChange(formatPhoneInput(event.target.value))}
                      />
                    )}
                  />
                </Field>
              </div>

              <Field label="E-mail" htmlFor="email" hint="O e-mail de acesso não pode ser alterado por aqui.">
                <Input id="email" value={user.email} readOnly disabled />
              </Field>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                  Salvar alterações
                </Button>
                {isDirty ? (
                  <button
                    type="button"
                    onClick={() => {
                      reset({ name: user.name, phone: user.phone });
                      setError('');
                    }}
                    className="text-xs font-semibold text-muted transition hover:text-ink"
                  >
                    Descartar alterações
                  </button>
                ) : null}
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-brand-100 bg-brand-50/40 p-6">
            <h2 className="font-display text-lg text-ink">Senha e segurança</h2>
            <p className="mt-1 text-sm text-muted">
              Para alterar sua senha, solicite um link de redefinição no e-mail cadastrado.
            </p>
            <Link
              to="/esqueci-minha-senha"
              className="mt-4 inline-flex text-xs font-semibold text-brand-700 transition hover:text-brand-900"
            >
              Redefinir minha senha
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
