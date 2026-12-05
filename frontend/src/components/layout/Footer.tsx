import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import { buildWhatsAppUrl } from '@/lib/format';
import * as catalogService from '@/services/catalog.service';
import type { Category } from '@/types';
import { Logo } from '@/components/ui/Logo';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

export function Footer() {
  const { settings } = useSettings();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    catalogService
      .listCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Olá! Vim pelo site da ${settings.storeName} e gostaria de atendimento.`,
  );
  const instagramUrl = 'https://www.instagram.com/tendenciafitness___/';

  return (
    <footer className="bg-ink text-white">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">{settings.tagline}</p>
          <div className="mt-5 flex items-center gap-2">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-whatsapp"
                aria-label="WhatsApp da loja"
              >
                <WhatsAppIcon className="h-4 w-4" />
              </a>
            ) : null}
            {instagramUrl ? (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-brand-600"
                aria-label="Instagram da loja"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
                </svg>
              </a>
            ) : null}
            {settings.email ? (
              <a
                href={`mailto:${settings.email}`}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-brand-600"
                aria-label="Enviar e-mail"
              >
                <Mail className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </div>

        <div>
          <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">
            Pagamento
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-white/70">
            <li>Espécie</li>
            <li>Pix</li>
            <li>Cartão de crédito com acréscimo</li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">
            Comprar
          </h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link to="/produtos" className="text-white/70 transition hover:text-white">
                Todos os produtos
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  to={`/produtos?categoria=${category.slug}`}
                  className="text-white/70 transition hover:text-white"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">
            Ajuda
          </h3>
          <ul className="mt-5 space-y-3 text-sm">
            {whatsappUrl ? (
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-white/70 transition hover:text-white"
                >
                  <WhatsAppIcon className="h-4 w-4" /> Fale conosco
                </a>
              </li>
            ) : null}
            <li>
              <Link to="/minha-conta" className="text-white/70 transition hover:text-white">
                Minha conta
              </Link>
            </li>
            <li>
              <Link to="/meus-pedidos" className="text-white/70 transition hover:text-white">
                Meus pedidos
              </Link>
            </li>
            <li>
              <Link to="/carrinho" className="text-white/70 transition hover:text-white">
                Meu carrinho
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">
            Contato
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-white/70">
            {settings.email ? (
              <li>
                <a href={`mailto:${settings.email}`} className="inline-flex items-start gap-2 hover:text-white">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0" /> {settings.email}
                </a>
              </li>
            ) : null}
            {settings.address ? (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {settings.address}
              </li>
            ) : null}
            {whatsappUrl ? (
              <li>
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-start gap-2 hover:text-white">
                  <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0" /> Atendimento pelo WhatsApp
                </a>
              </li>
            ) : null}
            {!settings.email && !settings.address && !whatsappUrl ? (
              <li className="text-white/50">Configure os contatos no painel administrativo.</li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-center text-[11px] text-white/40 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. Todos os direitos reservados.
          </p>
          <p>Pedidos e pagamentos combinados pelo WhatsApp.</p>
        </div>
      </div>
    </footer>
  );
}
