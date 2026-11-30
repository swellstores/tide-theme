import type { SiteInfo, Translate } from 'ui-kit';
import { AppAction, Container, Heading, Icon, safeUrl } from 'ui-kit';

// Quick order by SKU for wholesale buyers (the Wholesale Desk app, `wholesale_desk`: its form "quick_order", and its
// data "terms", which says whether the signed-in customer is an approved buyer): rows of SKU and quantity, and a box to
// paste a list straight from a spreadsheet or an order email. The app finds every SKU and answers the lines, and Wave
// adds them through Swell's own cart, so Swell prices them for the buyer's account; quantities round up to each
// product's minimum and case size, and the app's message says which. A SKU the catalog doesn't have comes back on its
// row with the buyer's own values. A shopper who isn't signed in, or isn't approved yet, is offered Sign in or Apply
// instead of the form. Without the app shoppers see nothing (the editor says to install it).
export const schema = {
  label: 'Quick order',
  icon: 'list',
  fields: [
    { id: 'buyer', type: 'app_data', app: 'wholesale_desk', source: 'terms', label: 'Buyer (Wholesale Desk app)' },
    { id: 'heading', type: 'text', label: 'Heading (leave empty to use the words in Store text)' },
    { id: 'text', type: 'textarea', label: 'Text under the heading', default: 'Know your SKUs? Enter them with quantities, or paste a list from a spreadsheet.' },
    { id: 'rows', type: 'select', label: 'Rows shown before "More rows"', options: ['3', '5', '10'], default: '5' },
    { id: 'paste', type: 'select', label: '"Paste a list" box', options: ['open', 'closed', 'hide'], default: 'closed' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['panel', 'page'], default: 'panel' },
  ],
} as const;

export const styles = `
& .qo { padding: var(--uk-space-6) 0; }
& .qo-card { display: grid; grid-template-columns: minmax(0, 300px) minmax(0, 1fr); gap: 24px 40px; padding: clamp(20px, 3vw, 32px); border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .qo--page .qo-card { grid-template-columns: minmax(0, 1fr); max-width: 760px; }
& .qo-text { margin: 10px 0 0; font-size: var(--uk-text-sm); line-height: 1.55; color: var(--uk-color-text-muted); }
& .qo-rows { display: grid; gap: 8px; margin: 0; padding: 0; border: 0; min-width: 0; }
& .qo-head, & .qo-row { display: grid; grid-template-columns: 24px minmax(0, 1fr) 96px; gap: 8px; align-items: center; }
& .qo-head { font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .qo-n { font-size: 12px; color: var(--uk-color-text-subtle, var(--uk-color-text-muted)); text-align: right; font-variant-numeric: tabular-nums; }
& .qo-row .uk-input { min-height: 44px; padding: 8px 10px; }
& .qo-sku { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; text-transform: uppercase; }
& .qo-sku::placeholder { text-transform: none; font-family: var(--uk-font-body); }
& .qo-qty { text-align: right; }
& .uk-input[aria-invalid="true"] { border-color: var(--uk-color-sale); }
& .qo-err { grid-column: 2 / -1; margin: 0; font-size: var(--uk-text-xs); color: var(--uk-color-sale); }
& .qo-more > summary, & .qo-paste > summary { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; cursor: pointer; list-style: none; font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .qo-more > summary::-webkit-details-marker, & .qo-paste > summary::-webkit-details-marker { display: none; }
& .qo-more[open] > summary .uk-icon, & .qo-paste[open] > summary .uk-icon { transform: rotate(180deg); }
& .qo-more > .qo-rows { margin-top: 8px; }
& .qo-paste textarea { min-height: 140px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 13px; }
& .qo-hint { margin: 6px 0 0; font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-text-muted); }
& .qo-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 8px; }
& .uk-app-action { display: grid; gap: 12px; min-width: 0; }
& .qo-locked { display: grid; gap: 12px; align-content: start; padding: 20px; border-radius: var(--uk-radius-lg); background: var(--uk-color-muted-bg); }
& .qo-locked p { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
@media (prefers-reduced-motion: no-preference) {
  & .qo-more > summary .uk-icon, & .qo-paste > summary .uk-icon { transition: transform .15s ease; }
}
@media (max-width: 900px) {
  & .qo-card { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 480px) {
  & .qo-head, & .qo-row { grid-template-columns: 18px minmax(0, 1fr) 76px; gap: 6px; }
}
`;

type AppData = { status?: string; value?: unknown } | null;
type Props = { t: Translate; site?: SiteInfo; buyer?: AppData; heading?: string; text?: string; rows?: string; paste?: string; layout?: string };

const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function QuickOrder({ t, site, buyer, heading, text, rows, paste, layout }: Props) {
  // without the app there is no form to post to: nothing for shoppers
  if (!buyer || buyer.status === 'missing_app') return null;
  const approved = buyer.status === 'ok' && !!buyer.value && typeof buyer.value === 'object' && (buyer.value as { approved?: unknown }).approved === true;
  const signedOut = buyer.status === 'signed_out';
  const flash = site?.app_flash && site.app_flash.app === 'wholesale_desk' && site.app_flash.action === 'quick_order' ? site.app_flash : null;
  // read through Maps: the field names are built from the row number
  const values = new Map(Object.entries(flash?.values ?? {}));
  const errors = new Map(Object.entries(flash?.errors ?? {}));
  const v = (k: string) => values.get(k) ?? '';
  const e = (k: string) => errors.get(k) ?? '';
  const shown = rows === '3' ? 3 : rows === '10' ? 10 : 5;
  const query = typeof site?.page.query === 'string' && site.page.query.startsWith('?') ? site.page.query : '';
  const back = `${site?.page.path ?? '/'}${query}`;
  const to = { signIn: `/account/login?return=${encodeURIComponent(back)}`, apply: safeUrl(site?.store_access?.apply ?? undefined) };
  const filled = (n: number) => !!(v(`sku_${n}`) || v(`qty_${n}`) || e(`sku_${n}`) || e(`qty_${n}`));
  const openMore = ROWS.slice(shown).some(filled);
  const row = (n: number) => {
    const err = e(`sku_${n}`) || e(`qty_${n}`);
    const errId = err ? `qo-err-${n}` : undefined;
    return (
      <div className="qo-row" key={n}>
        <span className="qo-n" aria-hidden="true">{n}</span>
        <input
          className="uk-input qo-sku" type="text" name={`sku_${n}`} maxLength={64} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} defaultValue={v(`sku_${n}`)}
          aria-label={t('trade.quick_sku_named', { number: n })} placeholder={n === 1 ? t('trade.quick_sku_placeholder') || undefined : undefined}
          aria-invalid={e(`sku_${n}`) ? true : undefined} aria-describedby={errId}
        />
        <input
          className="uk-input qo-qty" type="number" name={`qty_${n}`} min={1} max={9999} inputMode="numeric" defaultValue={v(`qty_${n}`)}
          aria-label={t('trade.quick_qty_named', { number: n })} aria-invalid={e(`qty_${n}`) ? true : undefined} aria-describedby={errId}
        />
        {err ? <p id={errId} className="qo-err" role="alert">{err}</p> : null}
      </div>
    );
  };
  return (
    <section className={layout === 'page' ? 'qo qo--page' : 'qo'}>
      <Container>
        <div className="qo-card">
          <div>
            <Heading level={layout === 'page' && site?.page.kind === 'page' ? 1 : 2} size="md">{heading || t('trade.quick_title')}</Heading>
            {text ? <p className="qo-text">{text}</p> : null}
          </div>
          {!approved ? (
            <div className="qo-locked">
              <p>{signedOut ? t('trade.quick_sign_in_text') : t('trade.quick_pending_text')}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {signedOut ? <a className="uk-button uk-button--primary" href={to.signIn}>{t('trade.sign_in')}</a> : null}
                {to.apply ? <a className={signedOut ? 'uk-button uk-button--secondary' : 'uk-button uk-button--primary'} href={to.apply}>{t('trade.apply')}</a> : null}
              </div>
            </div>
          ) : (
            <AppAction app="wholesale_desk" action="quick_order" returnTo={back} flash={flash}>
              <fieldset className="qo-rows">
                <legend className="uk-visually-hidden">{t('trade.quick_rows')}</legend>
                <div className="qo-head" aria-hidden="true"><span /><span>{t('trade.quick_sku')}</span><span style={{ textAlign: 'right' }}>{t('trade.quick_qty')}</span></div>
                {ROWS.slice(0, shown).map(row)}
              </fieldset>
              {shown < 10 ? (
                <details className="qo-more" open={openMore || undefined}>
                  <summary>{t('trade.quick_more_rows')}<Icon name="chevron" size={16} /></summary>
                  <div className="qo-rows">{ROWS.slice(shown).map(row)}</div>
                </details>
              ) : null}
              {paste !== 'hide' ? (
                <details className="qo-paste" open={paste === 'open' || !!v('lines') || !!e('lines') || undefined}>
                  <summary>{t('trade.quick_paste')}<Icon name="chevron" size={16} /></summary>
                  <label className="uk-field" style={{ marginTop: 8 }}>
                    <span className="uk-visually-hidden">{t('trade.quick_paste')}</span>
                    <textarea
                      className="uk-input" name="lines" maxLength={20000} defaultValue={v('lines')} spellCheck={false} autoCapitalize="off" autoCorrect="off"
                      placeholder={t('trade.quick_paste_placeholder') || undefined} aria-invalid={e('lines') ? true : undefined} aria-describedby="qo-paste-hint"
                    />
                  </label>
                  {e('lines') ? <p className="qo-err" role="alert" style={{ marginTop: 6 }}>{e('lines')}</p> : null}
                  <p id="qo-paste-hint" className="qo-hint">{t('trade.quick_paste_hint')}</p>
                </details>
              ) : null}
              <div className="qo-actions">
                <button type="submit" className="uk-button uk-button--primary">{t('trade.quick_add')}</button>
                {t('trade.quick_note') ? <span className="qo-hint" style={{ margin: 0 }}>{t('trade.quick_note')}</span> : null}
              </div>
            </AppAction>
          )}
        </div>
      </Container>
    </section>
  );
}
