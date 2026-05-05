import type { EnrichedInvoice } from '../utils/invoices';

const toneByStatus = {
  'On Track': 'sent',
  'Due Soon': 'due',
  Overdue: 'overdue',
  Paid: 'paid',
} as const;

export function StatusChip({ invoice }: { invoice: EnrichedInvoice }) {
  const label = invoice.status === 'Paid'
    ? invoice.relativeDue.replace('Paid ', 'Paid · ')
    : invoice.relativeDue;

  return (
    <span className={`status-chip status-chip--${toneByStatus[invoice.status]}`}>
      <span className="status-chip__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
