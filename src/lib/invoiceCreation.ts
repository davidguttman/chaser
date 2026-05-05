import {
  demoToday,
  reminderSteps,
  type ChaseStyle,
  type Client,
  type Invoice,
  type InvoiceReminder,
  type ReminderState,
} from '../data/chaser';
import { daysBetween, formatDate } from '../utils/invoices';

export interface NewInvoiceDraft {
  clientName: string;
  selectedClientId?: string;
  amountCents: number;
  dueDate: string;
  chaseStyle: ChaseStyle;
  gatedDeliverable?: string;
}

export const chaseStyles: ChaseStyle[] = ['Subtle', 'Professional', 'Firm'];

export const avatarHues = ['var(--sage)', 'var(--sky)', 'var(--clay)', 'var(--amber)', '#d7c2ef', '#b7d6cc'];

const toIsoDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const addDays = (dateValue: string, days: number) => {
  const [year, month, day] = dateValue.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
};

export const defaultDueDate = addDays(demoToday, 14);

export const getDueDistanceLabel = (dueDate: string) => {
  if (!dueDate) return 'Pick a date';

  const days = daysBetween(demoToday, dueDate);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days > 1) return `${days} days`;

  const overdueDays = Math.abs(days);
  return `${overdueDays} day${overdueDays === 1 ? '' : 's'} overdue`;
};

export const normalizeClientName = (name: string) => name.trim().replace(/\s+/g, ' ');

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'client';

export const makeUniqueClientId = (name: string, existingClients: Client[]) => {
  const base = slugify(name);
  let candidate = base;
  let counter = 2;

  while (existingClients.some((client) => client.id === candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return candidate;
};

export const makeDemoEmail = (name: string) => `${slugify(name).replaceAll('-', '.')}@client.example`;

export const parseAmountCents = (value: string) => {
  const trimmed = value.trim();
  const dollarsPattern = /^\$?\s*(?:(?:\d{1,3}(?:,\d{3})+)|\d+)(?:\.\d{1,2})?$/;

  if (!dollarsPattern.test(trimmed)) return 0;

  const numericValue = Number(trimmed.replace(/[$,\s]/g, ''));
  return Number.isFinite(numericValue) ? Math.round(numericValue * 100) : 0;
};

export const getNextInvoiceNumber = (currentInvoices: Invoice[]) => {
  const year = demoToday.slice(0, 4);
  const nextNumber = Math.max(
    0,
    ...currentInvoices.map((invoice) => Number(invoice.invoiceNumber.match(/INV-\d{4}-(\d+)/)?.[1] ?? 0)),
  ) + 1;

  return `INV-${year}-${String(nextNumber).padStart(4, '0')}`;
};

export const createReminderTimeline = (dueDate: string): InvoiceReminder[] => reminderSteps.map((step) => {
  const date = addDays(dueDate, step.offsetDays);
  const daysUntilReminder = daysBetween(demoToday, date);
  const state: ReminderState = daysUntilReminder < 0 ? 'skipped' : daysUntilReminder === 0 ? 'now' : 'future';

  return { stepId: step.id, date, state };
});

export const getInitialReminderStatus = (reminders: InvoiceReminder[]) => {
  const nextReminder = reminders.find((reminder) => reminder.state === 'now' || reminder.state === 'future');
  if (!nextReminder) return 'Reminder sequence ready';

  const step = reminderSteps.find((candidate) => candidate.id === nextReminder.stepId);
  if (nextReminder.state === 'now') return `${step?.label ?? 'Reminder'} ready today`;

  return `${step?.label ?? 'Reminder'} scheduled ${formatDate(nextReminder.date)}`;
};
