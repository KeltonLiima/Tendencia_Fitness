import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { buttonStyles } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { useDocumentTitle } from '@/hooks/useUi';

export function NotFoundPage() {
  useDocumentTitle('Página não encontrada');

  return (
    <div className="container-page section-space">
      <div className="mx-auto max-w-2xl">
        <p className="mb-3 text-center font-display text-7xl text-brand-200">404</p>
        <EmptyState
          icon={Compass}
          title="Esta página saiu para treinar"
          description="O endereço que você acessou não existe ou foi movido. Volte para a vitrine e continue escolhendo suas peças favoritas."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/" className={buttonStyles('primary', 'md')}>
                <ArrowLeft className="h-4 w-4" /> Voltar para a loja
              </Link>
              <Link to="/produtos" className={buttonStyles('outline', 'md')}>
                Ver produtos
              </Link>
            </div>
          }
        />
      </div>
    </div>
  );
}
