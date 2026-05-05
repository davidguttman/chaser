import { useMemo, useState } from 'react';
import {
  clients as seedClients,
  demoToday,
  emailTemplates,
  invoices as seedInvoices,
  reminderSteps,
  type ChaseStyle,
  type Client,
  type Invoice,
  type ReminderStepId,
} from './data/chaser';
import { Dashboard } from './components/Dashboard';
import { InvoiceDetail } from './components/InvoiceDetail';
import { NewInvoiceScreen } from './components/NewInvoiceScreen';
import { NotFoundScreen } from './components/NotFoundScreen';
import {
  avatarHues,
  createReminderTimeline,
  getInitialReminderStatus,
  getNextInvoiceNumber,
  makeDemoEmail,
  makeUniqueClientId,
  type NewInvoiceDraft,
} from './lib/invoiceCreation';
import { enrichInvoices, getActionableReminder, getOverdueCount, getOwedTotal } from './utils/invoices';

type Route = { screen: 'dashboard' } | { screen: 'detail'; invoiceId: string } | { screen: 'new-invoice' };

export default function App() {
  const [route, setRoute] = useState<Route>({ screen: 'dashboard' });
  const [clientState, setClientState] = useState(seedClients);
  const [invoiceState, setInvoiceState] = useState(seedInvoices);
  const [styleByClient, setStyleByClient] = useState<Record<string, ChaseStyle>>(() =>
    Object.fromEntries(seedClients.map((client) => [client.id, client.chaseStyle])),
  );
  const [pausedByInvoice, setPausedByInvoice] = useState<Record<string, boolean>>({});
  const [selectedReminderByInvoice, setSelectedReminderByInvoice] = useState<Record<string, ReminderStepId>>({});
  const [paidMoment, setPaidMoment] = useState<{ clientName: string; amountCents: number }>();
  const [createdInvoiceId, setCreatedInvoiceId] = useState<string>();

  const demoClients = useMemo(
    () => clientState.map((client) => ({ ...client, chaseStyle: styleByClient[client.id] ?? client.chaseStyle })),
    [clientState, styleByClient],
  );
  const enrichedInvoices = useMemo(
    () => enrichInvoices(invoiceState, demoClients, emailTemplates, demoToday),
    [demoClients, invoiceState],
  );
  const activeInvoices = useMemo(
    () => enrichedInvoices.filter((item) => item.status !== 'Paid'),
    [enrichedInvoices],
  );
  const owedTotal = getOwedTotal(invoiceState);
  const overdueCount = getOverdueCount(invoiceState, demoToday);
  const selectedItem = route.screen === 'detail'
    ? enrichedInvoices.find((item) => item.invoice.id === route.invoiceId)
    : undefined;

  const showDashboard = () => {
    setCreatedInvoiceId(undefined);
    setRoute({ screen: 'dashboard' });
  };

  const openInvoice = (invoiceId: string) => {
    setCreatedInvoiceId(undefined);
    setRoute({ screen: 'detail', invoiceId });
  };

  const handleCreateInvoice = (draft: NewInvoiceDraft) => {
    const existingClient = draft.selectedClientId
      ? clientState.find((client) => client.id === draft.selectedClientId)
      : clientState.find((client) => client.name.toLowerCase() === draft.clientName.toLowerCase());
    const clientId = existingClient?.id ?? makeUniqueClientId(draft.clientName, clientState);
    const client: Client = existingClient ?? {
      id: clientId,
      name: draft.clientName,
      email: makeDemoEmail(draft.clientName),
      chaseStyle: draft.chaseStyle,
      avatarHue: avatarHues[clientState.length % avatarHues.length],
    };
    const invoiceNumber = getNextInvoiceNumber(invoiceState);
    const reminders = createReminderTimeline(draft.dueDate);
    const invoice: Invoice = {
      id: `inv-${clientId}-${invoiceNumber.split('-').at(-1)}`,
      clientId,
      invoiceNumber,
      amountCents: draft.amountCents,
      issuedDate: demoToday,
      dueDate: draft.dueDate,
      remindersSent: 0,
      reminderTotal: reminderSteps.length,
      reminderStatus: getInitialReminderStatus(reminders),
      gatedDeliverable: draft.gatedDeliverable,
      reminders,
    };
    const selectedReminder = getActionableReminder(invoice);

    if (!existingClient) setClientState((current) => [...current, client]);
    setStyleByClient((current) => ({ ...current, [clientId]: draft.chaseStyle }));
    setInvoiceState((current) => [...current, invoice]);
    setPaidMoment(undefined);
    setCreatedInvoiceId(invoice.id);
    if (selectedReminder) {
      setSelectedReminderByInvoice((current) => ({ ...current, [invoice.id]: selectedReminder.stepId }));
    }
    setRoute({ screen: 'detail', invoiceId: invoice.id });
  };

  return (
    <main className="app-shell">
      <section className="phone-surface" aria-label="Chaser prototype">
        {route.screen === 'dashboard' ? (
          <Dashboard
            activeInvoices={activeInvoices}
            owedTotal={owedTotal}
            overdueCount={overdueCount}
            paidMoment={paidMoment}
            onOpenInvoice={openInvoice}
            onNewInvoice={() => setRoute({ screen: 'new-invoice' })}
          />
        ) : route.screen === 'new-invoice' ? (
          <NewInvoiceScreen
            clientChoices={demoClients}
            onBack={showDashboard}
            onCreate={handleCreateInvoice}
          />
        ) : selectedItem ? (
          <InvoiceDetail
            item={selectedItem}
            selectedReminderId={selectedReminderByInvoice[selectedItem.invoice.id]}
            paused={pausedByInvoice[selectedItem.invoice.id] ?? false}
            createdRecently={createdInvoiceId === selectedItem.invoice.id}
            onBack={showDashboard}
            onSelectReminder={(reminderId) => setSelectedReminderByInvoice((current) => ({ ...current, [selectedItem.invoice.id]: reminderId }))}
            onSetStyle={(style) => setStyleByClient((current) => ({ ...current, [selectedItem.client.id]: style }))}
            onTogglePaused={() => setPausedByInvoice((current) => ({ ...current, [selectedItem.invoice.id]: !(current[selectedItem.invoice.id] ?? false) }))}
            onMarkPaid={() => {
              setInvoiceState((current) => current.map((invoice) => (
                invoice.id === selectedItem.invoice.id
                  ? { ...invoice, paidDate: invoice.paidDate ?? demoToday, reminderStatus: 'Paid — chasing complete' }
                  : invoice
              )));
              setPaidMoment({ clientName: selectedItem.client.name, amountCents: selectedItem.invoice.amountCents });
              setCreatedInvoiceId(undefined);
              setRoute({ screen: 'dashboard' });
            }}
          />
        ) : (
          <NotFoundScreen onBack={showDashboard} />
        )}
      </section>
    </main>
  );
}
