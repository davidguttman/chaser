export function NotFoundScreen({ onBack }: { onBack: () => void }) {
  return (
    <>
      <header className="topbar detail-topbar">
        <button type="button" className="icon-button" aria-label="Back to dashboard" onClick={onBack}>
          ←
        </button>
        <div>
          <p className="eyebrow">Not found</p>
          <h1>Invoice unavailable</h1>
        </div>
        <span className="icon-button" aria-hidden="true">!</span>
      </header>

      <section className="placeholder-panel" aria-label="Invoice not found">
        <div>
          <p className="section-kicker">Demo ledger</p>
          <h2>This invoice is not in the current sample ledger.</h2>
          <p>Head back to the dashboard to choose an active invoice.</p>
        </div>
        <button type="button" className="secondary-button" onClick={onBack}>
          Back to dashboard
        </button>
      </section>
    </>
  );
}
