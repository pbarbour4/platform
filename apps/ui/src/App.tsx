import "./App.css";

export function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Raxon Bridge</h1>
        <p>
          Institutional Tokenized Money Market Fund Prototype
        </p>
      </header>

      <section className="card-grid">
        <div className="info-card">
          <h3>Holdings</h3>
          <p>Available: 1,000,000.00</p>
        </div>
        <div className="info-card">
          <h3>Encumbrance</h3>
          <p>Status: Pending Build</p>
        </div>
        <div className="info-card">
          <h3>Mirror Sync</h3>
          <p>Last sync: Not yet configured</p>
        </div>
      </section>
    </div>
  );
}
