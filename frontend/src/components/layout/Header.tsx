import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useSettings } from '@/contexts/SettingsContext';
import { buildWhatsAppUrl, cn, getFirstName, getInitials } from '@/lib/format';
import * as catalogService from '@/services/catalog.service';
import type { Category } from '@/types';
import { Logo } from '@/components/ui/Logo';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

const navItems = [
  { to: '/', label: 'Início', end: true },
  { to: '/produtos', label: 'Produtos' },
  { to: '/produtos?ordenar=mais-vendidos', label: 'Mais vendidos' },
];

export function Header() {
  const { user, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState('');
  const accountRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    catalogService
      .listCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
    setCategoriesOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const search = new URLSearchParams(location.search).get('busca') ?? '';
    setQuery(search);
  }, [location.search]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as Node;
      if (accountRef.current && !accountRef.current.contains(target)) setAccountOpen(false);
      if (categoriesRef.current && !categoriesRef.current.contains(target)) setCategoriesOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/produtos?busca=${encodeURIComponent(trimmed)}` : '/produtos');
    setSearchOpen(false);
  }

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate('/');
  }

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Olá! Vim pelo site da ${settings.storeName} e gostaria de atendimento.`,
  );

  return (
    <>
      <div className="bg-brand-900 text-white/80">
        <div className="container-page flex h-8 items-center justify-center text-[10px] font-medium uppercase tracking-[0.18em] sm:justify-between">
          <span className="hidden sm:inline">Moda fitness feminina</span>
          <span>Pedidos e atendimento pelo WhatsApp</span>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 text-white/80 transition hover:text-white sm:inline-flex"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              Fale conosco
            </a>
          ) : (
            <span className="hidden sm:inline">Feito para o seu ritmo</span>
          )}
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-brand-50 bg-white/95 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-4 md:h-[76px]">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-brand-50"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-1 justify-center lg:flex-none lg:justify-start">
            <Logo />
          </div>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Menu principal">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'relative py-2 text-xs font-bold uppercase tracking-[0.14em] transition',
                    isActive && item.to !== '/produtos?ordenar=mais-vendidos'
                      ? 'text-brand-700'
                      : 'text-muted hover:text-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="relative" ref={categoriesRef}>
              <button
                type="button"
                onClick={() => setCategoriesOpen((current) => !current)}
                aria-expanded={categoriesOpen}
                className="inline-flex items-center gap-1 py-2 text-xs font-bold uppercase tracking-[0.14em] text-muted transition hover:text-ink"
              >
                Categorias
                <ChevronDown className={cn('h-3.5 w-3.5 transition', categoriesOpen && 'rotate-180')} />
              </button>
              {categoriesOpen ? (
                <div className="absolute left-1/2 top-full z-50 mt-2 w-52 -translate-x-1/2 rounded-2xl border border-brand-100 bg-white p-2 shadow-soft animate-fade-in">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/produtos?categoria=${category.slug}`}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-ink transition hover:bg-brand-50"
                    >
                      {category.name}
                      <span className="text-[10px] text-muted">{category.productCount}</span>
                    </Link>
                  ))}
                  <Link
                    to="/produtos"
                    className="mt-1 block rounded-xl border-t border-brand-50 px-3 py-2 text-xs font-bold uppercase tracking-wider text-brand-700 hover:bg-brand-50"
                  >
                    Ver todos os produtos
                  </Link>
                </div>
              ) : null}
            </div>
          </nav>

          <div className="flex flex-1 items-center justify-end gap-1 lg:flex-none">
            <form onSubmit={submitSearch} className="relative hidden xl:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar produtos"
                aria-label="Buscar produtos"
                className="h-10 w-52 rounded-full border border-brand-100 bg-brand-50/50 pl-10 pr-4 text-xs text-ink placeholder:text-muted/60 transition focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
              />
            </form>
            <button
              type="button"
              onClick={() => setSearchOpen((current) => !current)}
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-brand-50 xl:hidden"
              aria-label="Buscar"
            >
              <Search className="h-5 w-5" />
            </button>

            <div className="relative" ref={accountRef}>
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => setAccountOpen((current) => !current)}
                    aria-expanded={accountOpen}
                    className="flex h-10 items-center gap-2 rounded-full px-1.5 transition hover:bg-brand-50"
                    aria-label="Menu da conta"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-800">
                      {getInitials(user.name)}
                    </span>
                    <span className="hidden max-w-24 truncate text-xs font-semibold text-ink lg:block">
                      {getFirstName(user.name)}
                    </span>
                    <ChevronDown className="hidden h-3.5 w-3.5 text-muted lg:block" />
                  </button>
                  {accountOpen ? (
                    <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-brand-100 bg-white p-2 shadow-soft animate-fade-in">
                      <div className="border-b border-brand-50 px-3 pb-3 pt-2">
                        <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                      </div>
                      <Link
                        to="/minha-conta"
                        className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink transition hover:bg-brand-50"
                      >
                        <UserIcon className="h-4 w-4" /> Minha conta
                      </Link>
                      <Link
                        to="/meus-pedidos"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink transition hover:bg-brand-50"
                      >
                        <Package className="h-4 w-4" /> Meus pedidos
                      </Link>
                      {isAdmin ? (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink transition hover:bg-brand-50"
                        >
                          <LayoutDashboard className="h-4 w-4" /> Painel administrativo
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" /> Sair
                      </button>
                    </div>
                  ) : null}
                </>
              ) : (
                <Link
                  to="/login"
                  className="flex h-10 items-center gap-2 rounded-full px-2 text-ink transition hover:bg-brand-50"
                  aria-label="Entrar ou criar conta"
                >
                  <UserIcon className="h-5 w-5" />
                  <span className="hidden text-xs font-semibold lg:block">Entrar</span>
                </Link>
              )}
            </div>

            <Link
              to="/carrinho"
              className="relative grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-brand-50"
              aria-label={`Carrinho com ${itemCount} item(ns)`}
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-brand-600 px-1 text-[9px] font-bold text-white">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        {searchOpen ? (
          <div className="border-t border-brand-50 bg-white px-4 py-3 xl:hidden">
            <form onSubmit={submitSearch} className="relative mx-auto max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar produtos"
                aria-label="Buscar produtos"
                className="h-11 w-full rounded-full border border-brand-100 bg-brand-50/50 pl-11 pr-4 text-sm text-ink placeholder:text-muted/60 focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
              />
            </form>
          </div>
        ) : null}
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-white shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-brand-50 px-5 py-4">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-brand-50"
                aria-label="Fechar menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">
              <nav className="space-y-1" aria-label="Menu mobile">
                {navItems.map((item) => (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    end={item.end}
                    className="block rounded-xl px-3 py-3 text-base font-semibold text-ink transition hover:bg-brand-50"
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <p className="mb-2 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                Categorias
              </p>
              <div className="space-y-1">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/produtos?categoria=${category.slug}`}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-ink transition hover:bg-brand-50"
                  >
                    {category.name}
                    <span className="text-[10px] text-muted">{category.productCount}</span>
                  </Link>
                ))}
              </div>

              <div className="mt-8 space-y-2 border-t border-brand-50 pt-5">
                {user ? (
                  <>
                    <p className="px-3 text-xs text-muted">Olá, {getFirstName(user.name)}</p>
                    <Link to="/minha-conta" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-brand-50">
                      Minha conta
                    </Link>
                    <Link to="/meus-pedidos" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-brand-50">
                      Meus pedidos
                    </Link>
                    {isAdmin ? (
                      <Link to="/admin" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-brand-700 hover:bg-brand-50">
                        Painel administrativo
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Sair
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="block rounded-xl bg-brand-600 px-4 py-3 text-center text-sm font-semibold text-white"
                    >
                      Entrar
                    </Link>
                    <Link
                      to="/cadastro"
                      className="block rounded-xl border border-brand-200 px-4 py-3 text-center text-sm font-semibold text-ink"
                    >
                      Criar conta
                    </Link>
                  </>
                )}
              </div>
            </div>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="m-5 flex items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-3 text-sm font-semibold text-white"
              >
                <WhatsAppIcon className="h-4 w-4" /> Atendimento pelo WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
