import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Form';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/lib/validation';
import { forgotPassword } from '@/services/auth.service';

export function ForgotPasswordPage() {
  useDocumentTitle('Recuperar senha');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ForgotPasswordFormValues) {
    setError('');
    try {
      await forgotPassword(values.email);
      setSent(true);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-600">
          <MailCheck className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-3xl text-ink">Verifique seu e-mail</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Se o endereço estiver cadastrado, você receberá um link para redefinir a senha. O link é
          válido por 1 hora. Confira também a caixa de spam.
        </p>
        <Link to="/login" className="mt-6 inline-flex">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" /> Voltar para o login
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
        Recuperação
      </p>
      <h1 className="font-display text-4xl leading-tight text-ink">Esqueceu a senha?</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Informe o e-mail da sua conta e enviaremos as instruções para criar uma nova senha.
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
        <Field label="E-mail" htmlFor="email" error={errors.email?.message} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="voce@email.com"
            invalid={Boolean(errors.email)}
            {...register('email')}
          />
        </Field>
        <Button type="submit" loading={isSubmitting} size="lg" className="w-full">
          Enviar instruções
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
