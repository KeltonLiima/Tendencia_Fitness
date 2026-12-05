import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import { Logo } from '@/components/ui/Logo';

export function AuthLayout() {
  const { settings } = useSettings();
  const image = settings.heroSlides[0]?.imageUrl || '/images/hero/hero-1.jpg';

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink lg:block">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/40 to-ink/10" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Logo tone="light" />
          <div className="max-w-md">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-brand-200">
              Tendência Fitness
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight">
              Conforto, estilo e confiança em cada movimento.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/65">{settings.tagline}</p>
          </div>
          <p className="text-[11px] text-white/40">
            © {new Date().getFullYear()} {settings.storeName}
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <div className="lg:invisible">
            <Logo />
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar para a loja
          </Link>
        </div>
        <main className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
