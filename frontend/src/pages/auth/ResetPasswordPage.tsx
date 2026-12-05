import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Form';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/lib/validation';
import { resetPassword } from '@/services/auth.service';

export function ResetPasswordPage() {
  useDocumentTitle('Redefinir senha');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  async function onSubmit(values: ResetPasswordFormValues) {
    setError('');
    try {
      await resetPassword({ token, ...values });
      setDone(true);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  if (!token) {
    return (
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-amber-50 text-amber-600">
          <ShieldAlert className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-3xl text-ink">Link inválido</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Este link de redefinição está incompleto ou expirou. Solicite uma nova recuperação de senha.
        </p>
        <Link to="/esqueci-minha-senha" className="mt-6 inline-flex">
          <Button> Solicitar novo link </Button>
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-3xl text-ink">Senha redefinida</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Sua nova senha já está ativa. Entre na sua conta para continuar.
        </p>
        <Link to="/login" className="mt-6 inline-flex">
          <Button size="lg">Ir para o login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
        Nova senha
      </p>
      <h1 className="font-display text-4xl leading-tight text-ink">Redefinir senha</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Crie uma nova senha com pelo menos 8 caracteres, incluindo letras e números.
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
        <Field label="Nova senha" htmlFor="password" error={errors.password?.message} required>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="Crie uma nova senha"
            invalid={Boolean(errors.password)}
            {...register('password')}
          />
        </Field>
        <Field
          label="Confirmar nova senha"
          htmlFor="confirmPassword"
          error={errors.confirmPassword?.message}
          required
        >
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repita a nova senha"
            invalid={Boolean(errors.confirmPassword)}
            {...register('confirmPassword')}
          />
        </Field>
        <Button type="submit" loading={isSubmitting} size="lg" className="w-full">
          Redefinir senha
        </Button>
      </form>

      <Link
        to="/login"
        className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 transition hover:text-brand-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Voltar para o login
      </Link>
    </div>
  );
}
