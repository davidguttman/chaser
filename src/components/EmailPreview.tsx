import { emailTemplates, type InvoiceReminder } from '../data/chaser';
import {
  getActionableReminder,
  getReminderTemplate,
  mergeEmailSubject,
  mergeEmailTemplate,
  type EnrichedInvoice,
} from '../utils/invoices';

export function EmailPreview({ item, reminder }: { item: EnrichedInvoice; reminder?: InvoiceReminder }) {
  const isPaid = item.status === 'Paid';
  const selectedReminder = isPaid ? undefined : reminder ?? getActionableReminder(item.invoice);
  const template = getReminderTemplate(selectedReminder, emailTemplates);
  const subject = isPaid ? 'Sequence complete' : template ? mergeEmailSubject(template, item.invoice) : 'Next reminder';
  const body = isPaid
    ? `${item.client.name} paid ${item.invoice.invoiceNumber}. Chaser stopped every reminder and moved this invoice out of Active Invoices.`
    : template ? mergeEmailTemplate(template, item.invoice, item.client) : 'No more reminders are scheduled for this invoice.';

  return (
    <section className={`preview-card grain ${isPaid ? 'preview-card--complete' : ''}`} aria-label={isPaid ? 'Completed sequence summary' : 'Selected email preview'}>
      <div className="preview-card__header">
        <div>
          <div className="section-kicker">{isPaid ? 'Gone / win moment' : 'Paper draft'}</div>
          <h2>{subject}</h2>
        </div>
        <span className="preview-card__stamp">{isPaid ? 'Closed' : 'Ready'}</span>
      </div>
      <p className="email-draft">{body}</p>
      <div className="preview-meta">
        <span>{isPaid ? 'Chasing complete' : template?.label ?? 'Sequence complete'}</span>
        <span>{item.client.chaseStyle} style</span>
        <span>{item.invoice.invoiceNumber}</span>
      </div>
    </section>
  );
}
