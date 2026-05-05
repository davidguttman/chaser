import { type FormEvent, useState } from 'react';
import type { ChaseStyle, Client } from '../data/chaser';
import { getClientInitials } from '../utils/invoices';
import {
  chaseStyles,
  defaultDueDate,
  getDueDistanceLabel,
  normalizeClientName,
  parseAmountCents,
  type NewInvoiceDraft,
} from '../lib/invoiceCreation';

export function NewInvoiceScreen({
  clientChoices,
  onBack,
  onCreate,
}: {
  clientChoices: Client[];
  onBack: () => void;
  onCreate: (draft: NewInvoiceDraft) => void;
}) {
  const [clientName, setClientName] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string>();
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [chaseStyle, setChaseStyle] = useState<ChaseStyle>('Professional');
  const [gateDeliverables, setGateDeliverables] = useState(false);
  const [deliverable, setDeliverable] = useState('');
  const [showErrors, setShowErrors] = useState(false);

  const normalizedClientName = normalizeClientName(clientName);
  const selectedClient = selectedClientId ? clientChoices.find((client) => client.id === selectedClientId) : undefined;
  const amountCents = parseAmountCents(amount);
  const matchingClients = clientChoices
    .filter((client) => client.name.toLowerCase().includes(clientName.trim().toLowerCase()))
    .slice(0, 4);
  const displayedClients = matchingClients.length > 0 ? matchingClients : clientChoices.slice(0, 4);
  const errors = {
    clientName: normalizedClientName ? undefined : 'Add the client name so Chaser knows who to follow up with.',
    amount: amountCents > 0 ? undefined : 'Enter an amount greater than $0.',
    dueDate: dueDate ? undefined : 'Pick a due date for the reminder schedule.',
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleClientNameChange = (value: string) => {
    setClientName(value);
    const exactMatch = clientChoices.find((client) => client.name.toLowerCase() === normalizeClientName(value).toLowerCase());
    setSelectedClientId(exactMatch?.id);
    if (exactMatch) setChaseStyle(exactMatch.chaseStyle);
  };

  const handlePickClient = (client: Client) => {
    setClientName(client.name);
    setSelectedClientId(client.id);
    setChaseStyle(client.chaseStyle);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShowErrors(true);

    if (hasErrors) return;

    onCreate({
      clientName: normalizedClientName,
      selectedClientId,
      amountCents,
      dueDate,
      chaseStyle,
      gatedDeliverable: gateDeliverables ? deliverable.trim() || 'Deliverables gated until paid' : undefined,
    });
  };

  return (
    <>
      <header className="topbar detail-topbar">
        <button type="button" className="icon-button" aria-label="Back to dashboard" onClick={onBack}>
          ←
        </button>
        <div>
          <p className="eyebrow">Speed dial</p>
          <h1>New Invoice</h1>
        </div>
        <button type="button" className="icon-button" aria-label="Help">
          ?
        </button>
      </header>

      <section className="new-invoice-intro grain" aria-label="New invoice introduction">
        <p className="section-kicker">Calm setup</p>
        <h2>Tell Chaser who, how much, and when.</h2>
        <p>We’ll draft the follow-up rhythm before the uncomfortable part ever reaches your desk.</p>
      </section>

      <form className="invoice-form" onSubmit={handleSubmit} noValidate>
        <section className="form-card grain" aria-labelledby="client-field-title">
          <div className="field-group">
            <label id="client-field-title" htmlFor="client-name">Who owes you?</label>
            <input
              id="client-name"
              className="text-input"
              value={clientName}
              autoComplete="off"
              placeholder="Client name or search..."
              aria-invalid={showErrors && Boolean(errors.clientName)}
              aria-describedby={showErrors && errors.clientName ? 'client-name-error' : undefined}
              onChange={(event) => handleClientNameChange(event.target.value)}
            />
            {showErrors && errors.clientName ? <p className="field-error" id="client-name-error">{errors.clientName}</p> : null}
          </div>

          <div className="client-picker" aria-label="Quick-pick existing clients">
            {displayedClients.map((client) => {
              const isSelected = client.id === selectedClientId;

              return (
                <button
                  key={client.id}
                  type="button"
                  className={isSelected ? 'is-selected' : ''}
                  aria-pressed={isSelected}
                  onClick={() => handlePickClient(client)}
                >
                  <span className="mini-avatar" style={{ background: client.avatarHue }} aria-hidden="true">{getClientInitials(client.name)}</span>
                  <span>{client.name}</span>
                </button>
              );
            })}
          </div>

          <p className="helper-copy">
            {selectedClient ? `Using ${selectedClient.email}` : 'New clients get a safe demo email like client@client.example.'}
          </p>
        </section>

        <section className="form-card grain" aria-labelledby="amount-field-title">
          <div className="field-group">
            <label id="amount-field-title" htmlFor="invoice-amount">How much?</label>
            <div className="money-field">
              <span aria-hidden="true">$</span>
              <input
                id="invoice-amount"
                value={amount}
                inputMode="decimal"
                placeholder="1,200.00"
                aria-label="Invoice amount in dollars"
                aria-invalid={showErrors && Boolean(errors.amount)}
                aria-describedby={showErrors && errors.amount ? 'invoice-amount-error' : undefined}
                onChange={(event) => setAmount(event.target.value)}
              />
            </div>
            {showErrors && errors.amount ? <p className="field-error" id="invoice-amount-error">{errors.amount}</p> : null}
          </div>
        </section>

        <section className="form-card grain" aria-labelledby="due-date-title">
          <div className="field-group">
            <label id="due-date-title" htmlFor="due-date">When is it due?</label>
            <div className="date-row">
              <input
                id="due-date"
                className="text-input"
                type="date"
                value={dueDate}
                aria-invalid={showErrors && Boolean(errors.dueDate)}
                aria-describedby={showErrors && errors.dueDate ? 'due-date-error' : undefined}
                onChange={(event) => setDueDate(event.target.value)}
              />
              <span className="date-distance">{getDueDistanceLabel(dueDate)}</span>
            </div>
            {showErrors && errors.dueDate ? <p className="field-error" id="due-date-error">{errors.dueDate}</p> : null}
          </div>
        </section>

        <section className="control-card grain" aria-labelledby="new-invoice-style-title">
          <div>
            <p className="section-kicker">Chase style</p>
            <h2 id="new-invoice-style-title">Start with the right tone</h2>
          </div>
          <div className="segmented-picker" role="group" aria-label="Chase style">
            {chaseStyles.map((style) => (
              <button
                key={style}
                type="button"
                className={style === chaseStyle ? 'is-selected' : ''}
                aria-pressed={style === chaseStyle}
                onClick={() => setChaseStyle(style)}
              >
                {style === 'Professional' ? 'Prof.' : style}
              </button>
            ))}
          </div>
        </section>

        <section className="form-card grain gate-card">
          <label className="check-row">
            <input
              type="checkbox"
              checked={gateDeliverables}
              onChange={(event) => setGateDeliverables(event.target.checked)}
            />
            <span>
              <strong>Gate my deliverables</strong>
              <small>Unlock only when paid.</small>
            </span>
          </label>

          {gateDeliverables ? (
            <div className="field-group deliverable-field">
              <label htmlFor="deliverable-link">Deliverable text or link</label>
              <input
                id="deliverable-link"
                className="text-input"
                value={deliverable}
                placeholder="Figma file, final build, Dropbox link..."
                onChange={(event) => setDeliverable(event.target.value)}
              />
            </div>
          ) : null}
        </section>

        <button type="submit" className="primary-cta create-cta">
          <span>Create & Schedule</span>
          <small>Chaser handles the rest</small>
        </button>
      </form>
    </>
  );
}
