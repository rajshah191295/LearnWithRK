/* React track: Intermediate lessons (level 'mid'): useEffect & data fetching, forms & lifting state up,
 * custom hooks, context.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (each lesson has a draw() that sets every item from one state
 * object), so jumping lands on the same picture as playback. Every class and id starts with treact-m-
 * (CSS: intermediate.css). All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'treact-m-note gray hidden' }); };
  /* shows exactly the ids in `on` (array) out of `all` */
  var paint = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  /* wires: draw exactly the ids in `on` */
  var wires = function (a, all, on) {
    all.forEach(function (id) { if (on.indexOf(id) < 0) a.rm(id, 'drawn'); else a.add(id, 'drawn'); });
  };
  var fld = function (label, id) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">–</b></div>'; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. useEffect & data fetching ======================= */
  var UE_USERS = { 7: 'Mika Sato', 8: 'Ren Ito' };
  /* request: user id, sent at (ms), takes (ms), HTTP status */
  var UE_REQ = [[7, 0, 900, 200], [8, 100, 300, 200], [9, 0, 200, 500]];
  var UE_END = UE_REQ.map(function (r) { return r[1] + r[2]; });
  var UE_SPAN = 1000;
  if (UE_END.join() !== '900,400,200' || !(UE_END[1] < UE_END[0]) || UE_REQ[1][1] >= UE_END[0] ||
    UE_USERS[UE_REQ[2][0]] !== undefined || UE_REQ[2][3] < 400) throw new Error('use-effect: data');
  var UE_PH = ['treact-m-ue-p0', 'treact-m-ue-p1', 'treact-m-ue-p2', 'treact-m-ue-p3'];
  var UE_ALL = ['treact-m-ue-pl', 'treact-m-ue-scr', 'treact-m-ue-cmp', 'treact-m-ue-srv', 'treact-m-ue-r0', 'treact-m-ue-r1',
    'treact-m-ue-r2', 'treact-m-ue-tl', 'treact-m-ue-n', 'treact-m-ue-moral'].concat(UE_PH);
  var ueBar = function (k) {
    var r = UE_REQ[k];
    return '<div class="treact-m-tlr"><b class="treact-m-tln">#' + r[0] + '</b><span class="treact-m-tlt">' +
      '<i class="' + (k ? 'green' : 'red') + '" style="left:' + (100 * r[1] / UE_SPAN) + '%;width:' + (100 * r[2] / UE_SPAN) + '%"></i></span>' +
      '<b class="treact-m-tlv">' + r[1] + ' → ' + UE_END[k] + ' ms</b></div>';
  };
  var ueReq = function (k) {
    return I('treact-m-ue-r' + k, 576, 108 + k * 40, '<span class="treact-m-rq">GET /users/' + UE_REQ[k][0] + '</span><b id="treact-m-ue-r' + k + 's">–</b>',
      { w: 196, h: 32, cls: 'treact-m-row gray hidden' });
  };
  /* o: ph (4 tones, '' = hidden), scr [html, tone], uid, user, err, ign, req (3 × [text, tone] or null), tl, note [tone, html] */
  var ueDraw = function (a, o) {
    var on = ['treact-m-ue-scr', 'treact-m-ue-cmp', 'treact-m-ue-srv'];
    if (o.ph.join('')) on.push('treact-m-ue-pl');
    o.ph.forEach(function (t, k) { if (t) { on.push(UE_PH[k]); tone(a, UE_PH[k], t); } });
    (o.req || []).forEach(function (r, k) {
      if (!r) return;
      on.push('treact-m-ue-r' + k);
      a.text('treact-m-ue-r' + k + 's', r[0]);
      tone(a, 'treact-m-ue-r' + k, r[1]);
    });
    if (o.tl) on.push('treact-m-ue-tl');
    if (o.note) { on.push('treact-m-ue-n'); tone(a, 'treact-m-ue-n', o.note[0]); a.text('treact-m-ue-nt', o.note[1]); }
    if (o.moral) on.push('treact-m-ue-moral');
    a.text('treact-m-ue-st', o.scr[0]);
    tone(a, 'treact-m-ue-scr', o.scr[1]);
    a.text('treact-m-ue-uid', String(o.uid));
    a.text('treact-m-ue-usr', o.user);
    a.text('treact-m-ue-err', o.err);
    a.text('treact-m-ue-ign', o.ign);
    tone(a, 'treact-m-ue-cmp', o.bad ? 'red' : 'blue');
    paint(a, UE_ALL, on);
  };
  var ueName = function (id) { return '{ name: "' + UE_USERS[id] + '" }'; };

  S.push({
    level: 'mid', id: 'use-effect', title: 'useEffect & Data Fetching', pillar: 'Effects', file: 'UserCard.jsx',
    tag: 'Rendering only <b>calculates</b> the UI. Work that talks to the outside world, like a fetch, runs in an <b>effect</b> after the screen is painted, and its <b>cleanup</b> stops a slow, outdated answer from winning.',
    code: [
      'function UserCard({ userId }) {',
      '  const [user, setUser] = useState(null);',
      '  const [error, setError] = useState(null);',
      '  useEffect(() => {',
      '    let ignore = false;',
      '    setUser(null);',
      '    setError(null);',
      '    fetch(`/api/users/${userId}`)',
      '      .then((res) => {',
      '        if (!res.ok) throw new Error(res.status);',
      '        return res.json();',
      '      })',
      '      .then((data) => { if (!ignore) setUser(data); })',
      '      .catch((err) => { if (!ignore) setError(err); });',
      '    return () => { ignore = true; };   // cleanup',
      '  }, [userId]);                        // dependencies',
      '  if (error) return <p role="alert">Could not load</p>;',
      '  if (!user) return <p>Loading...</p>;',
      '  return <h2>{user.name}</h2>;',
      '}'
    ].join('\n'),
    html: svg() +
      I('treact-m-ue-pl', 20, 20, 'each update:', { cls: 'label hidden' }) +
      ['render', 'commit', 'effect', 'cleanup'].map(function (t, k) {
        return I(UE_PH[k], 130 + k * 120, 12, (k + 1) + ' · ' + t, { cls: 'chip gray hidden' });
      }).join('') +
      I('treact-m-ue-scr', 20, 62, '<div class="hd">screen</div><div class="treact-m-scr" id="treact-m-ue-st">–</div>', { w: 230, cls: 'card gray hidden' }) +
      I('treact-m-ue-cmp', 280, 62, '<div class="hd">UserCard</div>' + fld('userId', 'treact-m-ue-uid') + fld('user', 'treact-m-ue-usr') +
        fld('error', 'treact-m-ue-err') + fld('ignore', 'treact-m-ue-ign'), { w: 270, cls: 'card blue hidden' }) +
      I('treact-m-ue-srv', 566, 62, '<div class="hd">server</div>', { w: 216, h: 168, cls: 'card gray hidden' }) +
      ueReq(0) + ueReq(1) + ueReq(2) +
      I('treact-m-ue-tl', 20, 244, '<div class="treact-m-tlh">user clicks #7, then #8 after 100 ms · time →</div>' + ueBar(0) + ueBar(1),
        { w: 760, cls: 'treact-m-tl hidden' }) +
      noteBox('treact-m-ue-n', 20, 330, 760) +
      moral('treact-m-ue-moral', 398, 'Render calculates; effects sync with the outside; cleanup cancels the old run'),
    steps: [
      { line: [0, 1, 2, 16, 17, 18], say: 'First React <b>renders</b>: it calls <code>UserCard</code> and gets JSX back. Rendering must be pure, so there is no fetch here; with no user yet it returns <b>Loading…</b>.', run: function (a) {
        ueDraw(a, { ph: ['blue', 'gray', 'gray', 'gray'], scr: ['Loading...', 'gray'], uid: 7, user: 'null', err: 'null', ign: '–',
          note: ['blue', 'Render = call the function, compare the JSX. Nothing has reached the screen yet.'] });
      }, wait: 3400 },
      { line: [17], say: 'Then React <b>commits</b>: it writes the changes to the DOM and the browser paints “Loading…”. The user sees something at once.', run: function (a) {
        ueDraw(a, { ph: ['green', 'blue', 'gray', 'gray'], scr: ['Loading...', 'blue'], uid: 7, user: 'null', err: 'null', ign: '–',
          note: ['blue', 'Commit = update the real DOM. Effects wait until after this, so they never block the first paint.'] });
        a.flash('treact-m-ue-scr');
      }, wait: 3200 },
      { line: [3, 4, 7], say: 'Now the <b>effect</b> runs. It starts the request for user 7 and creates its own <code>ignore</code> flag, set to <b>false</b>.', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'blue', 'gray'], scr: ['Loading...', 'blue'], uid: 7, user: 'null', err: 'null', ign: '#7 false',
          req: [['pending', 'amber']], note: ['amber', 'The effect is the bridge to the outside world: network, timers, subscriptions, the DOM.'] });
        a.send('treact-m-ue-cmp', 'treact-m-ue-r0', 'GET 7');
      }, wait: 3200 },
      { line: [8, 9, 10, 12], say: 'After <b>' + UE_REQ[0][2] + ' ms</b> the answer arrives. <code>setUser(data)</code> stores it, which causes a <b>new render and commit</b>: the screen shows ' + UE_USERS[7] + '.', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'gray', 'gray'], scr: [UE_USERS[7], 'green'], uid: 7, user: ueName(7), err: 'null', ign: '#7 false',
          req: [[UE_REQ[0][3] + ' · ' + UE_REQ[0][2] + ' ms', 'green']], note: ['green', 'setState → render → commit. The effect does not run again: see the next step.'] });
        a.send('treact-m-ue-r0', 'treact-m-ue-cmp', '200', 'ok');
        a.flash('treact-m-ue-scr');
      }, wait: 3400 },
      { line: [15], say: 'After every render React compares the <b>dependency array</b>. <code>[7]</code> before, <code>[7]</code> now: nothing changed, so the effect is <b>skipped</b>. No endless loop.', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'gray', 'gray'], scr: [UE_USERS[7], 'green'], uid: 7, user: ueName(7), err: 'null', ign: '#7 false',
          req: [[UE_REQ[0][3] + ' · ' + UE_REQ[0][2] + ' ms', 'green']],
          note: ['blue', '<code>[userId]</code>: run again only when userId changes. No array = after every render. <code>[]</code> = only after the first one.'] });
      }, wait: 3600 },
      { line: [14, 15, 4, 5, 7], say: 'The user opens user <b>8</b>. The dependency changed, so React first runs the old effect’s <b>cleanup</b> (#7 ignore = true), then the new effect starts request #8.', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'blue', 'amber'], scr: ['Loading...', 'blue'], uid: 8, user: 'null', err: 'null', ign: '#7 true · #8 false',
          req: [[UE_REQ[0][3] + ' · ' + UE_REQ[0][2] + ' ms', 'gray'], ['pending', 'amber']],
          note: ['amber', 'Each run of the effect has its own <code>ignore</code> variable. Cleanup flips only the old one.'] });
        a.send('treact-m-ue-cmp', 'treact-m-ue-r1', 'GET 8');
      }, wait: 3600 },
      { line: [12], say: 'Why it matters: if the user clicks 7, then 8 after ' + UE_REQ[1][1] + ' ms, #8 is back at <b>' + UE_END[1] + ' ms</b> but slow #7 lands at <b>' + UE_END[0] + ' ms</b>. Without the flag, #7 would overwrite the screen.', run: function (a) {
        ueDraw(a, { ph: ['', '', '', ''], scr: [UE_USERS[7] + ' ✗', 'red'], uid: 8, user: ueName(7), err: 'null', ign: 'no flag', bad: true,
          req: [[UE_REQ[0][3] + ' · ' + UE_END[0] + ' ms', 'red'], [UE_REQ[1][3] + ' · ' + UE_END[1] + ' ms', 'green']], tl: true,
          note: ['red', 'A <b>race condition</b>: the screen says ' + UE_USERS[7] + ' while userId is 8. The last answer to arrive wins, not the last one asked for.'] });
      }, wait: 4000 },
      { line: [4, 12, 14], say: 'With the cleanup in place, request #7 finishes but sees <code>ignore === true</code> and does nothing. The screen keeps <b>' + UE_USERS[8] + '</b>.', run: function (a) {
        ueDraw(a, { ph: ['', '', '', ''], scr: [UE_USERS[8], 'green'], uid: 8, user: ueName(8), err: 'null', ign: '#7 true · #8 false',
          req: [['ignored', 'gray'], [UE_REQ[1][3] + ' · ' + UE_END[1] + ' ms', 'green']], tl: true,
          note: ['green', 'Same fix with <code>AbortController</code>: <code>controller.abort()</code> in the cleanup cancels the old request itself.'] });
      }, wait: 3800 },
      { line: [9, 13, 16], say: 'Requests also fail. User 9 returns <b>' + UE_REQ[2][3] + '</b>; we throw, <code>catch</code> stores the error, and the component shows a message with <code>role="alert"</code>.', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'green', 'gray'], scr: ['Could not load', 'red'], uid: 9, user: 'null', err: 'Error: ' + UE_REQ[2][3], ign: '#9 false',
          req: [null, null, [UE_REQ[2][3] + ' · ' + UE_REQ[2][2] + ' ms', 'red']],
          note: ['amber', 'Every fetch has three outcomes to show: <b>loading</b>, <b>data</b> and <b>error</b>. <code>fetch</code> does not reject on a 500, so check <code>res.ok</code>.'] });
      }, wait: 3800 },
      { line: [3, 14, 15], say: 'Render calculates, the effect talks to the outside, dependencies decide when it runs again, and cleanup stops the old run.', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'green', 'green'], scr: [UE_USERS[8], 'green'], uid: 8, user: ueName(8), err: 'null', ign: '#8 false',
          req: [['ignored', 'gray'], [UE_REQ[1][3] + ' · ' + UE_END[1] + ' ms', 'green']], moral: true });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Forms & lifting state up ======================= */
  var FL_PRICE = 1800, FL_SEATS = 3, FL_NAME = 'Aiko', FL_MIN = 1, FL_MAX = 6;
  var FL_TOTAL = FL_SEATS * FL_PRICE;
  if (FL_TOTAL !== 5400 || FL_SEATS < FL_MIN || FL_SEATS > FL_MAX || FL_NAME.trim() === '') throw new Error('forms-lifting: data');
  var FL_W = ['treact-m-fl-w0', 'treact-m-fl-w1', 'treact-m-fl-w2'];
  var FL_ALL = ['treact-m-fl-par', 'treact-m-fl-form', 'treact-m-fl-sum', 'treact-m-fl-l0', 'treact-m-fl-l1', 'treact-m-fl-wl0',
    'treact-m-fl-wl1', 'treact-m-fl-wl2', 'treact-m-fl-n', 'treact-m-fl-moral'];
  var flSum = function (s) { return s + ' × ' + comma(FL_PRICE) + ' = <b>' + comma(s * FL_PRICE) + '</b> yen'; };
  /* o: lifted (parent visible), local (own-state chips), name, seats (form), sumSeats, err, wires [], labels [], note, moral */
  var flDraw = function (a, o) {
    var on = ['treact-m-fl-form', 'treact-m-fl-sum'];
    if (o.lifted) on.push('treact-m-fl-par');
    if (o.local) on.push('treact-m-fl-l0', 'treact-m-fl-l1');
    (o.labels || []).forEach(function (k) { on.push('treact-m-fl-wl' + k); });
    if (o.note) { on.push('treact-m-fl-n'); tone(a, 'treact-m-fl-n', o.note[0]); a.text('treact-m-fl-nt', o.note[1]); }
    if (o.moral) on.push('treact-m-fl-moral');
    wires(a, FL_W, (o.wires || []).map(function (k) { return FL_W[k]; }));
    a.text('treact-m-fl-pn', "'" + o.pname + "'");
    a.text('treact-m-fl-ps', String(o.pseats));
    a.text('treact-m-fl-nm', o.name || '&nbsp;');
    a.text('treact-m-fl-se', String(o.seats));
    a.text('treact-m-fl-sv', flSum(o.sumSeats));
    a.text('treact-m-fl-sp', 'seats={' + o.sumSeats + '}');
    var bad = o.sumSeats !== o.seats;
    tone(a, 'treact-m-fl-sum', bad ? 'red' : 'green');
    tone(a, 'treact-m-fl-form', bad ? 'red' : 'blue');
    if (o.err) a.show('treact-m-fl-er'); else a.hide('treact-m-fl-er');
    tone(a, 'treact-m-fl-bt', o.err ? 'gray' : 'green');
    a.text('treact-m-fl-bt', o.err ? 'Book (disabled)' : 'Book');
    paint(a, FL_ALL, on);
  };

  S.push({
    level: 'mid', id: 'forms-lifting', title: 'Forms & Lifting State Up', pillar: 'State', file: 'BookingPage.jsx',
    tag: 'When two components need the <b>same</b> data, move the state up to their closest common parent. <b>Data flows down</b> as props, <b>events flow up</b> as callbacks, and a controlled input always shows what the state says.',
    code: [
      'function BookingPage() {',
      "  const [name, setName] = useState('');",
      '  const [seats, setSeats] = useState(1);',
      '  return (',
      '    <>',
      '      <GuestForm name={name} seats={seats}',
      '        onNameChange={setName} onSeatsChange={setSeats} />',
      '      <Summary seats={seats} price={1800} />',
      '    </>',
      '  );',
      '}',
      '',
      'function GuestForm({ name, seats, onNameChange, onSeatsChange }) {',
      "  const error = name.trim() === '' ? 'Name is required' : null;",
      '  return (',
      '    <form onSubmit={(e) => { e.preventDefault(); book(name, seats); }}>',
      '      <input value={name} onChange={(e) => onNameChange(e.target.value)} />',
      '      <input type="number" min={1} max={6} value={seats}',
      '        onChange={(e) => onSeatsChange(Number(e.target.value))} />',
      '      {error && <p className="error">{error}</p>}',
      '      <button disabled={error !== null}>Book</button>',
      '    </form>',
      '  );',
      '}',
      '',
      'function Summary({ seats, price }) {',
      '  return <p>{seats} x {price} = {seats * price} yen</p>;',
      '}'
    ].join('\n'),
    html: svg(wire(FL_W[0], 'M 340 112 L 220 170') + wire(FL_W[1], 'M 460 112 L 600 170') + wire(FL_W[2], 'M 270 170 L 380 114', { cls: 'treact-m-up' })) +
      I('treact-m-fl-par', 250, 8, '<div class="hd">BookingPage · state</div><div class="field"><i>name</i><b id="treact-m-fl-pn">–</b></div>' +
        '<div class="field"><i>seats</i><b id="treact-m-fl-ps">–</b></div>', { w: 300, cls: 'card purple hidden' }) +
      I('treact-m-fl-l0', 30, 128, 'own state: seats = ' + FL_SEATS, { cls: 'chip red hidden' }) +
      I('treact-m-fl-l1', 520, 128, 'own state: seats = 1', { cls: 'chip red hidden' }) +
      I('treact-m-fl-wl0', 60, 132, 'props ↓', { cls: 'chip blue hidden' }) +
      I('treact-m-fl-wl1', 640, 132, 'props ↓', { cls: 'chip blue hidden' }) +
      I('treact-m-fl-wl2', 330, 146, 'events ↑', { cls: 'chip amber hidden' }) +
      I('treact-m-fl-form', 20, 176, '<div class="hd">GuestForm</div>' +
        '<div class="treact-m-frow"><span class="treact-m-in"><i>name</i><b id="treact-m-fl-nm">&nbsp;</b></span>' +
        '<span class="treact-m-in treact-m-in-s"><i>seats</i><b id="treact-m-fl-se">–</b></span></div>' +
        '<div class="treact-m-frow"><span class="treact-m-err" id="treact-m-fl-er">Name is required</span>' +
        '<span class="treact-m-btn green" id="treact-m-fl-bt">Book</span></div>', { w: 380, cls: 'card blue hidden' }) +
      I('treact-m-fl-sum', 440, 176, '<div class="hd">Summary</div><div class="treact-m-sum" id="treact-m-fl-sv">–</div>' +
        '<div class="treact-m-sp" id="treact-m-fl-sp">–</div>', { w: 340, cls: 'card green hidden' }) +
      noteBox('treact-m-fl-n', 20, 316, 760) +
      moral('treact-m-fl-moral', 398, 'One owner for each piece of state: data down, events up'),
    steps: [
      { line: [1, 2], say: 'A booking page: the form picks the seats and the summary shows the price. If each keeps its <b>own</b> seats state, they drift apart: the form says ' + FL_SEATS + ', the summary still says 1.', run: function (a) {
        flDraw(a, { local: true, pname: '', pseats: 1, name: '', seats: FL_SEATS, sumSeats: 1, err: true,
          note: ['red', 'Two copies of the same fact = two truths. Siblings cannot read each other’s state.'] });
      }, wait: 3600 },
      { line: [0, 1, 2], say: '<b>Lift the state up</b> to the closest common parent, <code>BookingPage</code>. Now there is exactly one <code>seats</code> and one <code>name</code>.', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: 1, name: '', seats: 1, sumSeats: 1, err: true,
          note: ['purple', 'The children lose their own state. They become “controlled” by the parent.'] });
        a.flash('treact-m-fl-par');
      }, wait: 3400 },
      { line: [5, 6, 7], say: '<b>Data flows down</b>: the parent passes the values as props to both children, so both show the same <b>1</b>.', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: 1, name: '', seats: 1, sumSeats: 1, err: true, wires: [0, 1], labels: [0, 1],
          note: ['blue', 'Props are read-only for the child. To change them, the child must ask the parent.'] });
      }, wait: 3200 },
      { line: [17, 18, 6], say: 'The user types <b>' + FL_SEATS + '</b>. The input is <b>controlled</b>: its value comes from props, so it calls <code>onSeatsChange(' + FL_SEATS + ')</code>, and the event flows <b>up</b>.', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: FL_SEATS, name: '', seats: 1, sumSeats: 1, err: true, wires: [0, 1, 2], labels: [0, 1, 2],
          note: ['amber', '<code>value={seats}</code> + <code>onChange</code>: the screen shows the state, and every keystroke goes through the state.'] });
        a.send('treact-m-fl-form', 'treact-m-fl-par', 'onSeatsChange(' + FL_SEATS + ')');
      }, wait: 3600 },
      { line: [2, 7, 26], say: '<code>setSeats</code> re-renders the parent and both children get the new prop: ' + FL_SEATS + ' × ' + comma(FL_PRICE) + ' = <b>' + comma(FL_TOTAL) + '</b> yen. They can no longer disagree.', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: FL_SEATS, name: '', seats: FL_SEATS, sumSeats: FL_SEATS, err: true, wires: [0, 1, 2], labels: [0, 1, 2],
          note: ['green', 'The total is <b>derived</b> during render (<code>seats * price</code>), not kept in another state.'] });
        a.flash('treact-m-fl-sv', 'changed');
      }, wait: 3400 },
      { line: [13, 19, 20], say: '<b>Validation</b> is derived too: the name is empty, so <code>error</code> is “Name is required” and the button is disabled. No extra state, no effect.', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: FL_SEATS, name: '', seats: FL_SEATS, sumSeats: FL_SEATS, err: true, wires: [0, 1, 2], labels: [0, 1, 2],
          note: ['red', 'Show the message next to the field; in a real form also link it with <code>aria-describedby</code>.'] });
        a.flash('treact-m-fl-er');
      }, wait: 3400 },
      { line: [16, 6, 1], say: 'Typing “' + FL_NAME + '” sends <code>onNameChange</code> up, the parent stores it, and on the next render the error is gone and <b>Book</b> is enabled.', run: function (a) {
        flDraw(a, { lifted: true, pname: FL_NAME, pseats: FL_SEATS, name: FL_NAME, seats: FL_SEATS, sumSeats: FL_SEATS, err: false, wires: [0, 1, 2], labels: [0, 1, 2],
          note: ['green', 'Same loop as seats: event up, state changes, props down.'] });
        a.send('treact-m-fl-form', 'treact-m-fl-par', "onNameChange('" + FL_NAME + "')");
      }, wait: 3400 },
      { line: [15], say: 'On submit, <code>e.preventDefault()</code> stops the browser’s full page reload, and we call <code>book(\'' + FL_NAME + '\', ' + FL_SEATS + ')</code> with the values already in state.', run: function (a) {
        flDraw(a, { lifted: true, pname: FL_NAME, pseats: FL_SEATS, name: FL_NAME, seats: FL_SEATS, sumSeats: FL_SEATS, err: false, wires: [0, 1], labels: [0, 1],
          note: ['blue', 'Still check on the server: client validation helps the user, it does not protect the data.'] });
        a.flash('treact-m-fl-bt');
      }, wait: 3400 },
      { line: [0, 5, 6, 7], say: 'Put each piece of state in <b>one</b> owner, as low as possible but high enough for everyone who needs it.', run: function (a) {
        flDraw(a, { lifted: true, pname: FL_NAME, pseats: FL_SEATS, name: FL_NAME, seats: FL_SEATS, sumSeats: FL_SEATS, err: false, wires: [0, 1, 2], labels: [0, 1, 2], moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Custom hooks ======================= */
  var CH_FONT0 = 16, CH_STEP = 2, CH_SAVED = 'dark';
  var CH_FONT1 = CH_FONT0 + CH_STEP;
  var CH_COPY = 8;                               /* lines of storage logic copied into each component */
  if (CH_FONT1 !== 18 || CH_SAVED === 'light' || CH_COPY * 2 !== 16) throw new Error('custom-hooks: data');
  var CH_W = ['treact-m-ch-w0', 'treact-m-ch-w1'];
  var CH_ALL = ['treact-m-ch-t', 'treact-m-ch-f', 'treact-m-ch-h', 'treact-m-ch-s', 'treact-m-ch-sl', 'treact-m-ch-bk', 'treact-m-ch-n', 'treact-m-ch-moral'];
  var chCopy = '<span class="treact-m-tag amber">useState</span><span class="treact-m-tag amber">useEffect</span><span class="treact-m-tag amber">localStorage</span>';
  /* o: hook (extracted), theme, font, store [theme, font], slots ('ok' | 'bad' | ''), note, moral */
  var chDraw = function (a, o) {
    var on = ['treact-m-ch-t', 'treact-m-ch-f'];
    if (o.hook) on.push('treact-m-ch-h');
    if (o.store) on.push('treact-m-ch-s');
    if (o.slots) on.push('treact-m-ch-sl');
    if (o.slots === 'bad') on.push('treact-m-ch-bk');
    if (o.note) { on.push('treact-m-ch-n'); tone(a, 'treact-m-ch-n', o.note[0]); a.text('treact-m-ch-nt', o.note[1]); }
    if (o.moral) on.push('treact-m-ch-moral');
    wires(a, CH_W, o.hook ? CH_W : []);
    a.text('treact-m-ch-tb', o.hook ? "useLocalStorage('theme', 'light')" : chCopy);
    a.text('treact-m-ch-fb', o.hook ? "useLocalStorage('font', 16)" : chCopy);
    tone(a, 'treact-m-ch-t treact-m-ch-f', o.hook ? 'blue' : 'amber');
    a.text('treact-m-ch-tv', "'" + o.theme + "'");
    a.text('treact-m-ch-fv', o.font + 'px');
    if (o.store) {
      a.text('treact-m-ch-st', o.store[0] === null ? 'null' : '"\\"' + o.store[0] + '\\""');
      a.text('treact-m-ch-sf', o.store[1] === null ? 'null' : '"' + o.store[1] + '"');
    }
    paint(a, CH_ALL, on);
  };

  S.push({
    level: 'mid', id: 'custom-hooks', title: 'Custom Hooks', pillar: 'Reuse', file: 'useLocalStorage.js',
    tag: 'A <b>custom hook</b> is a function whose name starts with <code>use</code> and that calls other hooks. It shares <b>logic</b>, not state: every component that calls it gets its <b>own</b> copy.',
    code: [
      'function useLocalStorage(key, initial) {',
      '  const [value, setValue] = useState(() => {',
      '    const saved = localStorage.getItem(key);',
      '    return saved !== null ? JSON.parse(saved) : initial;',
      '  });',
      '  useEffect(() => {',
      '    localStorage.setItem(key, JSON.stringify(value));',
      '  }, [key, value]);',
      '  return [value, setValue];',
      '}',
      '',
      'function ThemeToggle() {',
      "  const [theme, setTheme] = useLocalStorage('theme', 'light');",
      "  const next = theme === 'light' ? 'dark' : 'light';",
      '  return <button onClick={() => setTheme(next)}>{theme}</button>;',
      '}',
      '',
      'function FontPicker() {',
      "  const [size, setSize] = useLocalStorage('font', 16);",
      '  return <button onClick={() => setSize(size + 2)}>{size}px</button>;',
      '}',
      '',
      '// Rules of hooks',
      '// 1. Only call hooks at the top level:',
      '//    never inside if, loops or callbacks.',
      '// 2. Only call them from components or other hooks.',
      '// if (open) useLocalStorage(...)   <- breaks rule 1'
    ].join('\n'),
    html: svg(wire(CH_W[0], 'M 286 80 L 266 80') + wire(CH_W[1], 'M 514 80 L 534 80')) +
      I('treact-m-ch-t', 20, 14, '<div class="hd">ThemeToggle</div><div class="treact-m-body" id="treact-m-ch-tb">–</div>' +
        '<div class="field"><i>theme</i><b id="treact-m-ch-tv">–</b></div>', { w: 244, cls: 'card amber hidden' }) +
      I('treact-m-ch-f', 536, 14, '<div class="hd">FontPicker</div><div class="treact-m-body" id="treact-m-ch-fb">–</div>' +
        '<div class="field"><i>size</i><b id="treact-m-ch-fv">–</b></div>', { w: 244, cls: 'card amber hidden' }) +
      I('treact-m-ch-h', 288, 14, '<div class="hd">useLocalStorage</div><div class="treact-m-ln">useState(() =&gt; read)</div>' +
        '<div class="treact-m-ln">useEffect(() =&gt; write)</div><div class="treact-m-ln">return [value, setValue]</div>', { w: 224, cls: 'card purple hidden' }) +
      I('treact-m-ch-s', 288, 186, '<div class="hd">localStorage</div><div class="field"><i>theme</i><b id="treact-m-ch-st">–</b></div>' +
        '<div class="field"><i>font</i><b id="treact-m-ch-sf">–</b></div>', { w: 224, cls: 'card gray hidden' }) +
      I('treact-m-ch-sl', 20, 186, '<div class="hd">hook slots · ThemeToggle</div><div class="treact-m-slot"><b>#0</b> useState</div>' +
        '<div class="treact-m-slot"><b>#1</b> useEffect</div>', { w: 244, cls: 'card blue hidden' }) +
      I('treact-m-ch-bk', 536, 186, '<div class="hd">if (open) useLocalStorage</div><div class="treact-m-slot"><b>#0</b> useState → useEffect?</div>' +
        '<div class="treact-m-slot"><b>#1</b> useEffect → missing</div>', { w: 244, cls: 'card red hidden' }) +
      noteBox('treact-m-ch-n', 20, 316, 760) +
      moral('treact-m-ch-moral', 398, 'Custom hooks share logic, never state: each call is independent'),
    steps: [
      { line: [11, 17], say: 'Two components both remember a setting in <code>localStorage</code>. Each one copies the same <b>' + CH_COPY + ' lines</b> of <code>useState</code> + <code>useEffect</code>: a bug fixed in one stays in the other.', run: function (a) {
        chDraw(a, { hook: false, theme: 'light', font: CH_FONT0, note: ['amber', 'Duplicated hook logic: ' + CH_COPY + ' + ' + CH_COPY + ' = ' + (CH_COPY * 2) + ' lines that must stay in step.'] });
      }, wait: 3400 },
      { line: [0, 8, 9, 12, 18], say: '<b>Extract</b> the shared part into <code>useLocalStorage(key, initial)</code>. It returns the same pair as <code>useState</code>, so each component shrinks to one line.', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT0, note: ['purple', 'A custom hook is just a function that calls hooks. The <code>use</code> prefix tells React’s linter to check it.'] });
        a.flash('treact-m-ch-h');
      }, wait: 3400 },
      { line: [1, 2, 3, 4], say: 'On the first render the <b>lazy initial state</b> reads storage once. “theme” was saved earlier as <b>' + CH_SAVED + '</b>; “font” is missing, so it starts at <b>' + CH_FONT0 + '</b>.', run: function (a) {
        chDraw(a, { hook: true, theme: CH_SAVED, font: CH_FONT0, store: [CH_SAVED, CH_FONT0], note: ['blue', '<code>useState(() =&gt; ...)</code> runs the function only on the first render. After the first commit the effect saves both values, so font is now stored too.'] });
      }, wait: 3600 },
      { line: [19, 5, 6, 7], say: 'Click the font button: <code>setSize(' + CH_FONT0 + ' + ' + CH_STEP + ')</code>. The value becomes <b>' + CH_FONT1 + '</b>, and the hook’s effect writes it to storage after the commit.', run: function (a) {
        chDraw(a, { hook: true, theme: CH_SAVED, font: CH_FONT1, store: [CH_SAVED, CH_FONT1], note: ['green', 'The effect depends on <code>[key, value]</code>, so it writes only when one of them changes.'] });
        a.flash('treact-m-ch-sf', 'changed');
      }, wait: 3400 },
      { line: [12, 13, 14, 18], say: 'Toggle the theme to <b>light</b>. The font stays <b>' + CH_FONT1 + 'px</b>: each call of the hook has its <b>own</b> state. Hooks share code, not data.', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT1, store: ['light', CH_FONT1], note: ['purple', 'To <b>share</b> data between components, lift it up or use context; a custom hook alone will not do it.'] });
        a.flash('treact-m-ch-tv', 'changed');
      }, wait: 3600 },
      { line: [1, 5, 12], say: 'How does React know which state is which? It stores hooks per component <b>by call order</b>: in ThemeToggle, slot #0 is the hook’s useState, slot #1 its useEffect.', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT1, store: ['light', CH_FONT1], slots: 'ok',
          note: ['blue', 'No names, only positions. The order must be the same on every render.'] });
      }, wait: 3600 },
      { line: [22, 23, 24, 26], say: 'Call a hook inside an <code>if</code> and the order can change between renders: the slots shift, and React reads the wrong state or throws. That is <b>rule 1</b>.', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT1, store: ['light', CH_FONT1], slots: 'bad',
          note: ['red', 'Fix: call the hook every time and put the condition <b>inside</b> it, or return early only after all hooks.'] });
      }, wait: 3800 },
      { line: [25, 0], say: 'Rule 2: call hooks only from components or other hooks. Naming them <code>useSomething</code> lets the <b>eslint-plugin-react-hooks</b> linter check both rules.', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT1, store: ['light', CH_FONT1], slots: 'ok',
          note: ['amber', 'A helper that calls no hooks should be a plain function, without the <code>use</code> prefix.'] });
      }, wait: 3600 },
      { line: [0, 8, 12, 18], say: 'Extract repeated hook logic into a custom hook, keep the rules, and remember: every call is independent.', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT1, store: ['light', CH_FONT1], moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Context ======================= */
  var CX_N = ['App', 'Layout', 'Sidebar', 'Avatar', 'SaveButton'];
  var CX_RC0 = [1, 1, 1, 1, 1], CX_RC1 = [2, 1, 1, 2, 2];   /* render counts before / after theme → dark */
  var CX_USES = [false, false, false, true, true];          /* who actually reads the theme */
  var CX_DRILL = CX_USES.filter(function (u, k) { return !u && k > 0; }).length;
  var sum = function (l) { return l.reduce(function (s, v) { return s + v; }, 0); };
  if (CX_DRILL !== 2 || sum(CX_RC1) - sum(CX_RC0) !== 3 || CX_RC1[1] !== CX_RC0[1]) throw new Error('context: data');
  var CX_POS = [[325, 8], [325, 92], [325, 176], [205, 260], [445, 260]];
  var CX_E = ['treact-m-cx-e0', 'treact-m-cx-e1', 'treact-m-cx-e2', 'treact-m-cx-e3'];
  var CX_C = ['treact-m-cx-c0', 'treact-m-cx-c1'];
  var CX_NODES = CX_N.map(function (n, k) { return 'treact-m-cx-' + k; });
  var CX_ALL = CX_NODES.concat(['treact-m-cx-ctx', 'treact-m-cx-reg', 'treact-m-cx-tip', 'treact-m-cx-d0', 'treact-m-cx-d1', 'treact-m-cx-n', 'treact-m-cx-moral']);
  /* o: theme (App), rc (counts), sub (5 line texts), tones (5), ctx, reg, cw (context wires), drill, tip, note, moral */
  var cxDraw = function (a, o) {
    var on = CX_NODES.slice();
    if (o.ctx) on.push('treact-m-cx-ctx');
    if (o.reg) on.push('treact-m-cx-reg');
    if (o.tip) on.push('treact-m-cx-tip');
    if (o.drill) on.push('treact-m-cx-d0', 'treact-m-cx-d1');
    if (o.note) { on.push('treact-m-cx-n'); tone(a, 'treact-m-cx-n', o.note[0]); a.text('treact-m-cx-nt', o.note[1]); }
    if (o.moral) on.push('treact-m-cx-moral');
    wires(a, CX_E, CX_E);
    wires(a, CX_C, o.cw ? CX_C : []);
    CX_NODES.forEach(function (id, k) {
      a.text(id + 'r', '×' + o.rc[k]);
      a.text(id + 's', o.sub[k]);
      tone(a, id, o.tones[k]);
      if (o.dim && o.dim.indexOf(k) >= 0) a.add(id, 'dim'); else a.rm(id, 'dim');
    });
    a.text('treact-m-cx-rl', '&lt;ThemeContext value={\'' + o.theme + '\'}&gt;');
    paint(a, CX_ALL, on);
  };
  var cxNode = function (k) {
    return I(CX_NODES[k], CX_POS[k][0], CX_POS[k][1], '<div class="treact-m-nh"><b>' + CX_N[k] + '</b><span class="treact-m-rc" id="' + CX_NODES[k] + 'r">×1</span></div>' +
      '<div class="treact-m-ns" id="' + CX_NODES[k] + 's">–</div>', { w: 150, cls: 'card treact-m-node gray hidden' });
  };
  var CX_G = ['gray', 'gray', 'gray', 'gray', 'gray'];
  var cxSub = function (t, mid) { return ['theme: ' + t, mid, mid, 'theme: ' + t, 'theme: ' + t]; };

  S.push({
    level: 'mid', id: 'context', title: 'Context', pillar: 'Sharing', file: 'ThemeContext.jsx',
    tag: '<b>Context</b> lets a parent provide a value to <b>any</b> component below it, without passing props through every level. Components that read it re-render when the value changes.',
    code: [
      "const ThemeContext = createContext('light');",
      '',
      'function App() {',
      "  const [theme, setTheme] = useState('light');",
      '  return (',
      '    <ThemeContext value={theme}>',
      '      <Layout />',
      "      <button onClick={() => setTheme('dark')}>Dark</button>",
      '    </ThemeContext>',
      '  );',
      '}',
      '',
      'const Layout = memo(function Layout() {',
      '  return <Sidebar />;',
      '});',
      '',
      'function Sidebar() {',
      '  return <nav><Avatar /><SaveButton /></nav>;',
      '}',
      '',
      'function Avatar() {',
      '  const theme = useContext(ThemeContext);',
      '  return <img className={theme} src="/me.png" alt="Profile" />;',
      '}',
      '',
      'function SaveButton() {',
      '  const theme = useContext(ThemeContext);',
      '  return <button className={theme}>Save</button>;',
      '}',
      '',
      '// Outside any provider, useContext returns the default',
      '// Pitfall: value={{ theme, setTheme }} is a new object',
      '// on every render. Wrap it in useMemo.'
    ].join('\n'),
    html: svg(wire(CX_E[0], 'M 400 70 L 400 90', { marker: 'none' }) + wire(CX_E[1], 'M 400 154 L 400 174', { marker: 'none' }) +
        wire(CX_E[2], 'M 372 238 L 300 258', { marker: 'none' }) + wire(CX_E[3], 'M 428 238 L 500 258', { marker: 'none' }) +
        wire(CX_C[0], 'M 323 40 C 160 40, 140 290, 203 290', { cls: 'treact-m-cw' }) + wire(CX_C[1], 'M 477 40 C 640 40, 660 290, 597 290', { cls: 'treact-m-cw' })) +
      I('treact-m-cx-reg', 185, 84, '<span class="region-l" id="treact-m-cx-rl">–</span>', { w: 430, h: 262, cls: 'region hidden' }) +
      CX_NODES.map(function (id, k) { return cxNode(k); }).join('') +
      I('treact-m-cx-ctx', 20, 8, '<div class="hd">ThemeContext</div><div class="field"><i>default</i><b>\'light\'</b></div>', { w: 190, cls: 'card purple hidden' }) +
      I('treact-m-cx-tip', 630, 96, '<div class="treact-m-nh"><b>Tooltip</b></div><div class="treact-m-ns">outside: \'light\'</div>', { w: 155, cls: 'card treact-m-node amber hidden' }) +
      I('treact-m-cx-d0', 412, 70, 'theme ↓', { cls: 'chip amber hidden' }) +
      I('treact-m-cx-d1', 412, 154, 'theme ↓', { cls: 'chip amber hidden' }) +
      noteBox('treact-m-cx-n', 20, 352, 760) +
      moral('treact-m-cx-moral', 398, 'Context skips the levels in between; use it for values many components need'),
    steps: [
      { line: [2, 3, 20, 25], say: 'The theme lives in <code>App</code>, but the components that need it, <b>Avatar</b> and <b>SaveButton</b>, are three levels down.', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', '–'), tones: ['purple', 'gray', 'gray', 'blue', 'blue'] });
      }, wait: 3200 },
      { line: [6, 13, 17], say: 'With props only, Layout and Sidebar must accept <code>theme</code> and pass it on, even though they never use it. That is <b>prop drilling</b>: ' + CX_DRILL + ' components just carrying the value.', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', 'passes theme on'), tones: ['purple', 'amber', 'amber', 'blue', 'blue'], drill: true,
          note: ['amber', 'Every new prop touches every level in between. Fine for 1–2 levels; painful for 5.'] });
      }, wait: 3600 },
      { line: [0], say: '<code>createContext(\'light\')</code> makes a context object. Its argument is the <b>default</b>, used only when no provider is above.', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', '–'), tones: ['purple', 'gray', 'gray', 'blue', 'blue'], ctx: true,
          note: ['purple', 'Create it once, in its own module, and export it.'] });
      }, wait: 3200 },
      { line: [5, 8], say: '<code>App</code> wraps its tree in <code>&lt;ThemeContext value={theme}&gt;</code>. Everything inside can now read the current theme. (Before React 19 this was written <code>ThemeContext.Provider</code>.)', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', '–'), tones: ['purple', 'gray', 'gray', 'blue', 'blue'], ctx: true, reg: true });
      }, wait: 3600 },
      { line: [21, 26], say: 'Avatar and SaveButton call <code>useContext(ThemeContext)</code> and get <b>light</b> from the nearest provider. Layout and Sidebar no longer know about the theme.', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', '–'), tones: ['purple', 'gray', 'gray', 'green', 'green'], ctx: true, reg: true, cw: true,
          note: ['green', 'The read jumps straight from the provider to the component that needs it.'] });
      }, wait: 3400 },
      { line: [7, 3, 12], say: 'Click <b>Dark</b>. App re-renders with a new value. Layout is wrapped in <code>memo</code> and its props did not change, so it is <b>skipped</b>, and so is Sidebar.', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: [CX_RC1[0], CX_RC1[1], CX_RC1[2], CX_RC0[3], CX_RC0[4]], sub: cxSub('dark', 'skipped'), tones: ['purple', 'gray', 'gray', 'green', 'green'],
          dim: [1, 2], ctx: true, reg: true, cw: true, note: ['gray', 'Renders so far: App ×' + CX_RC1[0] + ', Layout ×' + CX_RC1[1] + ', Sidebar ×' + CX_RC1[2] + '.'] });
        a.flash('treact-m-cx-0');
      }, wait: 3600 },
      { line: [21, 22, 26, 27], say: 'Yet both consumers still update: React re-renders every component that <b>reads</b> the context when its value changes, even below a skipped parent. ' + (sum(CX_RC1) - sum(CX_RC0)) + ' renders in total.', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: CX_RC1, sub: cxSub('dark', 'skipped'), tones: ['purple', 'gray', 'gray', 'red', 'red'],
          dim: [1, 2], ctx: true, reg: true, cw: true, note: ['blue', 'Renders: App ×' + CX_RC1[0] + ', Layout ×' + CX_RC1[1] + ', Sidebar ×' + CX_RC1[2] + ', Avatar ×' + CX_RC1[3] + ', SaveButton ×' + CX_RC1[4] + '.'] });
        a.flash('treact-m-cx-3 treact-m-cx-4');
      }, wait: 3800 },
      { line: [30], say: 'A component <b>outside</b> every provider, like this Tooltip, gets the default <b>light</b>. A wrong default is a common “why is it always light?” bug.', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: CX_RC1, sub: cxSub('dark', 'skipped'), tones: ['purple', 'gray', 'gray', 'red', 'red'], ctx: true, reg: true, cw: true, tip: true,
          note: ['amber', 'Tip: make the default <code>null</code> and throw in a <code>useTheme()</code> hook when it is missing.'] });
      }, wait: 3600 },
      { line: [31, 32], say: 'Pitfall: passing <code>{{ theme, setTheme }}</code> creates a <b>new object</b> on every App render, so every consumer re-renders every time. Memoise the value.', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: CX_RC1, sub: cxSub('dark', 'skipped'), tones: ['purple', 'gray', 'gray', 'red', 'red'], ctx: true, reg: true, cw: true,
          note: ['red', 'Use context for values many components read and that change rarely: theme, signed-in user, language. Try plain props or <code>children</code> first.'] });
      }, wait: 4000 },
      { line: [0, 5, 21], say: 'Create a context, provide a value high up, read it where you need it, and keep the value stable.', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: CX_RC1, sub: cxSub('dark', 'skipped'), tones: ['purple', 'gray', 'gray', 'green', 'green'], ctx: true, reg: true, cw: true, moral: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'use-effect': {
      facts: [
        ['Effect', 'Code that runs after React commits, to sync the component with something outside React.'],
        ['Dependency array', 'The values the effect reads. React re-runs the effect when any of them changed (compared with <code>Object.is</code>).'],
        ['Cleanup', 'The function the effect returns. Runs before the next run of the effect and when the component unmounts.'],
        ['Strict Mode', 'In development React mounts, unmounts and mounts again, so a missing cleanup shows up early.']
      ],
      pitfalls: [
        'Leaving a value out of the dependency array: the effect keeps using an old value (a stale closure).',
        'Setting state that is also a dependency without a condition: an endless render loop.',
        'Using an effect to compute something from props or state; calculate it during render instead.',
        'Not checking <code>res.ok</code>: <code>fetch</code> only rejects on network errors, not on 404 or 500.'
      ],
      uses: [
        'Fetching data when an id in the URL changes (in larger apps, a library such as TanStack Query or the framework’s loader does this for you).',
        'Subscribing to a WebSocket, a browser event or a third-party widget, and unsubscribing in the cleanup.'
      ],
      interview: [
        { q: 'When does an effect run, and when does its cleanup run?', a: 'After React commits a render to the screen. The cleanup runs before the effect runs again with new dependencies, and once when the component unmounts.' },
        { q: 'How do you avoid a race condition when fetching in an effect?', a: 'Give each run an <code>ignore</code> flag that the cleanup sets to true, or abort the request with an <code>AbortController</code> in the cleanup, so an outdated response cannot set state.' }
      ]
    },
    'forms-lifting': {
      facts: [
        ['Controlled input', 'An input whose <code>value</code> comes from state and changes only through <code>onChange</code>.'],
        ['Lifting state up', 'Moving state to the closest common parent of the components that need it.'],
        ['Single source of truth', 'Each piece of state has exactly one owner; everyone else gets it as props.'],
        ['Derived value', 'Something calculated during render from state (a total, an error message) instead of stored separately.']
      ],
      pitfalls: [
        'Copying a prop into local state: the copy stops following the parent.',
        'Switching an input from <code>value={undefined}</code> to a string: React warns about uncontrolled to controlled.',
        'Forgetting <code>e.preventDefault()</code> on submit: the browser reloads the page.',
        'Keeping the error message in its own state and syncing it with an effect, instead of deriving it.'
      ],
      uses: [
        'A checkout page where the cart, the form and the order summary all read the same quantities.',
        'Filters in a sidebar that drive a results list next to them.'
      ],
      interview: [
        { q: 'Two sibling components need the same value. What do you do?', a: 'Lift the state to their closest common parent, pass the value down as props, and pass a callback down so a child can ask the parent to change it.' },
        { q: 'Controlled or uncontrolled input?', a: 'Controlled when you need the value on every change (validation, formatting, other components react to it). Uncontrolled (<code>defaultValue</code>, read on submit or via a form action) is fine for simple forms.' }
      ]
    },
    'custom-hooks': {
      facts: [
        ['Custom hook', 'A function named <code>useSomething</code> that calls other hooks and returns whatever its callers need.'],
        ['Rules of hooks', 'Call hooks only at the top level of components and custom hooks, never in conditions, loops or callbacks.'],
        ['Lazy initial state', '<code>useState(() =&gt; ...)</code>: the function runs only on the first render.'],
        ['Independent state', 'Each call of a custom hook has its own state; two components calling it share nothing.']
      ],
      pitfalls: [
        'Expecting two components that call the same hook to share data; they do not.',
        'Naming a normal helper <code>useX</code> although it calls no hooks; it confuses readers and the linter.',
        'Calling a hook after an early <code>return</code>: the hook order changes between renders.',
        'Returning a new object or function on every call, which breaks <code>memo</code> and effect dependencies in callers.'
      ],
      uses: [
        '<code>useLocalStorage</code>, <code>useDebounce</code>, <code>useMediaQuery</code>, <code>useOnlineStatus</code> in a shared hooks folder.',
        'Wrapping a data source so components can say <code>useUser(id)</code> instead of repeating fetch logic.'
      ],
      interview: [
        { q: 'What is a custom hook and why use one?', a: 'A function starting with <code>use</code> that calls other hooks. It lets several components reuse stateful logic, while each keeps its own state.' },
        { q: 'Why must hooks not be called inside an <code>if</code>?', a: 'React identifies hooks by their call order in a component. A condition can change that order between renders, so state would be read from the wrong slot.' }
      ]
    },
    'context': {
      facts: [
        ['createContext(default)', 'Creates a context object; the default is used only when there is no provider above.'],
        ['Provider', '<code>&lt;Ctx value={...}&gt;</code> in React 19 (<code>&lt;Ctx.Provider&gt;</code> before). The nearest one above a component wins.'],
        ['useContext(Ctx)', 'Reads the current value and subscribes the component to changes. React 19 also has <code>use(Ctx)</code>, which can be called conditionally.'],
        ['Prop drilling', 'Passing a prop through components that do not use it, only to reach a deeper one.']
      ],
      pitfalls: [
        'A new object as <code>value</code> on every render makes all consumers re-render; wrap it in <code>useMemo</code>.',
        'Putting fast-changing state (mouse position, a text field) in a context read by many components.',
        'One giant context for everything; split it so a change re-renders only the readers that care.',
        'Forgetting the provider and silently getting the default value.'
      ],
      uses: [
        'Theme, signed-in user, language and feature flags for a whole app.',
        'A compound component (Tabs, Accordion) sharing its state with its own child parts.'
      ],
      interview: [
        { q: 'When would you use context instead of props?', a: 'When many components at different depths need the same, rarely changing value. For one or two levels, plain props or passing JSX as <code>children</code> is simpler.' },
        { q: 'A parent wrapped in memo skips rendering. Does a context consumer below it still update?', a: 'Yes. When the provider’s value changes, React re-renders every component that reads that context, even if parents in between were skipped.' }
      ]
    }
  });
})();
