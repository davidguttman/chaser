import { demoToday, reminderSteps, type ChaseStyle, type InvoiceReminder, type ReminderState, type ReminderStepId } from '../data/chaser';
import {
  daysBetween,
  formatCurrency,
  formatDate,
  getActionableReminder,
  getClientInitials,
  type EnrichedInvoice,
} from '../utils/invoices';
import { chaseStyles } from '../lib/invoiceCreation';
import { EmailPreview } from './EmailPreview';
import { StatusChip } from './StatusChip';

const reminderIcons: Record<ReminderState, string> = {
  sent: '✓',
  now: '•',
  future: '○',
  skipped: '–',
};

function DetailStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function InvoiceDetail({
  item,
  selectedReminderId,
  paused,
  onBack,
  onSelectReminder,
  onSetStyle,
  onTogglePaused,
  onMarkPaid,
  createdRecently,
}: {
  item: EnrichedInvoice;
  selectedReminderId?: ReminderStepId;
  paused: boolean;
  onBack: () => void;
  onSelectReminder: (reminderId: ReminderStepId) => void;
  onSetStyle: (style: ChaseStyle) => void;
  onTogglePaused: () => void;
  onMarkPaid: () => void;
  createdRecently?: boolean;
}) {
  const { invoice, client } = item;
  const isPaid = item.status === 'Paid';
  const selectedReminder: InvoiceReminder | undefined = isPaid
    ? undefined
    : invoice.reminders.find((reminder) => reminder.stepId === selectedReminderId) ?? getActionableReminder(invoice);
  const overdueDays = Math.max(0, Math.abs(daysBetween(demoToday, invoice.dueDate)));

  return (
    <>
      <header className="topbar detail-topbar">
        <button type="button" className="icon-button" aria-label="Back to dashboard" onClick={onBack}>
          ←
        </button>
        <div>
          <p className="eyebrow">Invoice profile</p>
          <h1>{client.name}</h1>
        </div>
        <button type="button" className="icon-button" aria-label="More actions">
          •••
        </button>
      </header>

      {createdRecently ? (
        <section className="win-banner confirmation-banner grain" role="status" aria-live="polite">
          <span className="win-banner__check" aria-hidden="true">✓</span>
          <span>
            <strong>Invoice created.</strong>
            <small>Chaser will send reminders automatically. You don’t have to think about it.</small>
          </span>
        </section>
      ) : null}

      <section className={`detail-hero grain ${item.status === 'Paid' ? 'detail-hero--paid' : item.isChasing ? 'detail-hero--overdue' : ''}`}>
        <div className="detail-hero__paper-fold" aria-hidden="true" />
        <div className="client-line">
          <div className="avatar avatar--large" style={{ background: client.avatarHue }} aria-hidden="true">
            {getClientInitials(client.name)}
          </div>
          <div>
            <p>{client.email}</p>
            <h2>{client.name}</h2>
          </div>
        </div>
        <div className="detail-hero__amount-row">
          <div>
            <span className="section-kicker">Invoice amount</span>
            <strong>{formatCurrency(invoice.amountCents)}</strong>
          </div>
          <StatusChip invoice={item} />
        </div>
        <div className="detail-stat-grid">
          <DetailStat label="Issue date" value={formatDate(invoice.issuedDate)} />
          <DetailStat label="Due date" value={formatDate(invoice.dueDate)} />
          <DetailStat label="Status" value={item.status === 'Overdue' ? `${overdueDays} days overdue` : item.status} />
          <DetailStat label="Invoice" value={invoice.invoiceNumber} />
          <DetailStat label="Deliverable" value={invoice.gatedDeliverable ?? 'Ungated'} />
        </div>
      </section>

      {isPaid ? (
        <section className="completion-card grain" role="status" aria-live="polite">
          <span aria-hidden="true">✓</span>
          <div>
            <strong>Sequence complete</strong>
            <p>Payment is logged. Reminders, pause controls, and live preview actions are disabled for this paid invoice.</p>
          </div>
        </section>
      ) : null}

      <section className="control-card grain" aria-labelledby="chase-style-title">
        <div className="section-title-row">
          <div>
            <p className="section-kicker">Chase style</p>
            <h2 id="chase-style-title">Tune the tone</h2>
          </div>
          {paused ? <span className="paused-pill">Paused</span> : null}
        </div>
        <div className="segmented-picker" role="group" aria-label="Chase style">
          {chaseStyles.map((style) => (
            <button
              key={style}
              type="button"
              className={style === client.chaseStyle ? 'is-selected' : ''}
              aria-pressed={style === client.chaseStyle}
              disabled={isPaid}
              onClick={() => onSetStyle(style)}
            >
              {style}
            </button>
          ))}
        </div>
      </section>

      <section className="timeline-card grain" aria-labelledby="timeline-title">
        <div className="section-title-row">
          <div>
            <p className="section-kicker">Reminder timeline</p>
            <h2 id="timeline-title">Automation you can see</h2>
          </div>
          <span className="tiny-pill">{isPaid ? 'Complete' : `${invoice.remindersSent} of ${invoice.reminderTotal} sent`}</span>
        </div>
        <div className="timeline-list">
          {invoice.reminders.map((reminder) => {
            const step = reminderSteps.find((candidate) => candidate.id === reminder.stepId);
            const displayState: ReminderState = paused && reminder.state !== 'sent' ? 'skipped' : reminder.state;
            const isSelected = selectedReminder?.stepId === reminder.stepId;

            return (
              <button
                key={reminder.stepId}
                type="button"
                className={`timeline-item timeline-item--${displayState} ${isSelected ? 'timeline-item--selected' : ''}`}
                aria-pressed={isSelected}
                disabled={isPaid}
                onClick={() => onSelectReminder(reminder.stepId)}
              >
                <span className="timeline-date">{formatDate(reminder.date)}</span>
                <span className="timeline-node" aria-hidden="true">{reminderIcons[displayState]}</span>
                <span className="timeline-copy">
                  <strong>{step?.label ?? 'Reminder'}</strong>
                  <small>{isPaid ? 'Complete' : displayState === 'skipped' && paused ? 'Paused' : `${step?.tone ?? client.chaseStyle} · ${step?.sendTime ?? '9:00 AM'}`}</small>
                </span>
                <span className="timeline-action">{displayState === 'now' ? 'Preview' : 'Email'}</span>
              </button>
            );
          })}
        </div>
      </section>

      <EmailPreview item={item} reminder={selectedReminder} />

      <section className="control-card quick-actions grain" aria-label="Quick actions">
        <button type="button" className={`toggle-button ${paused ? 'is-on' : ''}`} onClick={onTogglePaused} aria-pressed={paused} disabled={isPaid}>
          <span>{isPaid ? 'Chasing Complete' : paused ? 'Resume Chasing' : 'Pause Chasing'}</span>
          <small>{isPaid ? 'Sequence closed' : paused ? 'Sequence frozen' : 'Freeze reminders'}</small>
        </button>
        <button type="button" className="secondary-button muted-action" disabled>
          Add to Scope Creep
        </button>
        <button type="button" className="secondary-button muted-action" disabled>
          Dismiss Client
        </button>
        <button type="button" className="paid-button" onClick={onMarkPaid} disabled={item.status === 'Paid'}>
          {item.status === 'Paid' ? 'Paid ✓' : 'Mark as Paid'}
        </button>
      </section>
    </>
  );
}
