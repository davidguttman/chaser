import { demoToday } from '../data/chaser';
import { formatCurrency, formatDate, getClientInitials, type EnrichedInvoice } from '../utils/invoices';
import { EmailPreview } from './EmailPreview';
import { StatusChip } from './StatusChip';

function InvoiceCard({ item, onOpen }: { item: EnrichedInvoice; onOpen: () => void }) {
  const { invoice, client, isChasing } = item;
  const accentClass = item.status === 'Overdue' ? 'invoice-card__accent--coral'
    : item.status === 'Due Soon' ? 'invoice-card__accent--amber'
      : 'invoice-card__accent--sage';

  return (
    <button type="button" className={`invoice-card grain ${isChasing ? 'invoice-card--overdue' : ''}`} onClick={onOpen}>
      <span className={`invoice-card__accent ${accentClass}`} aria-hidden="true" />
      <span className="invoice-card__main">
        <span className="avatar" style={{ background: client.avatarHue }} aria-hidden="true">
          {getClientInitials(client.name)}
        </span>
        <span className="invoice-card__content">
          <span className="invoice-card__row">
            <span>
              <span className="invoice-card__title">{client.name}</span>
              <span className="invoice-card__meta">{invoice.invoiceNumber} · {client.chaseStyle} tone</span>
            </span>
            <span className="invoice-amount">{formatCurrency(invoice.amountCents)}</span>
          </span>
          <span className="invoice-card__row invoice-card__row--bottom">
            <StatusChip invoice={item} />
            <span className="due-label">{invoice.remindersSent} of {invoice.reminderTotal} reminders</span>
          </span>
        </span>
      </span>

      {isChasing ? (
        <span className="chasing-badge" aria-label={`Chasing active: ${invoice.reminderStatus}`}>
          <span className="pulse-dot" />
          <span>Chaser is following up — {invoice.reminderStatus}</span>
        </span>
      ) : (
        <span className="quiet-note">
          <span>Quietly watching the due date</span>
          <span>No action needed</span>
        </span>
      )}
    </button>
  );
}

export function Dashboard({
  activeInvoices,
  owedTotal,
  overdueCount,
  paidMoment,
  onOpenInvoice,
  onNewInvoice,
}: {
  activeInvoices: EnrichedInvoice[];
  owedTotal: number;
  overdueCount: number;
  paidMoment?: { clientName: string; amountCents: number };
  onOpenInvoice: (invoiceId: string) => void;
  onNewInvoice: () => void;
}) {
  const spotlightInvoice = activeInvoices.find((item) => item.isChasing)
    ?? activeInvoices.find((item) => item.status === 'Due Soon')
    ?? activeInvoices[0];
  const overdueTotal = activeInvoices
    .filter((item) => item.status === 'Overdue')
    .reduce((sum, item) => sum + item.invoice.amountCents, 0);
  const calmSummary = overdueCount > 0
    ? `You have ${overdueCount} invoice${overdueCount === 1 ? '' : 's'} past due.`
    : 'Every active invoice is on schedule.';

  return (
    <>
      <header className="topbar">
        <div>
          <p className="eyebrow">The quiet professional</p>
          <h1>Good afternoon.</h1>
        </div>
        <button type="button" className="icon-button" aria-label="Settings">
          ⚙️
        </button>
      </header>

      <section className={`hero-card grain ${overdueCount > 0 ? 'hero-card--attention' : ''}`} aria-label="Outstanding balance">
        <div className="hero-card__fold" aria-hidden="true" />
        <div className="hero-card__topline">
          <span>Outstanding</span>
          <span className="hero-card__active"><span />All chasers active</span>
        </div>
        <div className="hero-total-row">
          <p className="hero-total">{formatCurrency(owedTotal)}</p>
          <span>.00</span>
        </div>
        <p className="hero-label">
          {calmSummary} Chaser is following up — no action needed today.
        </p>
        <div className="hero-stat-grid">
          <div className="hero-stat hero-stat--coral">
            <span>Overdue</span>
            <strong>{formatCurrency(overdueTotal)}</strong>
          </div>
          <div className="hero-stat-divider" aria-hidden="true" />
          <div className="hero-stat hero-stat--sage">
            <span>Active files</span>
            <strong>{activeInvoices.length}</strong>
          </div>
        </div>
      </section>

      <div className="demo-date">Demo ledger as of {formatDate(demoToday)} · sample freelancer data</div>

      {paidMoment ? (
        <section className="win-banner grain" role="status" aria-live="polite">
          <span className="win-banner__check" aria-hidden="true">✓</span>
          <span>
            <strong>{paidMoment.clientName} paid.</strong>
            <small>{formatCurrency(paidMoment.amountCents)} moved out of chasing. Nice quiet win.</small>
          </span>
        </section>
      ) : null}

      <section className="invoice-section" aria-labelledby="active-invoices-title">
        <div className="section-heading">
          <span />
          <h2 id="active-invoices-title">Active invoices</h2>
          <span />
        </div>
        <div className="invoice-list">
          {activeInvoices.map((item) => (
            <InvoiceCard key={item.invoice.id} item={item} onOpen={() => onOpenInvoice(item.invoice.id)} />
          ))}
        </div>
      </section>

      {spotlightInvoice ? <EmailPreview item={spotlightInvoice} /> : null}

      <button type="button" className="primary-cta" onClick={onNewInvoice}>
        <span>+ New Invoice</span>
        <small>Create & schedule in seconds</small>
      </button>
    </>
  );
}
