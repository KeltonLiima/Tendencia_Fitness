import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Form';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { getFirstName } from '@/lib/format';
import { loginSchema, type LoginFormValues } from '@/lib/validation';

export function LoginPage() {
  useDocumentTitle('Entrar');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginFormValues) {
    setError('');
    try {
      const logged = await login(values.email, values.password);
      showToast(`Bem-vinda, ${getFirstName(logged.name)}!`);

      const redirectParam = searchParams.get('redirect');
      const safeRedirect =
        redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
          ? redirectParam
          : null;

      if (logged.role === 'ADMIN') {
        navigate(safeRedirect?.startsWith('/admin') ? safeRedirect : '/admin', { replace: true });
      } else {
        navigate(safeRedirect ?? '/', { replace: true });
      }
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  return (
    <div>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
        Bem-vinda de volta
      </p>
      <h1 className="font-display text-4xl leading-tight text-ink">Entre na sua conta</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Acompanhe pedidos, salve seus dados e finalize suas compras com mais agilidade.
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

        <Field label="Senha" htmlFor="password" error={errors.password?.message} required>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Sua senha"
              className="pr-11"
              invalid={Boolean(errors.password)}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-brand-50 hover:text-ink"
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <div className="flex justify-end">
          <Link
            to="/esqueci-minha-senha"
            className="text-xs font-semibold text-brand-700 transition hover:text-brand-900"
          >
            Esqueci minha senha
          </Link>
        </div>

        <Button type="submit" loading={isSubmitting} size="lg" className="w-full">
          Entrar <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Ainda não tem conta?{' '}
        <Link to="/cadastro" className="font-semibold text-brand-700 transition hover:text-brand-900">
          Criar conta
        </Link>
      </p>
    </div>
  );
}
