import { useEffect, useState, type FormEvent } from 'react';
import { BarChart3, CalendarDays, PackageCheck, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/admin/PageHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState, PageLoader } from '@/components/ui/Feedback';
import { Field, Input } from '@/components/ui/Form';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import { getSalesReport, type SalesReport } from '@/services/admin.service';

function localDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function initialPeriod() {
  const today = new Date();
  return {
    startDate: localDateInput(new Date(today.getFullYear(), today.getMonth(), 1)),
    endDate: localDateInput(today),
  };
}

function formatPeriodDate(value: string) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

export function SalesReportPage() {
  useDocumentTitle('Relatório de vendas');
  const [draftPeriod, setDraftPeriod] = useState(initialPeriod);
  const [period, setPeriod] = useState(initialPeriod);
  const [report, setReport] = useState<SalesReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getSalesReport(period.startDate, period.endDate)
      .then((result) => { if (active) setReport(result); })
      .catch((requestError: unknown) => { if (active) setError(getApiErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [period]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draftPeriod.startDate > draftPeriod.endDate) {
      setError('A data inicial deve ser anterior ou igual à data final.');
      return;
    }
    setPeriod({ ...draftPeriod });
  }

  const totals = report?.totals ?? { quantity: 0, grossAmount: 0, netAmount: 0, revenue: 0 };

  return (
    <div>
      <PageHeader
        title="Relatório de vendas"
        description="Acompanhe as unidades vendidas e os valores brutos e líquidos por produto."
        eyebrow="Desempenho da loja"
      />

      <form onSubmit={applyFilters} className="mb-6 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <Field label="De" htmlFor="sales-start-date" required className="flex-1">
            <Input id="sales-start-date" type="date" required value={draftPeriod.startDate}
              onChange={(event) => setDraftPeriod((current) => ({ ...current, startDate: event.target.value }))} />
          </Field>
          <Field label="Até" htmlFor="sales-end-date" required className="flex-1">
            <Input id="sales-end-date" type="date" required value={draftPeriod.endDate}
              onChange={(event) => setDraftPeriod((current) => ({ ...current, endDate: event.target.value }))} />
          </Field>
          <Button type="submit"><CalendarDays className="h-4 w-4" /> Aplicar período</Button>
        </div>
        <p className="mt-3 text-xs text-muted">O período considera os dias completos no horário local da loja (Fortaleza).</p>
      </form>

      {error ? (
        <EmptyState icon={BarChart3} title="Não foi possível carregar o relatório" description={error}
          action={<Button variant="outline" onClick={() => setPeriod({ ...period })}><RefreshCw className="h-4 w-4" /> Tentar novamente</Button>} />
      ) : loading ? (
        <PageLoader label="Calculando vendas do período..." />
      ) : report ? (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <SummaryCard label="Produtos vendidos" value={totals.quantity.toLocaleString('pt-BR')} hint="Unidades em vendas confirmadas" icon={PackageCheck} />
            <SummaryCard label="Preço bruto" value={formatCurrency(totals.grossAmount)} hint="Preço original × quantidade" icon={BarChart3} />
            <SummaryCard label="Preço líquido" value={formatCurrency(totals.netAmount)} hint="Valor após descontos" icon={BarChart3} />
          </div>

          <section className="overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm">
            <div className="flex flex-col gap-1 border-b border-brand-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl text-ink">Vendas por produto</h2>
                <p className="mt-1 text-xs text-muted">{formatPeriodDate(report.startDate)} a {formatPeriodDate(report.endDate)}</p>
              </div>
              <p className="text-xs text-muted">Considera pedidos confirmados, enviados ou entregues; cancelados e aguardando confirmação ficam fora.</p>
            </div>
            {report.items.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-muted">Nenhuma venda confirmada neste período.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-brand-50/70 text-xs uppercase tracking-wide text-muted">
                    <tr><th className="px-5 py-3.5">Produto</th><th className="px-5 py-3.5 text-right">Quantidade</th><th className="px-5 py-3.5 text-right">Preço bruto</th><th className="px-5 py-3.5 text-right">Preço líquido</th></tr>
                  </thead>
                  <tbody className="divide-y divide-brand-50">
                    {report.items.map((item, index) => (
                      <tr key={`${item.productId ?? item.productName}-${index}`}>
                        <td className="px-5 py-4 font-semibold text-ink">{item.productName}</td>
                        <td className="px-5 py-4 text-right text-muted">{item.quantity.toLocaleString('pt-BR')}</td>
                        <td className="px-5 py-4 text-right text-muted">{formatCurrency(item.grossAmount)}</td>
                        <td className="px-5 py-4 text-right font-semibold text-ink">{formatCurrency(item.netAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-brand-100 bg-brand-50/50">
                    <tr>
                      <th className="px-5 py-4 text-left font-bold text-ink">Total do período</th>
                      <th className="px-5 py-4 text-right font-bold text-ink">{totals.quantity.toLocaleString('pt-BR')}</th>
                      <th className="px-5 py-4 text-right font-bold text-ink">{formatCurrency(totals.grossAmount)}</th>
                      <th className="px-5 py-4 text-right font-bold text-ink">{formatCurrency(totals.netAmount)}</th>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
            <div className="flex flex-col gap-1 border-t border-brand-100 bg-brand-600 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold">Total do faturamento no período</span>
              <strong className="font-display text-2xl">{formatCurrency(totals.revenue)}</strong>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function SummaryCard({
  label, value, hint, icon: Icon,
}: { label: string; value: string; hint: string; icon: typeof BarChart3 }) {
  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p><p className="mt-2 font-display text-2xl text-ink">{value}</p></div>
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" /></span>
      </div>
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </div>
  );
}
