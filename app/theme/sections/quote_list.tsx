import type { AccountView, SiteInfo, Translate } from 'ui-kit';
import { AppAction, Container, DateText, Icon, safeUrl } from 'ui-kit';

// The buyer's quotes (the Wholesale Desk app, `wholesale_desk`: its data "quotes", the signed-in customer's own, and
// its forms "accept_quote" and "decline_quote"). Each quote shows its number, date, lines, total (the quoted one once
// priced), status in words and expiry, the store's note, and what the buyer can do now: accept or decline a priced
// quote, check out an accepted one at the quoted prices (the separate checkout the app prepared; the buyer's own cart
// stays as it is), or open the order it became. Requests are made from the cart. On the account page it shows on the
// overview only. Without the app, or signed out, shoppers see nothing.
export const schema = {
  label: 'Your quotes',
  icon: 'tag',
  fields: [
    { id: 'account', type: 'account', label: 'Account', default: 'current' },
    { id: 'quotes', type: 'app_data', app: 'wholesale_desk', source: 'quotes', label: 'Quotes (Wholesale Desk app)' },
    { id: 'heading', type: 'text', label: 'Heading (leave empty to use the words in Store text)' },
  ],
} as const;

export const styles = `
& .ql { padding: 0 0 var(--uk-section-sm); }
& .ql-h { margin: 0 0 12px; font-size: var(--uk-text-lg); font-weight: 600; color: var(--uk-color-heading); }
& .ql-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin: 0; padding: 0; list-style: none; }
& .ql-item { min-width: 0; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .ql-row { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) minmax(0, 1.2fr); gap: 12px 24px; align-items: center; padding: 16px 18px; }
& .ql-no { font-weight: 600; color: var(--uk-color-heading); }
& .ql-sub { display: block; margin-top: 2px; font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-text-muted); }
& .ql-total { font-weight: 600; font-variant-numeric: tabular-nums; color: var(--uk-color-heading); }
& .ql-badge { display: inline-block; margin-left: 8px; padding: 2px 8px; border: 1px solid var(--uk-color-line); border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--uk-color-ink); white-space: nowrap; }
& .ql-badge--quoted { border-color: var(--uk-color-accent); color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .ql-badge--accepted, & .ql-badge--ordered { border-color: transparent; background: var(--uk-color-accent); color: var(--uk-color-on-accent); }
& .ql-acts { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; }
& .ql-acts .uk-app-action { display: inline-flex; gap: 8px; }
& .ql-acts .uk-button { min-height: 40px; padding: 0 16px; }
& .ql-note { grid-column: 1 / -1; margin: 0; font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); text-align: right; }
& .ql-more > summary { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; margin: 0 18px 10px; cursor: pointer; list-style: none; font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .ql-more > summary::-webkit-details-marker { display: none; }
& .ql-more[open] > summary .uk-icon { transform: rotate(180deg); }
& .ql-scroll { overflow-x: auto; margin: 0 18px 14px; }
& .ql-lines { width: 100%; border-collapse: collapse; font-size: var(--uk-text-sm); font-variant-numeric: tabular-nums; }
& .ql-lines th, & .ql-lines td { padding: 8px; border-top: 1px solid var(--uk-color-line); text-align: left; vertical-align: top; }
& .ql-lines thead th { border-top: 0; font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .ql-lines .ql-num { text-align: right; white-space: nowrap; }
& .ql-lines { min-width: 440px; }
& .ql-lines th[scope="row"] { min-width: 180px; }
& .ql-sku { display: block; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; font-weight: 400; color: var(--uk-color-text-muted); }
& .ql-reply { margin: 0 18px 14px; padding: 10px 12px; border-left: 3px solid var(--uk-color-accent); background: var(--uk-color-muted-bg); font-size: var(--uk-text-sm); white-space: pre-line; color: var(--uk-color-ink); }
& .ql-decline { position: relative; }
& .ql-decline > summary { list-style: none; cursor: pointer; }
& .ql-decline > summary::-webkit-details-marker { display: none; }
& .ql-decline .uk-app-action { display: grid; gap: 8px; margin-top: 8px; min-width: 260px; }
& .ql-empty { margin: 0; padding: 18px; border: 1px dashed var(--uk-color-line-strong, var(--uk-color-line)); border-radius: var(--uk-radius-lg); font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
@media (prefers-reduced-motion: no-preference) {
  & .ql-more > summary .uk-icon { transition: transform .15s ease; }
}
@media (max-width: 760px) {
  & .ql-row { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  & .ql-acts { justify-content: flex-start; }
  & .ql-note { text-align: left; }
  & .ql-badge { margin-left: 0; margin-top: 4px; }
  & .ql-no { display: block; }
}
`;

type Line = { product_name?: string; variant_name?: string; sku?: string; quantity?: number; price?: number | null; price_quoted?: number | null };
type Quote = {
  id?: string; number?: string; status?: string; items?: Line[]; item_count?: number; total_requested?: number | null; total?: number | null; currency?: string;
  po_number?: string; reply?: string; date_created?: string | null; date_expires?: string | null; checkout_url?: string | null; order_number?: string | null;
};
type Props = { t: Translate; site?: SiteInfo; account?: AccountView | null; quotes?: { status?: string; value?: unknown } | null; heading?: string };

const STATUS = ['requested', 'quoted', 'accepted', 'ordered', 'declined', 'expired'];

export default function QuoteList({ t, site, account, quotes, heading }: Props) {
  if (account && account.view !== 'overview') return null;
  if (!quotes || quotes.status !== 'ok') return null;
  const list = (Array.isArray(quotes.value) ? quotes.value : []).filter((q): q is Quote => !!q && typeof q === 'object' && typeof (q as Quote).id === 'string').slice(0, 10);
  const raw = site?.app_flash;
  const flash = raw && raw.app === 'wholesale_desk' && (raw.action === 'accept_quote' || raw.action === 'decline_quote') ? raw : null;
  const locale = site?.locale || 'en-US';
  const back = `${site?.page.path ?? '/account'}#quotes`;
  const money = (n: number | null | undefined, currency?: string) => {
    if (typeof n !== 'number' || !Number.isFinite(n)) return '';
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency: currency || site?.currency || 'USD' }).format(n);
    } catch {
      return n.toFixed(2);
    }
  };
  const word = (s: string | undefined) => (s && STATUS.includes(s) ? t(`trade.quote_${s}`) : '');
  return (
    <section className="ql" id="quotes">
      <Container>
        <h2 className="ql-h">{heading || t('trade.quotes_title')}</h2>
        {list.length ? (
          <ul className="ql-list">
            {list.map((q) => {
              const lines = (Array.isArray(q.items) ? q.items : []).filter((l) => l && l.product_name).slice(0, 100);
              const total = typeof q.total === 'number' ? q.total : q.total_requested;
              const checkout = { href: q.status === 'accepted' ? safeUrl(q.checkout_url ?? undefined) : undefined };
              const number = q.number || '';
              return (
                <li className="ql-item" key={q.id}>
                  <div className="ql-row">
                    <div>
                      <span className="ql-no">{t('trade.quote', { number })}</span>
                      {word(q.status) ? <span className={`ql-badge ql-badge--${q.status}`}>{word(q.status)}</span> : null}
                      <span className="ql-sub">
                        {q.date_created ? <DateText iso={q.date_created} locale={site?.locale} /> : null}
                        {` · ${t('trade.quote_lines', { count: q.item_count ?? lines.length })}`}
                        {q.po_number ? ` · ${t('trade.quote_po', { po: q.po_number })}` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="ql-total">{money(total, q.currency)}</span>
                      {q.status === 'quoted' && q.date_expires ? <span className="ql-sub">{t('trade.quote_valid_until')} <DateText iso={q.date_expires} locale={site?.locale} /></span> : null}
                      {q.status === 'requested' ? <span className="ql-sub">{t('trade.quote_awaiting')}</span> : null}
                    </div>
                    <div className="ql-acts">
                      {q.status === 'quoted' ? (
                        <>
                          <AppAction app="wholesale_desk" action="accept_quote" returnTo={back} flash={flash?.action === 'accept_quote' ? flash : null}>
                            <input type="hidden" name="quote" value={q.id} />
                            <button type="submit" className="uk-button uk-button--primary" aria-label={t('trade.quote_accept_named', { number })}>{t('trade.quote_accept')}</button>
                          </AppAction>
                          <details className="ql-decline">
                            <summary className="uk-button uk-button--secondary" aria-label={t('trade.quote_decline_named', { number })}>{t('trade.quote_decline')}</summary>
                            <AppAction app="wholesale_desk" action="decline_quote" returnTo={back} flash={flash?.action === 'decline_quote' ? flash : null}>
                              <input type="hidden" name="quote" value={q.id} />
                              <label className="uk-field">
                                <span className="uk-label">{t('trade.quote_reason')}</span>
                                <textarea className="uk-input" name="reason" rows={2} maxLength={1000} style={{ minHeight: 64 }} />
                              </label>
                              <button type="submit" className="uk-button uk-button--secondary">{t('trade.quote_decline_send')}</button>
                            </AppAction>
                          </details>
                        </>
                      ) : null}
                      {checkout.href ? <a className="uk-button uk-button--primary" href={checkout.href}>{t('trade.quote_checkout')}</a> : null}
                      {q.status === 'ordered' && q.order_number ? <a className="uk-link" href={`/account/orders/${encodeURIComponent(q.order_number)}`}>{t('trade.quote_order', { number: q.order_number })}</a> : null}
                    </div>
                    {checkout.href && t('trade.quote_checkout_note') ? <p className="ql-note">{t('trade.quote_checkout_note')}</p> : null}
                  </div>
                  {q.reply ? <p className="ql-reply"><span className="uk-visually-hidden">{t('trade.quote_reply')}: </span>{q.reply}</p> : null}
                  {lines.length ? (
                    <details className="ql-more">
                      <summary>{t('trade.quote_show_lines')}<Icon name="chevron" size={16} /></summary>
                      <div className="ql-scroll">
                        <table className="ql-lines">
                          <thead>
                            <tr>
                              <th scope="col">{t('trade.quote_product')}</th>
                              <th scope="col" className="ql-num">{t('trade.quote_quantity')}</th>
                              <th scope="col" className="ql-num">{t('trade.quote_asked')}</th>
                              <th scope="col" className="ql-num">{t('trade.quote_quoted_price')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {lines.map((l, i) => (
                              <tr key={i}>
                                <th scope="row" style={{ fontWeight: 500 }}>{[l.product_name, l.variant_name].filter(Boolean).join(' · ')}{l.sku ? <span className="ql-sku">{l.sku}</span> : null}</th>
                                <td className="ql-num">{typeof l.quantity === 'number' ? l.quantity : ''}</td>
                                <td className="ql-num">{money(l.price, q.currency)}</td>
                                <td className="ql-num">{money(l.price_quoted, q.currency) || '–'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : <p className="ql-empty">{t('trade.quotes_none')}</p>}
      </Container>
    </section>
  );
}
