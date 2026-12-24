import { useEffect, useRef, useState } from 'react';

const items = [{ id: 'D0011', name: 'Desk lamp' }, { id: 'D0024', name: 'Office chair' }, { id: 'D0037', name: 'Filing cabinet' }];
const DONE = 3, PACE = 1200;

export default function OrderDemo() {
  const [item, setItem] = useState(items[1]);
  const [qty, setQty] = useState(4);
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(0);
  const [order, setOrder] = useState(null);
  const count = useRef(1041), timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const running = step > 0 && step < DONE;
  const go = (n) => { setStep(n); setOpen(n); };
  function place(e) {
    e.preventDefault();
    timers.current.forEach(clearTimeout);
    count.current += 1;
    setOrder({ item, qty, number: `SO-00${count.current}` });
    go(1);
    timers.current = [2, 3].map((n) => setTimeout(() => go(n), PACE * (n - 1)));
  }
  const sent = order ?? { item, qty };
  const steps = [
    { title: 'The web app sends the order', note: 'A React form calls a custom service', body: <pre><code>{`POST /api/services/WebShop/Orders/create

{ "_request": {
    "CustAccount": "US-001",
    "ItemId": "${sent.item.id}",
    "Qty": ${sent.qty} } }`}</code></pre> },
    { title: 'X++ creates the order', note: 'Everything happens inside one transaction', body: <pre><code>{`ttsbegin;
salesTable.initValue();
salesTable.CustAccount = _request.parmCustAccount();
salesTable.initFromCustTable();
salesTable.insert();
this.addLine(salesTable, _request);
ttscommit;`}</code></pre> },
    { title: 'Dynamics 365 has a new sales order', note: 'Ready for the sales team to work on', body: (
      <dl>
        <div><dt>Sales order</dt><dd>{order?.number}</dd></div>
        <div><dt>Line</dt><dd>{sent.qty} × {sent.item.name}</dd></div>
        <div><dt>Status</dt><dd>Open order</dd></div>
      </dl>) },
  ];

  return (
    <section className="demo wrap" id="demo">
      <div className="demo-panel" data-in>
        <div className="demo-copy">
          <h2>See how an integration works</h2>
          <p>Place a sample order and follow it from a web page into Dynamics 365. Nothing is really sent.</p>
          <form onSubmit={place}>
            <label>Item
              <select value={item.id} onChange={(e) => setItem(items.find((i) => i.id === e.target.value))}>
                {items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </label>
            <div className="qty" role="group" aria-label="Quantity">
              <span>Quantity</span>
              <button type="button" aria-label="One less" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <output>{qty}</output>
              <button type="button" aria-label="One more" onClick={() => setQty(Math.min(99, qty + 1))}>+</button>
            </div>
            <button className="button" disabled={running}>{running ? 'Sending…' : 'Place order'}</button>
          </form>
        </div>
        <ol className="steps" aria-live="polite">
          {steps.map((s, i) => {
            const n = i + 1, reached = step >= n;
            return (
              <li key={s.title} className={`${reached ? 'reached' : ''} ${open === n ? 'open' : ''}`}>
                <button disabled={!reached} aria-expanded={open === n} onClick={() => setOpen(open === n ? 0 : n)}><i>{n}</i><span>{s.title}<small>{s.note}</small></span></button>
                <div className="fold" inert={open !== n}><div>{s.body}</div></div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
