import type { ChaseStyle, Client, EmailTemplate, Invoice, InvoiceReminder, ReminderStepId } from '../data/chaser';

const dayMs = 24 * 60 * 60 * 1000;

export type InvoiceUiStatus = 'On Track' | 'Due Soon' | 'Overdue' | 'Paid';

export interface EnrichedInvoice {
  invoice: Invoice;
  client: Client;
  status: InvoiceUiStatus;
  daysUntilDue: number;
  isChasing: boolean;
  relativeDue: string;
  template?: EmailTemplate;
  emailPreview?: string;
}

const parseDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const daysBetween = (fromDate: string, toDate: string) =>
  Math.round((parseDate(toDate).getTime() - parseDate(fromDate).getTime()) / dayMs);

export const formatCurrency = (amountCents: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amountCents / 100);

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(parseDate(value));

export const getInvoiceStatus = (invoice: Invoice, today: string): InvoiceUiStatus => {
  if (invoice.paidDate) return 'Paid';

  const daysUntilDue = daysBetween(today, invoice.dueDate);
  if (daysUntilDue < 0) return 'Overdue';
  if (daysUntilDue <= 5) return 'Due Soon';
  return 'On Track';
};

export const getRelativeDueLabel = (invoice: Invoice, today: string) => {
  if (invoice.paidDate) return `Paid ${formatDate(invoice.paidDate)}`;

  const daysUntilDue = daysBetween(today, invoice.dueDate);

  if (daysUntilDue === 0) return 'Due today';
  if (daysUntilDue === 1) return 'Due tomorrow';
  if (daysUntilDue > 1) return `Due in ${daysUntilDue} days`;

  const daysLate = Math.abs(daysUntilDue);
  return `${daysLate} day${daysLate === 1 ? '' : 's'} late`;
};

export const getClientInitials = (name: string) =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const getOwedTotal = (invoices: Invoice[]) =>
  invoices.reduce((sum, invoice) => (invoice.paidDate ? sum : sum + invoice.amountCents), 0);

export const getOverdueCount = (invoices: Invoice[], today: string) =>
  invoices.filter((invoice) => getInvoiceStatus(invoice, today) === 'Overdue').length;

export const getActionableReminder = (invoice: Invoice) => {
  if (invoice.paidDate) return undefined;

  return invoice.reminders.find((reminder) => reminder.state === 'now')
    ?? invoice.reminders.find((reminder) => reminder.state === 'future')
    ?? [...invoice.reminders].reverse().find((reminder) => reminder.state === 'sent' || reminder.state === 'skipped');
};

export const getReminderTemplate = (reminder: InvoiceReminder | undefined, templates: EmailTemplate[]) => {
  if (!reminder) return undefined;

  const templateIdByStep: Record<ReminderStepId, string> = {
    'heads-up': 'subtle-heads-up',
    nudge: 'subtle-heads-up',
    'due-today': 'professional-due-today',
    'first-overdue': 'professional-overdue',
    'firm-follow-up': 'firm-one-week',
    'final-notice': 'firm-warning',
  };

  return templates.find((template) => template.id === templateIdByStep[reminder.stepId]) ?? templates[0];
};

export const getTemplateForInvoice = (
  invoice: Invoice,
  templates: EmailTemplate[],
  _today: string,
) => getReminderTemplate(getActionableReminder(invoice), templates);

export const mergeEmailSubject = (template: EmailTemplate, invoice: Invoice) =>
  template.subject.replaceAll('{{invoiceNumber}}', invoice.invoiceNumber);

export const mergeEmailTemplate = (template: EmailTemplate, invoice: Invoice, client: Client) => {
  const responseDate = new Date(parseDate(invoice.dueDate));
  responseDate.setDate(responseDate.getDate() + 21);

  return template.body
    .replaceAll('{{clientName}}', client.name)
    .replaceAll('{{invoiceNumber}}', invoice.invoiceNumber)
    .replaceAll('{{amount}}', formatCurrency(invoice.amountCents))
    .replaceAll('{{dueDate}}', formatDate(invoice.dueDate))
    .replaceAll('{{responseDate}}', new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(responseDate));
};

export const enrichInvoices = (
  invoices: Invoice[],
  clients: Client[],
  templates: EmailTemplate[],
  today: string,
): EnrichedInvoice[] =>
  invoices.map((invoice) => {
    const client = clients.find((candidate) => candidate.id === invoice.clientId);
    if (!client) throw new Error(`Missing client for invoice ${invoice.id}`);

    const status = getInvoiceStatus(invoice, today);
    const template = getTemplateForInvoice(invoice, templates, today);

    return {
      invoice,
      client,
      status,
      daysUntilDue: daysBetween(today, invoice.dueDate),
      isChasing: status === 'Overdue',
      relativeDue: getRelativeDueLabel(invoice, today),
      template,
      emailPreview: template ? mergeEmailTemplate(template, invoice, client) : undefined,
    };
  });
