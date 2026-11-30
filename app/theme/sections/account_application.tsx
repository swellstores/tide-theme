import { useId } from 'react';
import type { SiteInfo, Translate } from 'ui-kit';
import { AppAction, Container, Heading, Icon, safeUrl } from 'ui-kit';

// A business applies for a wholesale account (the Wholesale Desk app, `wholesale_desk`: its form "apply", and its data
// "application", the signed-in customer's latest one, and "options", how long review takes). The form is the app's
// fields, grouped and named in the store's words (Store text, trade.apply_*), with the certificate details folded away
// and a field only bots fill. What shows follows the shopper: the form; "under review" once a signed-in customer has
// applied; "You're approved" for an approved one; the app's own answer just after sending. A refused field comes back
// with what was typed and the reason beside it. Without the app shoppers see nothing (the editor says to install it).
export const schema = {
  label: 'Account application',
  icon: 'user',
  fields: [
    { id: 'application', type: 'app_data', app: 'wholesale_desk', source: 'application', label: 'Application (Wholesale Desk app)' },
    { id: 'options', type: 'app_data', app: 'wholesale_desk', source: 'options', label: 'Options (Wholesale Desk app)' },
    { id: 'heading', type: 'text', label: 'Heading (leave empty to use the words in Store text)' },
    { id: 'text', type: 'textarea', label: 'Text under the heading', default: 'Tell us about your business. We review every application and reply by email.' },
    {
      id: 'steps', type: 'list', label: 'What happens next', max: 5,
      item: [{ id: 'title', type: 'text', label: 'Step' }, { id: 'text', type: 'text', label: 'Line' }],
      default: [
        { title: 'We review your application', text: 'We check the details you send us.' },
        { title: 'You get an email', text: 'With how to sign in and set your password.' },
        { title: 'Order at your prices', text: 'Your prices show across the store once you sign in.' },
      ],
    },
    { id: 'optional', type: 'select', label: 'Optional fields (type, tax number, website, city, country, phone)', options: ['show', 'hide'], default: 'show' },
    { id: 'certificate', type: 'select', label: 'Resale or exemption certificate details', options: ['show', 'hide'], default: 'show' },
    { id: 'message', type: 'select', label: 'Message box', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

export const styles = `
& .ap { padding: var(--uk-space-7) 0 var(--uk-section-sm); }
& .ap-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 340px); gap: var(--uk-space-7); align-items: start; max-width: 1080px; }
& .ap-grid--one { grid-template-columns: minmax(0, 720px); }
& .ap-card { padding: clamp(20px, 3vw, 36px); border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .ap-text { margin: 10px 0 0; max-width: 64ch; font-size: var(--uk-text-sm); line-height: 1.6; color: var(--uk-color-text-muted); }
& .uk-app-action { display: grid; gap: var(--uk-space-5); margin-top: var(--uk-space-5); }
& .ap-set { display: grid; gap: var(--uk-space-4); margin: 0; padding: 0; border: 0; min-width: 0; }
& .ap-legend { margin: 0 0 var(--uk-space-3); padding: 0; font-size: var(--uk-text-md); font-weight: 600; color: var(--uk-color-heading); }
& .ap-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--uk-space-4); align-items: start; }
& .uk-input[aria-invalid="true"] { border-color: var(--uk-color-sale); }
& .ap-req { color: var(--uk-color-sale); }
& .ap-hint { font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-text-muted); }
& .ap-err { font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-sale); }
& .ap-trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
& .ap-more { border-top: 1px solid var(--uk-color-line); padding-top: var(--uk-space-4); }
& .ap-more > summary { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 24px; cursor: pointer; list-style: none; font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-heading); }
& .ap-more > summary::-webkit-details-marker { display: none; }
& .ap-more[open] > summary .uk-icon { transform: rotate(180deg); }
& .ap-more > .ap-set { margin-top: var(--uk-space-4); }
& .ap-foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--uk-space-4); }
& .ap-small { margin: 0; font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-text-muted); }
& .ap-steps { display: grid; gap: 18px; margin: 0; padding: var(--uk-space-5); border-radius: var(--uk-radius-lg); background: var(--uk-color-muted-bg); list-style: none; counter-reset: ap; }
& .ap-steps li { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; counter-increment: ap; }
& .ap-steps li::before { content: counter(ap); display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--uk-color-heading); color: var(--uk-color-bg); font-size: 13px; font-weight: 600; }
& .ap-steps strong { display: block; font-size: var(--uk-text-sm); color: var(--uk-color-heading); }
& .ap-steps span { display: block; margin-top: 2px; font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-text-muted); }
& .ap-state { display: grid; gap: var(--uk-space-3); margin-top: var(--uk-space-5); padding: var(--uk-space-5); border-radius: var(--uk-radius-lg); background: var(--uk-color-muted-bg); }
& .ap-state h3 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: var(--uk-text-md); font-weight: 600; color: var(--uk-color-heading); }
& .ap-state p { margin: 0; font-size: var(--uk-text-sm); line-height: 1.6; color: var(--uk-color-text-muted); }
& .ap-state .uk-icon { color: var(--uk-color-accent-text, var(--uk-color-accent)); }
@media (prefers-reduced-motion: no-preference) {
  & .ap-more > summary .uk-icon { transition: transform .15s ease; }
}
@media (max-width: 900px) {
  & .ap { padding-top: var(--uk-space-5); }
  & .ap-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 560px) {
  & .ap-two { grid-template-columns: minmax(0, 1fr); }
}
`;

type AppData = { status?: string; value?: unknown } | null;
type Props = {
  t: Translate; site?: SiteInfo; application?: AppData; options?: AppData;
  heading?: string; text?: string; steps?: { title?: string; text?: string }[]; optional?: string; certificate?: string; message?: string;
};

export default function AccountApplication({ t, site, application, options, heading, text, steps, optional, certificate, message }: Props) {
  const uid = useId();
  // without the app there is no form to post to: nothing for shoppers
  if (!application || application.status === 'missing_app') return null;
  const flash = site?.app_flash && site.app_flash.app === 'wholesale_desk' && site.app_flash.action === 'apply' ? site.app_flash : null;
  const sent = !!flash && !flash.errors;
  const latest = application.status === 'ok' && Array.isArray(application.value) && application.value[0] && typeof application.value[0] === 'object'
    ? (application.value[0] as { status?: string; company?: string }) : null;
  const opts = options?.status === 'ok' && options.value && typeof options.value === 'object' ? (options.value as { review_time?: string }) : {};
  const values = new Map(Object.entries(flash?.values ?? {}));
  const errors = new Map(Object.entries(flash?.errors ?? {}));
  const list = (Array.isArray(steps) ? steps : []).filter((s) => s && (s.title || s.text));
  const back = site?.page.path ?? '/';
  const privacy = { href: safeUrl(site?.store.policies?.find((p) => p.id === 'privacy')?.url) };
  // after a send Wave shows the app's answer at the top of the page, and the card says what happens next
  const state = sent || latest?.status === 'new' ? 'review' : latest?.status === 'approved' ? 'approved' : 'form';

  const field = (id: string, label: string, o: { type?: string; required?: boolean; max?: number; auto?: string; rows?: number; hint?: string; mode?: 'numeric' | 'tel' | 'email' | 'url' }) => {
    const err = errors.get(id) ?? '';
    const fid = `${uid}-${id}`;
    const described = [o.hint ? `${fid}-hint` : '', err ? `${fid}-err` : ''].filter(Boolean).join(' ') || undefined;
    const invalid = err ? true : undefined;
    return (
      <div className="uk-field-group" key={id}>
        <label className="uk-field" htmlFor={fid}>
          <span className="uk-label">
            {label}
            {o.required ? <><span className="ap-req" aria-hidden="true"> *</span><span className="uk-visually-hidden"> ({t('trade.apply_required')})</span></> : null}
          </span>
        </label>
        {o.rows ? (
          <textarea id={fid} className="uk-input" name={id} rows={o.rows} maxLength={o.max} defaultValue={values.get(id) ?? ''} aria-invalid={invalid} aria-describedby={described} />
        ) : (
          <input
            id={fid} className="uk-input" name={id} type={o.type ?? 'text'} maxLength={o.max} required={o.required || undefined} autoComplete={o.auto} inputMode={o.mode}
            defaultValue={values.get(id) ?? ''} aria-invalid={invalid} aria-describedby={described}
          />
        )}
        {o.hint ? <span id={`${fid}-hint`} className="ap-hint">{o.hint}</span> : null}
        {err ? <span id={`${fid}-err`} className="ap-err" role="alert">{err}</span> : null}
      </div>
    );
  };
  const certOpen = ['permit', 'permit_states', 'permit_expires'].some((k) => values.get(k) || errors.get(k));

  return (
    <section className="ap">
      <Container>
        <div className={list.length && state === 'form' ? 'ap-grid' : 'ap-grid ap-grid--one'}>
          <div className="ap-card">
            <Heading level={site?.page.kind === 'page' ? 1 : 2} size="md">{heading || t('trade.apply_title')}</Heading>
            {text && state === 'form' ? <p className="ap-text">{text}</p> : null}
            {state === 'review' ? (
              <div className="ap-state">
                <h3><Icon name="clock" size={20} />{t('trade.apply_review_title')}</h3>
                <p>{t('trade.apply_review_text', { time: opts.review_time || '' }).replace(/\s+/g, ' ')}</p>
              </div>
            ) : state === 'approved' ? (
              <div className="ap-state">
                <h3><Icon name="check" size={20} />{t('trade.apply_approved_title')}</h3>
                <p>{t('trade.apply_approved_text')}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <a className="uk-button uk-button--primary" href="/">{t('trade.apply_shop')}</a>
                  <a className="uk-button uk-button--secondary" href="/account">{t('trade.apply_account')}</a>
                </div>
              </div>
            ) : (
              <AppAction app="wholesale_desk" action="apply" returnTo={back} flash={flash}>
                {flash?.errors && !flash.errors._form && t('trade.form_errors') ? <p className="uk-notice uk-notice--error" role="alert">{t('trade.form_errors')}</p> : null}
                {t('trade.apply_required_note') ? <p className="ap-small">{t('trade.apply_required_note')}</p> : null}
                <fieldset className="ap-set">
                  <legend className="ap-legend">{t('trade.apply_business')}</legend>
                  {field('company', t('trade.apply_company'), { required: true, max: 120, auto: 'organization' })}
                  {optional !== 'hide' ? (
                    <div className="ap-two">
                      {field('business_type', t('trade.apply_business_type'), { max: 80 })}
                      {field('tax_id', t('trade.apply_tax_id'), { max: 40, hint: t('trade.apply_tax_id_hint') || undefined })}
                    </div>
                  ) : null}
                  {optional !== 'hide' ? field('website', t('trade.apply_website'), { max: 200, auto: 'url', mode: 'url' }) : null}
                  {optional !== 'hide' ? (
                    <div className="ap-two">
                      {field('city', t('trade.apply_city'), { max: 80, auto: 'address-level2' })}
                      {field('country', t('trade.apply_country'), { max: 80, auto: 'country-name' })}
                    </div>
                  ) : null}
                </fieldset>
                <fieldset className="ap-set">
                  <legend className="ap-legend">{t('trade.apply_contact')}</legend>
                  <div className="ap-two">
                    {field('first_name', t('trade.apply_first_name'), { required: true, max: 60, auto: 'given-name' })}
                    {field('last_name', t('trade.apply_last_name'), { required: true, max: 60, auto: 'family-name' })}
                  </div>
                  <div className="ap-two">
                    {field('email', t('trade.apply_email'), { type: 'email', required: true, max: 254, auto: 'email', mode: 'email' })}
                    {optional !== 'hide' ? field('phone', t('trade.apply_phone'), { type: 'tel', max: 40, auto: 'tel', mode: 'tel' }) : null}
                  </div>
                  {message !== 'hide' ? field('message', t('trade.apply_message'), { max: 2000, rows: 4 }) : null}
                </fieldset>
                {certificate !== 'hide' ? (
                  <details className="ap-more" open={certOpen || undefined}>
                    <summary>{t('trade.apply_certificate')}<Icon name="chevron" size={18} /></summary>
                    <div className="ap-set">
                      {t('trade.apply_certificate_text') ? <p className="ap-small">{t('trade.apply_certificate_text')}</p> : null}
                      <div className="ap-two">
                        {field('permit', t('trade.apply_permit'), { max: 60 })}
                        {field('permit_states', t('trade.apply_permit_states'), { max: 120 })}
                      </div>
                      <div className="ap-two">{field('permit_expires', t('trade.apply_permit_expires'), { type: 'date', max: 20 })}</div>
                    </div>
                  </details>
                ) : null}
                <label className="ap-trap" aria-hidden="true">
                  {t('trade.apply_trap')}
                  <input type="text" name="nickname" tabIndex={-1} autoComplete="off" />
                </label>
                <div className="ap-foot">
                  <button type="submit" className="uk-button uk-button--primary">{t('trade.apply_submit')}</button>
                  {t('trade.apply_signin') ? <p className="ap-small">{t('trade.apply_signin')} <a className="uk-link" href="/account/login">{t('trade.sign_in')}</a></p> : null}
                </div>
                {t('trade.apply_privacy') ? (
                  <p className="ap-small">
                    {t('trade.apply_privacy')}
                    {privacy.href ? <> <a className="uk-link" href={privacy.href}>{site?.store.policies?.find((p) => p.id === 'privacy')?.title}</a></> : null}
                  </p>
                ) : null}
              </AppAction>
            )}
          </div>
          {list.length && state === 'form' ? (
            <aside aria-label={t('trade.apply_next')}>
              <h2 className="ap-legend">{t('trade.apply_next')}</h2>
              <ol className="ap-steps">
                {list.map((s, i) => <li key={i}><div>{s.title ? <strong>{s.title}</strong> : null}{s.text ? <span>{s.text}</span> : null}</div></li>)}
              </ol>
            </aside>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
