import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Form';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { formatPhoneInput, getFirstName } from '@/lib/format';
import { registerSchema, type RegisterFormValues } from '@/lib/validation';

export function RegisterPage() {
  useDocumentTitle('Criar conta');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setError('');
    try {
      const user = await registerUser(values);
      showToast(`Conta criada com sucesso. Bem-vinda, ${getFirstName(user.name)}!`);

      const redirectParam = searchParams.get('redirect');
      const safeRedirect =
        redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
          ? redirectParam
          : '/';
      navigate(safeRedirect, { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  return (
    <div>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
        Sua conta
      </p>
      <h1 className="font-display text-4xl leading-tight text-ink">Criar conta</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Cadastre-se para finalizar pedidos com mais agilidade e acompanhar cada etapa da compra.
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
        <Field label="Nome completo" htmlFor="name" error={errors.name?.message} required>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Seu nome completo"
            invalid={Boolean(errors.name)}
            {...register('name')}
          />
        </Field>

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

        <Field
          label="Telefone / WhatsApp"
          htmlFor="phone"
          error={errors.phone?.message}
          hint="Informe DDD e número. Esse contato será usado no pedido."
          required
        >
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="(11) 99999-9999"
                invalid={Boolean(errors.phone)}
                {...field}
                onChange={(event) => field.onChange(formatPhoneInput(event.target.value))}
              />
            )}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Senha"
            htmlFor="password"
            error={errors.password?.message}
            hint="Mínimo de 8 caracteres, com letras e números."
            required
          >
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Crie uma senha"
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

          <Field
            label="Confirmar senha"
            htmlFor="confirmPassword"
            error={errors.confirmPassword?.message}
            required
          >
            <Input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Repita a senha"
              invalid={Boolean(errors.confirmPassword)}
              {...register('confirmPassword')}
            />
          </Field>
        </div>

        <Button type="submit" loading={isSubmitting} size="lg" className="w-full">
          Criar minha conta <ArrowRight className="h-4 w-4" />
        </Button>

        <p className="text-center text-[11px] leading-relaxed text-muted">
          Ao criar a conta, seus dados serão usados para processar pedidos e facilitar o atendimento
          da loja.
        </p>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Já tem conta?{' '}
        <Link to="/login" className="font-semibold text-brand-700 transition hover:text-brand-900">
          Entrar
        </Link>
      </p>
    </div>
  );
}
