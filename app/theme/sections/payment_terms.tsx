import type { AccountView, SiteInfo, Translate } from 'ui-kit';
import { Container, DateText, Icon, safeUrl } from 'ui-kit';

// The buyer's company and payment terms (the Wholesale Desk app, `wholesale_desk`: its data "terms", which the app
// computes on its own server from the buyer's company and its open orders on terms). It shows the company, the terms
// ("Net 30", or that there are none yet), the credit limit with what's used and available as a meter, the group's
// minimum order, a notice while new terms orders are on hold, the open invoices with their due dates (overdue ones
// marked in words) and a link to each printable invoice, and the store's "How to pay" words. On the account page it
// shows on the overview only. Nothing for a shopper who isn't an approved buyer, or without the app.
export const schema = {
  label: 'Payment terms',
  icon: 'calendar',
  fields: [
    { id: 'account', type: 'account', label: 'Account', default: 'current' },
    { id: 'terms', type: 'app_data', app: 'wholesale_desk', source: 'terms', label: 'Payment terms (Wholesale Desk app)' },
    { id: 'heading', type: 'text', label: 'Heading (leave empty to use the words in Store text)' },
  ],
} as const;

export const styles = `
& .pt { padding: var(--uk-space-5) 0 var(--uk-space-6); }
& .pt-card { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: 24px 40px; padding: clamp(20px, 3vw, 28px); border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .pt-h { margin: 0 0 4px; font-size: var(--uk-text-lg); font-weight: 600; color: var(--uk-color-heading); }
& .pt-co { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .pt-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 16px; margin: 18px 0 0; }
& .pt-facts dt { font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .pt-facts dd { margin: 4px 0 0; font-size: 18px; font-weight: 600; color: var(--uk-color-heading); font-variant-numeric: tabular-nums; }
& .pt-meter { height: 8px; margin-top: 18px; border-radius: 4px; background: var(--uk-color-muted-bg); overflow: hidden; }
& .pt-meter > span { display: block; height: 100%; border-radius: 4px; background: var(--uk-color-accent); }
& .pt-meter--high > span { background: var(--uk-color-sale); }
& .pt-small { margin: 6px 0 0; font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-text-muted); }
& .pt-hold { display: grid; grid-template-columns: 18px minmax(0, 1fr); gap: 8px; margin: 16px 0 0; padding: 10px 12px; border: 1px solid var(--uk-color-sale); border-radius: var(--uk-radius-md, 8px); font-size: var(--uk-text-sm); color: var(--uk-color-ink); }
& .pt-hold .uk-icon { margin-top: 2px; color: var(--uk-color-sale); }
& .pt-scroll { overflow-x: auto; }
& .pt-table { width: 100%; border-collapse: collapse; font-size: var(--uk-text-sm); font-variant-numeric: tabular-nums; }
& .pt-table caption { padding: 0 0 8px; text-align: left; font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-heading); }
& .pt-table th, & .pt-table td { padding: 10px; border-bottom: 1px solid var(--uk-color-line); text-align: left; }
& .pt-table thead th { font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .pt-num { text-align: right !important; white-space: nowrap; }
& .pt-table th[scope="row"] { white-space: nowrap; }
& .pt-late { display: inline-block; margin-left: 6px; padding: 1px 8px; border-radius: 999px; background: var(--uk-color-sale); color: var(--uk-color-bg); font-size: 12px; font-weight: 600; }
& .pt-none { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .pt-pay { margin: 18px 0 0; padding: 14px 16px; border-radius: var(--uk-radius-md, 8px); background: var(--uk-color-muted-bg); }
& .pt-pay h3 { margin: 0 0 4px; font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-heading); }
& .pt-pay p { margin: 0; font-size: var(--uk-text-sm); line-height: 1.6; white-space: pre-line; color: var(--uk-color-ink); }
@media (max-width: 900px) {
  & .pt-card { grid-template-columns: minmax(0, 1fr); }
}
`;

type Money = { amount: number; currency: string; formatted: string };
type Invoice = { order_id?: string; number: string; invoice_number?: string | null; total: Money; date_due: string | null; overdue: boolean; invoice_url?: string | null };
type Terms = {
  approved?: boolean; company?: string | null; eligible?: boolean; net_days?: number | null; on_hold?: boolean; how_to_pay?: string;
  credit_limit?: Money | null; credit_used?: Money; credit_available?: Money | null; minimum_order?: Money | null; open_orders?: Invoice[];
};
type Props = { t: Translate; site?: SiteInfo; account?: AccountView | null; terms?: { status?: string; value?: unknown } | null; heading?: string };

const isMoney = (m: unknown): m is Money => !!m && typeof m === 'object' && typeof (m as Money).formatted === 'string' && typeof (m as Money).amount === 'number';

export default function PaymentTerms({ t, site, account, terms, heading }: Props) {
  if (account && account.view !== 'overview') return null;
  if (!terms || terms.status !== 'ok' || !terms.value || typeof terms.value !== 'object') return null;
  const v = terms.value as Terms;
  if (v.approved !== true) return null;
  const limit = isMoney(v.credit_limit) ? v.credit_limit : null;
  const used = isMoney(v.credit_used) ? v.credit_used : null;
  const available = isMoney(v.credit_available) ? v.credit_available : null;
  const share = limit && used && limit.amount > 0 ? Math.min(100, Math.max(0, Math.round((used.amount / limit.amount) * 100))) : null;
  const invoices = (Array.isArray(v.open_orders) ? v.open_orders : []).filter((o) => o && typeof o.number === 'string' && isMoney(o.total)).slice(0, 20);
  const netDays = typeof v.net_days === 'number' && v.net_days > 0 ? v.net_days : null;
  const hasTerms = !!netDays && (v.eligible === true || v.on_hold === true);
  const howToPay = typeof v.how_to_pay === 'string' ? v.how_to_pay.trim() : '';
  return (
    <section className="pt" id="payment-terms">
      <Container>
        <div className="pt-card">
          <div>
            <h2 className="pt-h">{heading || t('trade.terms_title')}</h2>
            {v.company ? <p className="pt-co">{v.company}</p> : null}
            <dl className="pt-facts">
              <div><dt>{t('trade.terms_terms')}</dt><dd>{hasTerms ? t('trade.terms_net', { days: netDays! }) : t('trade.terms_none')}</dd></div>
              {hasTerms && limit ? <div><dt>{t('trade.terms_limit')}</dt><dd>{limit.formatted}</dd></div> : null}
              {hasTerms && available ? <div><dt>{t('trade.terms_available')}</dt><dd>{available.formatted}</dd></div> : null}
              {isMoney(v.minimum_order) ? <div><dt>{t('trade.terms_minimum')}</dt><dd>{v.minimum_order.formatted}</dd></div> : null}
            </dl>
            {!hasTerms && t('trade.terms_none_text') ? <p className="pt-small">{t('trade.terms_none_text')}</p> : null}
            {hasTerms && share !== null && used && limit ? (
              <>
                <div className={share >= 80 ? 'pt-meter pt-meter--high' : 'pt-meter'} role="img" aria-label={t('trade.terms_used_of', { used: used.formatted, limit: limit.formatted })}><span style={{ width: `${share}%` }} /></div>
                <p className="pt-small" aria-hidden="true">{t('trade.terms_used_of', { used: used.formatted, limit: limit.formatted })}</p>
              </>
            ) : null}
            {v.on_hold === true ? <p className="pt-hold" role="status"><Icon name="clock" size={16} /><span>{t('trade.terms_hold')}</span></p> : null}
          </div>
          <div>
            {invoices.length ? (
              <div className="pt-scroll">
                <table className="pt-table">
                  <caption>{t('trade.terms_open')}</caption>
                  <thead><tr><th scope="col">{t('trade.terms_invoice')}</th><th scope="col">{t('trade.terms_due')}</th><th scope="col" className="pt-num">{t('trade.terms_amount')}</th></tr></thead>
                  <tbody>
                    {invoices.map((o) => {
                      const name = o.invoice_number || o.number;
                      const link = { href: safeUrl(o.invoice_url ?? undefined) ?? `/account/orders/${encodeURIComponent(o.number)}` };
                      return (
                        <tr key={o.number}>
                          <th scope="row" style={{ fontWeight: 600 }}><a className="uk-link" href={link.href} aria-label={t('trade.terms_view_invoice', { number: name })}>{name}</a></th>
                          <td>{o.date_due ? <DateText iso={o.date_due} locale={site?.locale} /> : null}{o.overdue ? <span className="pt-late">{t('trade.terms_overdue')}</span> : null}</td>
                          <td className="pt-num">{o.total.formatted}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : hasTerms ? <p className="pt-none">{t('trade.terms_none_open')}</p> : null}
            {howToPay && (hasTerms || invoices.length) ? (
              <div className="pt-pay">
                <h3>{t('trade.terms_how_to_pay')}</h3>
                <p>{howToPay}</p>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
