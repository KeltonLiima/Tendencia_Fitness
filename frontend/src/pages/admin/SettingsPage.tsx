import { useEffect, useState, type ReactNode } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Image as ImageIcon,
  Megaphone,
  Plus,
  Save,
  Settings as SettingsIcon,
  Store,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { Field, Input, Textarea } from '@/components/ui/Form';
import { PageHeader } from '@/components/admin/PageHeader';
import { BannerEditorCard } from '@/components/admin/BannerEditorCard';
import { ImageUploadButton } from '@/components/admin/ImageUploadButton';
import { useSettings } from '@/contexts/SettingsContext';
import { useToast } from '@/contexts/ToastContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import {
  settingsSchema,
  type BannerFormValues,
  type SettingsFormValues,
} from '@/lib/validation';
import { getAdminSettings, updateSettings } from '@/services/admin.service';
import type { BannerSettings, StoreSettings } from '@/types';

const EMPTY_HERO_SLIDE: BannerFormValues = {
  imageUrl: '',
  title: '',
  subtitle: '',
  ctaLabel: 'Ver coleção',
  ctaHref: '/produtos',
  active: true,
};

const EMPTY_PROMO_BANNER: BannerFormValues = {
  imageUrl: '',
  title: '',
  subtitle: '',
  ctaLabel: 'Ver produtos',
  ctaHref: '/produtos',
  active: true,
};

function toFormValues(settings: StoreSettings): SettingsFormValues {
  return {
    storeName: settings.storeName,
    tagline: settings.tagline,
    whatsapp: settings.whatsapp,
    email: settings.email,
    instagram: settings.instagram,
    address: settings.address,
    logoUrl: settings.logoUrl,
    heroSlides: settings.heroSlides.map((slide) => ({
      imageUrl: slide.imageUrl,
      title: slide.title,
      subtitle: slide.subtitle,
      ctaLabel: slide.ctaLabel,
      ctaHref: slide.ctaHref,
      active: slide.active ?? true,
    })),
    promoBanners: settings.promoBanners.map((banner) => ({
      imageUrl: banner.imageUrl,
      title: banner.title,
      subtitle: banner.subtitle,
      ctaLabel: banner.ctaLabel,
      ctaHref: banner.ctaHref,
      active: banner.active !== false,
    })),
  };
}

function cleanBanner(banner: BannerFormValues): BannerSettings {
  return {
    imageUrl: banner.imageUrl.trim(),
    title: banner.title.trim(),
    subtitle: banner.subtitle?.trim() ?? '',
    ctaLabel: banner.ctaLabel?.trim() ?? '',
    ctaHref: banner.ctaHref?.trim() ?? '',
  };
}

function toPayload(values: SettingsFormValues): StoreSettings {
  return {
    storeName: values.storeName.trim(),
    tagline: values.tagline?.trim() ?? '',
    whatsapp: values.whatsapp?.trim() ?? '',
    email: values.email?.trim() ?? '',
    instagram: values.instagram?.trim().replace(/^@/, '') ?? '',
    address: values.address?.trim() ?? '',
    logoUrl: values.logoUrl?.trim() ?? '',
    heroSlides: values.heroSlides.map(cleanBanner),
    promoBanners: values.promoBanners.map((banner) => ({
      ...cleanBanner(banner),
      active: banner.active ?? true,
    })),
  };
}

interface SettingsSectionProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}

function SettingsSection({ icon: Icon, title, description, action, children }: SettingsSectionProps) {
  return (
    <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl text-ink">{title}</h2>
            <p className="mt-0.5 text-xs text-muted">{description}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function SettingsPage() {
  useDocumentTitle('Configurações');
  const { showToast } = useToast();
  const { refresh } = useSettings();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: toFormValues(DEFAULT_SETTINGS),
  });
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = form;

  const {
    fields: heroFields,
    append: appendHero,
    remove: removeHero,
  } = useFieldArray({ control, name: 'heroSlides' });
  const {
    fields: promoFields,
    append: appendPromo,
    remove: removePromo,
  } = useFieldArray({ control, name: 'promoBanners' });

  const heroSlides = watch('heroSlides');
  const promoBanners = watch('promoBanners');
  const logoUrl = watch('logoUrl') ?? '';

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');

    getAdminSettings()
      .then((data) => {
        if (active) reset(toFormValues(data));
      })
      .catch((requestError: unknown) => {
        if (active) setLoadError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, reset]);

  async function onSubmit(values: SettingsFormValues) {
    setSaving(true);
    setSaveError('');
    try {
      const saved = await updateSettings(toPayload(values));
      reset(toFormValues(saved));
      await refresh();
      showToast('Configurações salvas com sucesso.');
    } catch (requestError) {
      setSaveError(getApiErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  const saveButton = (
    <Button
      type="submit"
      form="settings-form"
      loading={saving || isSubmitting}
      disabled={loading || Boolean(loadError)}
    >
      <Save className="h-4 w-4" /> Salvar alterações
    </Button>
  );

  return (
    <FormProvider {...form}>
      <div>
        <PageHeader
          title="Configurações"
          description="Personalize a identidade da loja, os contatos e os destaques da vitrine."
          eyebrow="Loja"
          actions={saveButton}
        />

        {loading ? (
          <div className="space-y-4">
            <div className="skeleton h-56 rounded-2xl" />
            <div className="skeleton h-48 rounded-2xl" />
            <div className="skeleton h-72 rounded-2xl" />
          </div>
        ) : loadError ? (
          <EmptyState
            icon={SettingsIcon}
            title="Não foi possível carregar as configurações"
            description={loadError}
            action={<Button onClick={() => setReloadKey((current) => current + 1)}>Tentar novamente</Button>}
          />
        ) : (
          <form id="settings-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            {saveError ? (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <p>{saveError}</p>
              </div>
            ) : null}

            <SettingsSection
              icon={Store}
              title="Identidade da loja"
              description="Nome, frase de apoio e logotipo exibidos na vitrine."
            >
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_220px]">
                <div className="space-y-4">
                  <Field
                    label="Nome da loja"
                    htmlFor="settings-store-name"
                    error={errors.storeName?.message}
                    required
                  >
                    <Input
                      id="settings-store-name"
                      placeholder="Tendência Fitness"
                      invalid={Boolean(errors.storeName)}
                      {...register('storeName')}
                    />
                  </Field>

                  <Field
                    label="Frase da loja"
                    htmlFor="settings-tagline"
                    error={errors.tagline?.message}
                    hint="Usada no rodapé, no banner padrão e em metadados."
                  >
                    <Textarea
                      id="settings-tagline"
                      rows={2}
                      placeholder="Moda fitness feminina para treinar com conforto, estilo e confiança."
                      invalid={Boolean(errors.tagline)}
                      {...register('tagline')}
                    />
                  </Field>

                  <Field
                    label="Logotipo"
                    htmlFor="settings-logo"
                    error={errors.logoUrl?.message}
                    hint="Opcional. Sem logotipo, o nome da loja aparece no cabeçalho."
                  >
                    <div className="space-y-2">
                      <Input
                        id="settings-logo"
                        placeholder="https://... ou /images/logo.png"
                        invalid={Boolean(errors.logoUrl)}
                        {...register('logoUrl')}
                      />
                      <ImageUploadButton
                        label="Enviar logotipo"
                        onUploaded={(image) =>
                          setValue('logoUrl', image.url, {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                      />
                    </div>
                  </Field>
                </div>

                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted">Prévia</p>
                  <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                    {logoUrl ? (
                      <img src={logoUrl} alt="" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <div className="text-center">
                        <Store className="mx-auto h-8 w-8 text-brand-300" />
                        <p className="mt-2 text-[11px] font-medium text-muted">Sem logotipo</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </SettingsSection>

            <SettingsSection
              icon={SettingsIcon}
              title="Contato e atendimento"
              description="Canais usados pela cliente para tirar dúvidas e combinar o pedido."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="WhatsApp"
                  htmlFor="settings-whatsapp"
                  error={errors.whatsapp?.message}
                  hint="Com DDI e DDD. Ex.: 5511999999999."
                >
                  <Input
                    id="settings-whatsapp"
                    inputMode="tel"
                    placeholder="5511999999999"
                    invalid={Boolean(errors.whatsapp)}
                    {...register('whatsapp')}
                  />
                </Field>

                <Field
                  label="E-mail"
                  htmlFor="settings-email"
                  error={errors.email?.message}
                  hint="Recebe o link de redefinição de senha quando o SMTP estiver configurado."
                >
                  <Input
                    id="settings-email"
                    type="email"
                    placeholder="contato@tendenciafitness.com"
                    invalid={Boolean(errors.email)}
                    {...register('email')}
                  />
                </Field>

                <Field
                  label="Instagram"
                  htmlFor="settings-instagram"
                  error={errors.instagram?.message}
                  hint="Somente o usuário, sem @."
                >
                  <Input
                    id="settings-instagram"
                    placeholder="tendenciafitness"
                    invalid={Boolean(errors.instagram)}
                    {...register('instagram')}
                  />
                </Field>

                <Field
                  label="Endereço"
                  htmlFor="settings-address"
                  error={errors.address?.message}
                  hint="Exibido no rodapé. Pode ser apenas cidade e estado."
                >
                  <Input
                    id="settings-address"
                    placeholder="São Paulo, SP"
                    invalid={Boolean(errors.address)}
                    {...register('address')}
                  />
                </Field>
              </div>
            </SettingsSection>

            <SettingsSection
              icon={ImageIcon}
              title="Destaques da home"
              description="Até 5 slides no carrossel principal. A ordem dos cards é a ordem de exibição."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={heroFields.length >= 5}
                  onClick={() => appendHero({ ...EMPTY_HERO_SLIDE })}
                >
                  <Plus className="h-4 w-4" /> Adicionar slide
                </Button>
              }
            >
              {heroFields.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 px-5 py-8 text-center">
                  <p className="text-sm font-semibold text-ink">Nenhum slide cadastrado</p>
                  <p className="mt-1 text-xs text-muted">
                    A home exibirá o banner padrão com a frase da loja.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => appendHero({ ...EMPTY_HERO_SLIDE })}
                  >
                    <Plus className="h-4 w-4" /> Criar primeiro slide
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {heroFields.map((field, index) => (
                    <BannerEditorCard
                      key={field.id}
                      path="heroSlides"
                      index={index}
                      imageUrl={heroSlides?.[index]?.imageUrl ?? ''}
                      canRemove={heroFields.length > 1}
                      onRemove={() => removeHero(index)}
                    />
                  ))}
                </div>
              )}
            </SettingsSection>

            <SettingsSection
              icon={Megaphone}
              title="Banners promocionais"
              description="Até 3 cards de campanha na home. Desative um banner para ocultá-lo sem excluir."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={promoFields.length >= 3}
                  onClick={() => appendPromo({ ...EMPTY_PROMO_BANNER })}
                >
                  <Plus className="h-4 w-4" /> Adicionar banner
                </Button>
              }
            >
              {promoFields.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 px-5 py-8 text-center">
                  <p className="text-sm font-semibold text-ink">Nenhum banner cadastrado</p>
                  <p className="mt-1 text-xs text-muted">
                    A seção de promoções não será exibida na home.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => appendPromo({ ...EMPTY_PROMO_BANNER })}
                  >
                    <Plus className="h-4 w-4" /> Criar primeiro banner
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {promoFields.map((field, index) => (
                    <BannerEditorCard
                      key={field.id}
                      path="promoBanners"
                      index={index}
                      imageUrl={promoBanners?.[index]?.imageUrl ?? ''}
                      showActive
                      onRemove={() => removePromo(index)}
                    />
                  ))}
                </div>
              )}
            </SettingsSection>

            <div className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-muted">
                As alterações são aplicadas na vitrine assim que forem salvas.
              </p>
              {saveButton}
            </div>
          </form>
        )}
      </div>
    </FormProvider>
  );
}
