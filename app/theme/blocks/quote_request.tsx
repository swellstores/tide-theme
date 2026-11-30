import type { SiteInfo, Translate } from 'ui-kit';
import { AppAction, Icon } from 'ui-kit';

// "Request a quote instead", in the cart summary (the Wholesale Desk app, `wholesale_desk`: its form "request_quote",
// its data "options", which says whether quotes are on, and "terms", which says whether the signed-in customer is an
// approved buyer). The buyer's cart goes to the store as a quote request, with notes and a PO number; the app reads the
// cart itself and never changes it. It opens when a send was refused, with what was typed and the reason. After a send
// the buyer is back on the cart, where Wave shows the app's answer ("Quote Q-1001 requested…") at the top of the page. Nothing for a
// shopper who isn't an approved buyer, while the store has quotes switched off, or without the app.
export const schema = {
  label: 'Request a quote',
  icon: 'tag',
  fields: [
    { id: 'options', type: 'app_data', app: 'wholesale_desk', source: 'options', label: 'Options (Wholesale Desk app)' },
    { id: 'buyer', type: 'app_data', app: 'wholesale_desk', source: 'terms', label: 'Buyer (Wholesale Desk app)' },
    { id: 'open', type: 'select', label: 'Starts', options: ['closed', 'open'], default: 'closed' },
  ],
} as const;

type AppData = { status?: string; value?: unknown } | null;
type Props = { t: Translate; site?: SiteInfo; options?: AppData; buyer?: AppData; open?: string };

export default function QuoteRequest({ t, site, options, buyer, open }: Props) {
  const on = options?.status === 'ok' && !!options.value && typeof options.value === 'object' && (options.value as { quotes?: unknown }).quotes === true;
  const approved = buyer?.status === 'ok' && !!buyer.value && typeof buyer.value === 'object' && (buyer.value as { approved?: unknown }).approved === true;
  if (!on || !approved) return null;
  const flash = site?.app_flash && site.app_flash.app === 'wholesale_desk' && site.app_flash.action === 'request_quote' ? site.app_flash : null;
  const values = new Map(Object.entries(flash?.values ?? {}));
  const errors = new Map(Object.entries(flash?.errors ?? {}));
  // ui-kit's disclosure draws the row, its chevron and the rule under it (the platform applies a section's `styles`
  // export, not a block's, so a block styles itself inline and with ui-kit's classes)
  return (
    <details className="uk-disclosure" open={open === 'open' || !!flash?.errors || undefined}>
      <summary>{t('trade.cart_quote_title')}<Icon name="chevron" size={18} /></summary>
      <AppAction app="wholesale_desk" action="request_quote" returnTo="/cart" flash={flash}>
        <div style={{ display: 'grid', gap: 'var(--uk-space-3)', color: 'var(--uk-color-ink)' }}>
          {t('trade.cart_quote_text') ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', lineHeight: 1.5, color: 'var(--uk-color-text-muted)' }}>{t('trade.cart_quote_text')}</p> : null}
          <label className="uk-field">
            <span className="uk-label">{t('trade.cart_quote_notes')}</span>
            <textarea className="uk-input" name="notes" rows={3} maxLength={2000} defaultValue={values.get('notes') ?? ''} aria-invalid={errors.get('notes') ? true : undefined} style={{ minHeight: 84 }} />
          </label>
          {errors.get('notes') ? <p role="alert" style={{ margin: 0, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-sale)' }}>{errors.get('notes')}</p> : null}
          <label className="uk-field">
            <span className="uk-label">{t('trade.cart_po')}</span>
            <input className="uk-input" type="text" name="po_number" maxLength={60} autoComplete="off" spellCheck={false} defaultValue={values.get('po_number') ?? ''} aria-invalid={errors.get('po_number') ? true : undefined} />
          </label>
          {errors.get('po_number') ? <p role="alert" style={{ margin: 0, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-sale)' }}>{errors.get('po_number')}</p> : null}
          <button type="submit" className="uk-button uk-button--secondary uk-button--full">{t('trade.cart_quote_button')}</button>
        </div>
      </AppAction>
    </details>
  );
}
