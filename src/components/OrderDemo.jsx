import { useEffect, useRef, useState } from 'react';
import { Browser, Database, Invoice, Torn } from './Doodles.jsx';

const items = ['Desk lamp', 'Office chair', 'Filing cabinet'];
const stops = [
  { Pic: Browser, title: 'React app', note: 'sends the request' },
  { Pic: Invoice, title: 'X++ service', note: 'checks it and creates the order' },
  { Pic: Database, title: 'Dynamics 365', note: 'has the sales order' },
];
const PACE = 1100;

export default function OrderDemo() {
  const [item, setItem] = useState(items[1]);
  const [qty, setQty] = useState(4);
  const [step, setStep] = useState(0);
  const [slip, setSlip] = useState(null);
  const count = useRef(1041), timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const running = step > 0 && step < 4;

  function place(e) {
    e.preventDefault();
    if (running) return;
    count.current += 1;
    setSlip({ item, qty, number: `SO-00${count.current}` });
    setStep(1);
    timers.current = [2, 3, 4].map((s) => setTimeout(() => setStep(s), PACE * (s - 1)));
  }

  return (
    <section className="demo" id="demo">
      <Torn seed={41} />
      <div className="wrap">
        <div className="head">
          <h2>Place an order, watch it travel</h2>
          <p className="hand">a tiny version of the integrations I build.{' '}<br />nothing is really sent</p>
        </div>
        <div className="bench">
          <form className="pad" onSubmit={place}>
            <label><span>Item</span>
              <select value={item} onChange={(e) => setItem(e.target.value)}>{items.map((i) => <option key={i}>{i}</option>)}</select>
            </label>
            <div className="qty" role="group" aria-label="Quantity">
              <span>Quantity</span>
              <button type="button" aria-label="One less" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <output>{qty}</output>
              <button type="button" aria-label="One more" onClick={() => setQty(Math.min(99, qty + 1))}>+</button>
            </div>
            <button className="button" aria-disabled={running}>{running ? 'On its way' : step === 4 ? 'Order again' : 'Place order'}</button>
          </form>
          <ol className="route" data-step={step}>
            {stops.map(({ Pic, title, note }, i) => (
              <li key={title} className={step > i ? 'on' : ''}><span className="stop"><Pic /></span><b>{title}</b><small>{note}</small></li>
            ))}
            <li className="packet" aria-hidden="true">{'{ order }'}</li>
          </ol>
          <div className={`printer ${running ? 'busy' : step === 4 ? 'done' : ''}`} aria-live="polite">
            <i className="slot" />
            <div className="paper-out">
              {step === 4 && slip && (
                <div className="receipt" key={slip.number}>
                  <b>{slip.number}</b>
                  <dl>
                    <div><dt>Item</dt><dd>{slip.item}</dd></div>
                    <div><dt>Quantity</dt><dd>{slip.qty}</dd></div>
                    <div><dt>Status</dt><dd>Open order</dd></div>
                  </dl>
                  <i className="bars" />
                </div>
              )}
              {step < 4 && <p className="hand">{running ? 'wait for it…' : 'your sales order prints here'}</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
