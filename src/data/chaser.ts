export type ChaseStyle = 'Subtle' | 'Professional' | 'Firm';
export type ReminderState = 'sent' | 'now' | 'future' | 'skipped';
export type ReminderStepId = 'heads-up' | 'nudge' | 'due-today' | 'first-overdue' | 'firm-follow-up' | 'final-notice';

export interface Client {
  id: string;
  name: string;
  email: string;
  chaseStyle: ChaseStyle;
  avatarHue: string;
}

export interface ReminderStep {
  id: ReminderStepId;
  offsetDays: number;
  label: string;
  tone: ChaseStyle | 'Firm + warning';
  sendTime: string;
}

export interface InvoiceReminder {
  stepId: ReminderStepId;
  date: string;
  state: ReminderState;
}

export interface Invoice {
  id: string;
  clientId: string;
  invoiceNumber: string;
  amountCents: number;
  issuedDate: string;
  dueDate: string;
  paidDate?: string;
  remindersSent: number;
  reminderTotal: number;
  reminderStatus: string;
  gatedDeliverable?: string;
  reminders: InvoiceReminder[];
}

export interface EmailTemplate {
  id: string;
  tone: ChaseStyle | 'Firm + warning';
  label: string;
  subject: string;
  body: string;
}

// Demo clock pinned to the PM/founder spec so relative labels match the sample story.
export const demoToday = '2026-02-14';

export const clients: Client[] = [
  {
    id: 'acme',
    name: 'Acme Corp',
    email: 'billing@acmecorp.io',
    chaseStyle: 'Professional',
    avatarHue: 'var(--sage)',
  },
  {
    id: 'sarah-kovacs',
    name: 'Sarah Kovacs',
    email: 'sarah@studio-sarah.com',
    chaseStyle: 'Subtle',
    avatarHue: 'var(--sky)',
  },
  {
    id: 'freshstart-design',
    name: 'FreshStart Design',
    email: 'hello@freshstartdesign.co',
    chaseStyle: 'Professional',
    avatarHue: 'var(--clay)',
  },
  {
    id: 'bento-studio',
    name: 'Bento Studio',
    email: 'team@bentostudio.app',
    chaseStyle: 'Firm',
    avatarHue: 'var(--amber)',
  },
];

export const reminderSteps = [
  { id: 'heads-up', offsetDays: -7, label: '7-day heads up', tone: 'Subtle', sendTime: '9:00 AM' },
  { id: 'nudge', offsetDays: -3, label: '3-day nudge', tone: 'Subtle', sendTime: '9:00 AM' },
  { id: 'due-today', offsetDays: 0, label: 'Due today', tone: 'Professional', sendTime: '9:00 AM' },
  { id: 'first-overdue', offsetDays: 3, label: '3-day overdue', tone: 'Professional', sendTime: '10:00 AM' },
  { id: 'firm-follow-up', offsetDays: 7, label: '7-day firm', tone: 'Firm', sendTime: '10:00 AM' },
  { id: 'final-notice', offsetDays: 14, label: 'Final notice', tone: 'Firm + warning', sendTime: '10:00 AM' },
] satisfies ReminderStep[];

export const invoices: Invoice[] = [
  {
    id: 'inv-acme-0045',
    clientId: 'acme',
    invoiceNumber: 'INV-2026-0045',
    amountCents: 120_000,
    issuedDate: '2026-02-03',
    dueDate: '2026-02-17',
    remindersSent: 1,
    reminderTotal: 6,
    reminderStatus: 'Next nudge queued for tomorrow morning',
    reminders: [
      { stepId: 'heads-up', date: '2026-02-10', state: 'sent' },
      { stepId: 'nudge', date: '2026-02-14', state: 'now' },
      { stepId: 'due-today', date: '2026-02-17', state: 'future' },
      { stepId: 'first-overdue', date: '2026-02-20', state: 'future' },
      { stepId: 'firm-follow-up', date: '2026-02-24', state: 'future' },
      { stepId: 'final-notice', date: '2026-03-03', state: 'future' },
    ],
  },
  {
    id: 'inv-sarah-0046',
    clientId: 'sarah-kovacs',
    invoiceNumber: 'INV-2026-0046',
    amountCents: 280_000,
    issuedDate: '2026-02-12',
    dueDate: '2026-02-26',
    remindersSent: 0,
    reminderTotal: 6,
    reminderStatus: 'First heads-up scheduled next week',
    reminders: [
      { stepId: 'heads-up', date: '2026-02-19', state: 'future' },
      { stepId: 'nudge', date: '2026-02-23', state: 'future' },
      { stepId: 'due-today', date: '2026-02-26', state: 'future' },
      { stepId: 'first-overdue', date: '2026-03-01', state: 'future' },
      { stepId: 'firm-follow-up', date: '2026-03-05', state: 'future' },
      { stepId: 'final-notice', date: '2026-03-12', state: 'future' },
    ],
  },
  {
    id: 'inv-freshstart-0047',
    clientId: 'freshstart-design',
    invoiceNumber: 'INV-2026-0047',
    amountCents: 320_000,
    issuedDate: '2026-02-03',
    dueDate: '2026-02-10',
    remindersSent: 3,
    reminderTotal: 6,
    reminderStatus: '3 reminders sent',
    gatedDeliverable: 'Figma file locked',
    reminders: [
      { stepId: 'heads-up', date: '2026-02-03', state: 'sent' },
      { stepId: 'nudge', date: '2026-02-07', state: 'sent' },
      { stepId: 'due-today', date: '2026-02-10', state: 'sent' },
      { stepId: 'first-overdue', date: '2026-02-13', state: 'now' },
      { stepId: 'firm-follow-up', date: '2026-02-17', state: 'future' },
      { stepId: 'final-notice', date: '2026-02-24', state: 'future' },
    ],
  },
  {
    id: 'inv-bento-0048',
    clientId: 'bento-studio',
    invoiceNumber: 'INV-2026-0048',
    amountCents: 125_000,
    issuedDate: '2026-01-30',
    dueDate: '2026-02-13',
    remindersSent: 0,
    reminderTotal: 6,
    reminderStatus: 'Awaiting 1st reminder',
    reminders: [
      { stepId: 'heads-up', date: '2026-02-06', state: 'skipped' },
      { stepId: 'nudge', date: '2026-02-10', state: 'skipped' },
      { stepId: 'due-today', date: '2026-02-13', state: 'now' },
      { stepId: 'first-overdue', date: '2026-02-16', state: 'future' },
      { stepId: 'firm-follow-up', date: '2026-02-20', state: 'future' },
      { stepId: 'final-notice', date: '2026-02-27', state: 'future' },
    ],
  },
];

export const emailTemplates: EmailTemplate[] = [
  {
    id: 'subtle-heads-up',
    tone: 'Subtle',
    label: 'Heads-Up — 7 days before due',
    subject: 'A friendly heads-up 📅',
    body: `Hi Alex,\n\nJust a quick note — your invoice for {{amount}} is coming due in a week ({{dueDate}}).\n\nIf you've already got it covered, feel free to ignore this. If not, now's a good time to work it into the queue.\n\nThanks as always,\nAlex`,
  },
  {
    id: 'professional-due-today',
    tone: 'Professional',
    label: 'Due Today / Standard Nudge',
    subject: 'Invoice {{invoiceNumber}} due today',
    body: `Hi {{clientName}} team,\n\nA reminder that invoice {{invoiceNumber}} for {{amount}} is due today.\n\nYou can view and pay here: [payment link]\n\nLet me know if you have any questions.\n\nThanks,\nAlex`,
  },
  {
    id: 'professional-overdue',
    tone: 'Professional',
    label: '3 Days Overdue',
    subject: 'Just checking in — invoice {{invoiceNumber}}',
    body: `Hi {{clientName}} team,\n\nI wanted to check in — invoice {{invoiceNumber}} for {{amount}} was due on {{dueDate}} and I haven't seen payment come through yet.\n\nTotally understand if it slipped through the cracks — these things happen. If you could confirm receipt or give me a sense of timing, I'd really appreciate it.\n\nPayment link: [payment link]\n\nThanks for your help,\nAlex`,
  },
  {
    id: 'firm-one-week',
    tone: 'Firm',
    label: '1 Week Overdue',
    subject: 'Payment overdue — invoice {{invoiceNumber}} (1 week past due)',
    body: `Hi,\n\nI'm following up on invoice {{invoiceNumber}} for {{amount}}, which is now one week overdue.\n\nI've paused work on any open deliverables until this is resolved — I want to make sure we're set up to move forward without any friction.\n\nIf there's anything I should know on your end, please let me know. Otherwise, you can pay here: [payment link]\n\nThanks,\nAlex`,
  },
  {
    id: 'firm-warning',
    tone: 'Firm + warning',
    label: '2 Weeks Overdue',
    subject: 'Final notice — invoice {{invoiceNumber}}',
    body: `Hi,\n\nInvoice {{invoiceNumber}} for {{amount}} is now 14 days past due. At this point I'd like to understand where things stand.\n\nIf payment or a payment plan isn't in place by {{responseDate}}, I'll need to proceed with formal collection. I'd prefer not to — I'd much rather we sort this out directly.\n\nPlease respond by {{responseDate}} so we can resolve this.\n\nRegards,\nAlex`,
  },
];
