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
    level: 'mid', id: 'use-effect', title: 'useEffect とデータ取得', pillar: '副作用', file: 'UserCard.jsx',
    tag: 'レンダーは UI を<b>計算する</b>だけです。fetch のように外の世界とやり取りする処理は、画面が描かれた後に<b>エフェクト</b>で動き、その<b>クリーンアップ</b>が遅くて古い応答の上書きを防ぎます。',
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
      I('treact-m-ue-pl', 20, 20, '更新ごと:', { cls: 'label hidden' }) +
      ['render', 'commit', 'effect', 'cleanup'].map(function (t, k) {
        return I(UE_PH[k], 130 + k * 120, 12, (k + 1) + ' · ' + t, { cls: 'chip gray hidden' });
      }).join('') +
      I('treact-m-ue-scr', 20, 62, '<div class="hd">画面</div><div class="treact-m-scr" id="treact-m-ue-st">–</div>', { w: 230, cls: 'card gray hidden' }) +
      I('treact-m-ue-cmp', 280, 62, '<div class="hd">UserCard</div>' + fld('userId', 'treact-m-ue-uid') + fld('user', 'treact-m-ue-usr') +
        fld('error', 'treact-m-ue-err') + fld('ignore', 'treact-m-ue-ign'), { w: 270, cls: 'card blue hidden' }) +
      I('treact-m-ue-srv', 566, 62, '<div class="hd">server</div>', { w: 216, h: 168, cls: 'card gray hidden' }) +
      ueReq(0) + ueReq(1) + ueReq(2) +
      I('treact-m-ue-tl', 20, 244, '<div class="treact-m-tlh">#7 をクリックし、100 ms 後に #8 · 時間 →</div>' + ueBar(0) + ueBar(1),
        { w: 760, cls: 'treact-m-tl hidden' }) +
      noteBox('treact-m-ue-n', 20, 330, 760) +
      moral('treact-m-ue-moral', 398, 'レンダーは計算、エフェクトは外部と同期、クリーンアップは古い実行を止める'),
    steps: [
      { line: [0, 1, 2, 16, 17, 18], say: 'まず React が<b>レンダー</b>します。<code>UserCard</code> を呼び、JSX を受け取ります。レンダーは純粋でなければならないので、ここでは fetch しません。まだユーザーがいないので <b>Loading…</b> を返します。', run: function (a) {
        ueDraw(a, { ph: ['blue', 'gray', 'gray', 'gray'], scr: ['読み込み中...', 'gray'], uid: 7, user: 'null', err: 'null', ign: '–',
          note: ['blue', 'レンダー = 関数を呼び、JSX を比べること。まだ何も画面に届いていません。'] });
      }, wait: 3400 },
      { line: [17], say: '次に React が<b>コミット</b>します。変更を DOM に書き込み、ブラウザが「読み込み中…」を描きます。ユーザーはすぐに何かを目にできます。', run: function (a) {
        ueDraw(a, { ph: ['green', 'blue', 'gray', 'gray'], scr: ['読み込み中...', 'blue'], uid: 7, user: 'null', err: 'null', ign: '–',
          note: ['blue', 'コミット = 実際の DOM を更新すること。エフェクトはこの後まで待つので、最初の描画を邪魔しません。'] });
        a.flash('treact-m-ue-scr');
      }, wait: 3200 },
      { line: [3, 4, 7], say: 'ここで<b>エフェクト</b>が動きます。ユーザー 7 へのリクエストを始め、自分専用の <code>ignore</code> フラグを <b>false</b> で作ります。', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'blue', 'gray'], scr: ['読み込み中...', 'blue'], uid: 7, user: 'null', err: 'null', ign: '#7 false',
          req: [['待機中', 'amber']], note: ['amber', 'エフェクトは外の世界への橋渡しです: ネットワーク、タイマー、購読、DOM。'] });
        a.send('treact-m-ue-cmp', 'treact-m-ue-r0', 'GET 7');
      }, wait: 3200 },
      { line: [8, 9, 10, 12], say: '<b>' + UE_REQ[0][2] + ' ms</b> 後に応答が届きます。<code>setUser(data)</code> が保存すると<b>新しいレンダーとコミット</b>が起こり、画面にはこう表示されます: ' + UE_USERS[7] + '.', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'gray', 'gray'], scr: [UE_USERS[7], 'green'], uid: 7, user: ueName(7), err: 'null', ign: '#7 false',
          req: [[UE_REQ[0][3] + ' · ' + UE_REQ[0][2] + ' ms', 'green']], note: ['green', 'setState → レンダー → コミット。エフェクトは再実行されません(次のステップを参照)。'] });
        a.send('treact-m-ue-r0', 'treact-m-ue-cmp', '200', 'ok');
        a.flash('treact-m-ue-scr');
      }, wait: 3400 },
      { line: [15], say: 'レンダーのたびに React は<b>依存配列</b>を比べます。前は <code>[7]</code>、今も <code>[7]</code>。変化がないので、エフェクトは<b>スキップ</b>されます。無限ループにはなりません。', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'gray', 'gray'], scr: [UE_USERS[7], 'green'], uid: 7, user: ueName(7), err: 'null', ign: '#7 false',
          req: [[UE_REQ[0][3] + ' · ' + UE_REQ[0][2] + ' ms', 'green']],
          note: ['blue', '<code>[userId]</code>: userId が変わったときだけ再実行。配列なし = レンダーのたび。<code>[]</code> = 最初の 1 回だけ。'] });
      }, wait: 3600 },
      { line: [14, 15, 4, 5, 7], say: 'ユーザーが <b>8</b> を開きます。依存値が変わったので、React はまず古いエフェクトの<b>クリーンアップ</b>を実行し(#7 ignore = true)、その後、新しいエフェクトがリクエスト #8 を始めます。', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'blue', 'amber'], scr: ['読み込み中...', 'blue'], uid: 8, user: 'null', err: 'null', ign: '#7 true · #8 false',
          req: [[UE_REQ[0][3] + ' · ' + UE_REQ[0][2] + ' ms', 'gray'], ['待機中', 'amber']],
          note: ['amber', 'エフェクトの実行ごとに専用の <code>ignore</code> 変数があります。クリーンアップが切り替えるのは古いものだけです。'] });
        a.send('treact-m-ue-cmp', 'treact-m-ue-r1', 'GET 8');
      }, wait: 3600 },
      { line: [12], say: 'なぜ大事か: ユーザーが 7 をクリックし、 ' + UE_REQ[1][1] + ' ms 後に 8 をクリックすると、#8 は <b>' + UE_END[1] + ' ms</b> で戻りますが、遅い #7 は <b>' + UE_END[0] + ' ms</b> に届きます。フラグがなければ、#7 が画面を上書きしてしまいます。', run: function (a) {
        ueDraw(a, { ph: ['', '', '', ''], scr: [UE_USERS[7] + ' ✗', 'red'], uid: 8, user: ueName(7), err: 'null', ign: 'フラグなし', bad: true,
          req: [[UE_REQ[0][3] + ' · ' + UE_END[0] + ' ms', 'red'], [UE_REQ[1][3] + ' · ' + UE_END[1] + ' ms', 'green']], tl: true,
          note: ['red', '<b>競合状態</b>(レースコンディション)です。画面の表示は ' + UE_USERS[7] + ' ですが、userId は 8 です。最後に頼んだ答えではなく、最後に届いた答えが勝ってしまいます。'] });
      }, wait: 4000 },
      { line: [4, 12, 14], say: 'クリーンアップがあれば、リクエスト #7 は完了しても <code>ignore === true</code> を見て何もしません。画面に残るのは <b>' + UE_USERS[8] + '</b>.', run: function (a) {
        ueDraw(a, { ph: ['', '', '', ''], scr: [UE_USERS[8], 'green'], uid: 8, user: ueName(8), err: 'null', ign: '#7 true · #8 false',
          req: [['無視', 'gray'], [UE_REQ[1][3] + ' · ' + UE_END[1] + ' ms', 'green']], tl: true,
          note: ['green', '<code>AbortController</code> でも同じように直せます。クリーンアップで <code>controller.abort()</code> を呼ぶと、古いリクエストそのものを取り消せます。'] });
      }, wait: 3800 },
      { line: [9, 13, 16], say: 'リクエストは失敗もします。ユーザー 9 では <b>' + UE_REQ[2][3] + '</b> が返ります。throw すると <code>catch</code> がエラーを保存し、コンポーネントは <code>role="alert"</code> 付きのメッセージを表示します。', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'green', 'gray'], scr: ['読み込めませんでした', 'red'], uid: 9, user: 'null', err: 'Error: ' + UE_REQ[2][3], ign: '#9 false',
          req: [null, null, [UE_REQ[2][3] + ' · ' + UE_REQ[2][2] + ' ms', 'red']],
          note: ['amber', 'fetch には表示すべき結果が 3 つあります: <b>読み込み中</b>、<b>データ</b>、<b>エラー</b>。<code>fetch</code> は 500 では reject しないので、<code>res.ok</code> を確認します。'] });
      }, wait: 3800 },
      { line: [3, 14, 15], say: 'レンダーは計算し、エフェクトは外部とやり取りし、依存配列が再実行のタイミングを決め、クリーンアップが古い実行を止めます。', run: function (a) {
        ueDraw(a, { ph: ['green', 'green', 'green', 'green'], scr: [UE_USERS[8], 'green'], uid: 8, user: ueName(8), err: 'null', ign: '#8 false',
          req: [['無視', 'gray'], [UE_REQ[1][3] + ' · ' + UE_END[1] + ' ms', 'green']], moral: true });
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
    a.text('treact-m-fl-bt', o.err ? '予約(無効)' : '予約');
    paint(a, FL_ALL, on);
  };

  S.push({
    level: 'mid', id: 'forms-lifting', title: 'フォームと state のリフトアップ', pillar: '状態', file: 'BookingPage.jsx',
    tag: '2 つのコンポーネントが<b>同じ</b>データを必要とするなら、state を最も近い共通の親へ移します。<b>データは下へ</b> props として流れ、<b>イベントは上へ</b>コールバックとして流れます。制御された入力欄は常に state のとおりに表示されます。',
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
      I('treact-m-fl-l0', 30, 128, '自前の state: seats = ' + FL_SEATS, { cls: 'chip red hidden' }) +
      I('treact-m-fl-l1', 520, 128, '自前の state: seats = 1', { cls: 'chip red hidden' }) +
      I('treact-m-fl-wl0', 60, 132, 'props ↓', { cls: 'chip blue hidden' }) +
      I('treact-m-fl-wl1', 640, 132, 'props ↓', { cls: 'chip blue hidden' }) +
      I('treact-m-fl-wl2', 330, 146, 'イベント ↑', { cls: 'chip amber hidden' }) +
      I('treact-m-fl-form', 20, 176, '<div class="hd">GuestForm</div>' +
        '<div class="treact-m-frow"><span class="treact-m-in"><i>name</i><b id="treact-m-fl-nm">&nbsp;</b></span>' +
        '<span class="treact-m-in treact-m-in-s"><i>seats</i><b id="treact-m-fl-se">–</b></span></div>' +
        '<div class="treact-m-frow"><span class="treact-m-err" id="treact-m-fl-er">名前は必須です</span>' +
        '<span class="treact-m-btn green" id="treact-m-fl-bt">予約</span></div>', { w: 380, cls: 'card blue hidden' }) +
      I('treact-m-fl-sum', 440, 176, '<div class="hd">Summary</div><div class="treact-m-sum" id="treact-m-fl-sv">–</div>' +
        '<div class="treact-m-sp" id="treact-m-fl-sp">–</div>', { w: 340, cls: 'card green hidden' }) +
      noteBox('treact-m-fl-n', 20, 316, 760) +
      moral('treact-m-fl-moral', 398, 'state の持ち主は 1 つだけ: データは下へ、イベントは上へ'),
    steps: [
      { line: [1, 2], say: '予約ページです。フォームで席数を選び、サマリーが料金を表示します。それぞれが<b>自分の</b>席数 state を持つと、ずれてしまいます。フォームは ' + FL_SEATS + '、サマリーはまだ 1 のままです。', run: function (a) {
        flDraw(a, { local: true, pname: '', pseats: 1, name: '', seats: FL_SEATS, sumSeats: 1, err: true,
          note: ['red', '同じ事実のコピーが 2 つ = 真実が 2 つ。兄弟コンポーネントは互いの state を読めません。'] });
      }, wait: 3600 },
      { line: [0, 1, 2], say: '最も近い共通の親 <code>BookingPage</code> へ <b>state をリフトアップ</b>します。これで <code>seats</code> も <code>name</code> も 1 つだけになります。', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: 1, name: '', seats: 1, sumSeats: 1, err: true,
          note: ['purple', '子は自分の state を持たなくなり、親に「制御される」コンポーネントになります。'] });
        a.flash('treact-m-fl-par');
      }, wait: 3400 },
      { line: [5, 6, 7], say: '<b>データは下へ流れます</b>。親が値を props として両方の子に渡すので、どちらも同じ <b>1</b> を表示します。', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: 1, name: '', seats: 1, sumSeats: 1, err: true, wires: [0, 1], labels: [0, 1],
          note: ['blue', 'props は子にとって読み取り専用です。変えたいときは、子が親に頼む必要があります。'] });
      }, wait: 3200 },
      { line: [17, 18, 6], say: 'ユーザーが <b>' + FL_SEATS + '</b> と入力します。入力欄は<b>制御された</b>コンポーネントで、値は props から来るので <code>onSeatsChange(' + FL_SEATS + ')</code> を呼び、イベントが<b>上へ</b>流れます。', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: FL_SEATS, name: '', seats: 1, sumSeats: 1, err: true, wires: [0, 1, 2], labels: [0, 1, 2],
          note: ['amber', '<code>value={seats}</code> + <code>onChange</code>: 画面は state を表示し、キー入力はすべて state を通ります。'] });
        a.send('treact-m-fl-form', 'treact-m-fl-par', 'onSeatsChange(' + FL_SEATS + ')');
      }, wait: 3600 },
      { line: [2, 7, 26], say: '<code>setSeats</code> が親を再レンダーし、両方の子が新しい props を受け取ります: ' + FL_SEATS + ' × ' + comma(FL_PRICE) + ' = <b>' + comma(FL_TOTAL) + '</b> 円。もう食い違うことはありません。', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: FL_SEATS, name: '', seats: FL_SEATS, sumSeats: FL_SEATS, err: true, wires: [0, 1, 2], labels: [0, 1, 2],
          note: ['green', '合計はレンダー中に<b>導出</b>します(<code>seats * price</code>)。別の state には持ちません。'] });
        a.flash('treact-m-fl-sv', 'changed');
      }, wait: 3400 },
      { line: [13, 19, 20], say: '<b>バリデーション</b>も導出です。名前が空なので <code>error</code> は「名前は必須です」になり、ボタンは無効になります。余計な state もエフェクトも不要です。', run: function (a) {
        flDraw(a, { lifted: true, pname: '', pseats: FL_SEATS, name: '', seats: FL_SEATS, sumSeats: FL_SEATS, err: true, wires: [0, 1, 2], labels: [0, 1, 2],
          note: ['red', 'メッセージは入力欄のそばに出します。実際のフォームでは <code>aria-describedby</code> でも結び付けます。'] });
        a.flash('treact-m-fl-er');
      }, wait: 3400 },
      { line: [16, 6, 1], say: '「' + FL_NAME + '」と入力すると <code>onNameChange</code> が上へ送られ、親が保存します。次のレンダーでエラーが消え、<b>予約</b>ボタンが押せるようになります。', run: function (a) {
        flDraw(a, { lifted: true, pname: FL_NAME, pseats: FL_SEATS, name: FL_NAME, seats: FL_SEATS, sumSeats: FL_SEATS, err: false, wires: [0, 1, 2], labels: [0, 1, 2],
          note: ['green', '席数と同じ流れです: イベントは上へ、state が変わり、props は下へ。'] });
        a.send('treact-m-fl-form', 'treact-m-fl-par', "onNameChange('" + FL_NAME + "')");
      }, wait: 3400 },
      { line: [15], say: '送信時、<code>e.preventDefault()</code> がブラウザによるページ全体の再読み込みを止めます。そして state にある値で <code>book(\'' + FL_NAME + '\', ' + FL_SEATS + ')</code> を呼びます。', run: function (a) {
        flDraw(a, { lifted: true, pname: FL_NAME, pseats: FL_SEATS, name: FL_NAME, seats: FL_SEATS, sumSeats: FL_SEATS, err: false, wires: [0, 1], labels: [0, 1],
          note: ['blue', 'サーバーでも必ず検証します。クライアントの検証はユーザーを助けるもので、データを守るものではありません。'] });
        a.flash('treact-m-fl-bt');
      }, wait: 3400 },
      { line: [0, 5, 6, 7], say: 'state ごとに持ち主を<b>1 つ</b>にします。できるだけ低い位置に、でも必要な全員に届く高さに置きます。', run: function (a) {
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
    level: 'mid', id: 'custom-hooks', title: 'カスタムフック', pillar: '再利用', file: 'useLocalStorage.js',
    tag: '<b>カスタムフック</b>とは、名前が <code>use</code> で始まり、ほかのフックを呼ぶ関数です。共有するのは<b>ロジック</b>で、state ではありません。呼び出したコンポーネントはそれぞれ<b>自分の</b>コピーを持ちます。',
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
      I('treact-m-ch-sl', 20, 186, '<div class="hd">フックのスロット · ThemeToggle</div><div class="treact-m-slot"><b>#0</b> useState</div>' +
        '<div class="treact-m-slot"><b>#1</b> useEffect</div>', { w: 244, cls: 'card blue hidden' }) +
      I('treact-m-ch-bk', 536, 186, '<div class="hd">if (open) useLocalStorage</div><div class="treact-m-slot"><b>#0</b> useState → useEffect?</div>' +
        '<div class="treact-m-slot"><b>#1</b> useEffect → なし</div>', { w: 244, cls: 'card red hidden' }) +
      noteBox('treact-m-ch-n', 20, 316, 760) +
      moral('treact-m-ch-moral', 398, 'カスタムフックはロジックを共有し、state は共有しない: 呼び出しごとに独立'),
    steps: [
      { line: [11, 17], say: '2 つのコンポーネントが、どちらも設定を <code>localStorage</code> に保存しています。それぞれ同じ <b>' + CH_COPY + ' 行</b>の <code>useState</code> + <code>useEffect</code> をコピーしているので、片方で直したバグがもう片方に残ります。', run: function (a) {
        chDraw(a, { hook: false, theme: 'light', font: CH_FONT0, note: ['amber', '重複したフックのロジック: ' + CH_COPY + ' + ' + CH_COPY + ' = ' + (CH_COPY * 2) + ' 行を、常にそろえておく必要があります。'] });
      }, wait: 3400 },
      { line: [0, 8, 9, 12, 18], say: '共通部分を <code>useLocalStorage(key, initial)</code> に<b>抽出</b>します。<code>useState</code> と同じペアを返すので、各コンポーネントは 1 行になります。', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT0, note: ['purple', 'カスタムフックは、フックを呼ぶただの関数です。<code>use</code> という接頭辞があると、React のリンターがチェックしてくれます。'] });
        a.flash('treact-m-ch-h');
      }, wait: 3400 },
      { line: [1, 2, 3, 4], say: '最初のレンダーで、<b>遅延初期化</b>がストレージを一度だけ読みます。“theme” は以前に <b>' + CH_SAVED + '</b> で保存されていました。“font” はないので、開始値は <b>' + CH_FONT0 + '</b>.', run: function (a) {
        chDraw(a, { hook: true, theme: CH_SAVED, font: CH_FONT0, store: [CH_SAVED, CH_FONT0], note: ['blue', '<code>useState(() =&gt; ...)</code> の関数は最初のレンダーでしか実行されません。最初のコミットの後、エフェクトが両方の値を保存するので、font も保存されます。'] });
      }, wait: 3600 },
      { line: [19, 5, 6, 7], say: 'フォントのボタンをクリック: <code>setSize(' + CH_FONT0 + ' + ' + CH_STEP + ')</code>。値は <b>' + CH_FONT1 + '</b> になり、コミットの後でフックのエフェクトがストレージに書き込みます。', run: function (a) {
        chDraw(a, { hook: true, theme: CH_SAVED, font: CH_FONT1, store: [CH_SAVED, CH_FONT1], note: ['green', 'エフェクトは <code>[key, value]</code> に依存するので、どちらかが変わったときだけ書き込みます。'] });
        a.flash('treact-m-ch-sf', 'changed');
      }, wait: 3400 },
      { line: [12, 13, 14, 18], say: 'テーマを <b>light</b> に切り替えます。フォントは <b>' + CH_FONT1 + 'px</b> のままです。フックの呼び出しごとに<b>独自の</b> state があるからです。フックが共有するのはコードで、データではありません。', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT1, store: ['light', CH_FONT1], note: ['purple', 'コンポーネント間でデータを<b>共有</b>するには、リフトアップするか context を使います。カスタムフックだけでは共有できません。'] });
        a.flash('treact-m-ch-tv', 'changed');
      }, wait: 3600 },
      { line: [1, 5, 12], say: 'どの state がどれか、React はどう見分けるのでしょう? コンポーネントごとにフックを<b>呼び出し順</b>で記録しています。ThemeToggle ではスロット #0 がフックの useState、#1 が useEffect です。', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT1, store: ['light', CH_FONT1], slots: 'ok',
          note: ['blue', '名前ではなく位置だけ。順番はレンダーのたびに同じでなければなりません。'] });
      }, wait: 3600 },
      { line: [22, 23, 24, 26], say: '<code>if</code> の中でフックを呼ぶと、レンダーごとに順番が変わることがあります。スロットがずれ、React は間違った state を読むか、エラーを投げます。これが<b>ルール 1</b> です。', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT1, store: ['light', CH_FONT1], slots: 'bad',
          note: ['red', '直し方: フックは毎回呼び、条件はフックの<b>中に</b>入れます。早期 return はすべてのフックの後にします。'] });
      }, wait: 3800 },
      { line: [25, 0], say: 'ルール 2: フックはコンポーネントかほかのフックからだけ呼びます。<code>useSomething</code> という名前にすると、<b>eslint-plugin-react-hooks</b> のリンターが両方のルールをチェックできます。', run: function (a) {
        chDraw(a, { hook: true, theme: 'light', font: CH_FONT1, store: ['light', CH_FONT1], slots: 'ok',
          note: ['amber', 'フックを呼ばないヘルパーは、<code>use</code> を付けない普通の関数にします。'] });
      }, wait: 3600 },
      { line: [0, 8, 12, 18], say: '繰り返すフックのロジックはカスタムフックに抽出し、ルールを守り、呼び出しはそれぞれ独立していることを覚えておきましょう。', run: function (a) {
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
    level: 'mid', id: 'context', title: 'Context', pillar: '共有', file: 'ThemeContext.jsx',
    tag: '<b>Context</b> を使うと、親が下にある<b>どの</b>コンポーネントにも値を届けられます。途中のすべての階層に props を渡す必要はありません。値を読むコンポーネントは、値が変わると再レンダーされます。',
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
      I('treact-m-cx-ctx', 20, 8, '<div class="hd">ThemeContext</div><div class="field"><i>既定値</i><b>\'light\'</b></div>', { w: 190, cls: 'card purple hidden' }) +
      I('treact-m-cx-tip', 630, 96, '<div class="treact-m-nh"><b>Tooltip</b></div><div class="treact-m-ns">外側: \'light\'</div>', { w: 155, cls: 'card treact-m-node amber hidden' }) +
      I('treact-m-cx-d0', 412, 70, 'theme ↓', { cls: 'chip amber hidden' }) +
      I('treact-m-cx-d1', 412, 154, 'theme ↓', { cls: 'chip amber hidden' }) +
      noteBox('treact-m-cx-n', 20, 352, 760) +
      moral('treact-m-cx-moral', 398, 'Context は途中の階層を飛ばす: 多くのコンポーネントが使う値に'),
    steps: [
      { line: [2, 3, 20, 25], say: 'テーマは <code>App</code> にありますが、それを必要とする <b>Avatar</b> と <b>SaveButton</b> は 3 階層下にあります。', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', '–'), tones: ['purple', 'gray', 'gray', 'blue', 'blue'] });
      }, wait: 3200 },
      { line: [6, 13, 17], say: 'props だけだと、Layout と Sidebar は使わない <code>theme</code> を受け取って渡す必要があります。これが<b>プロップのバケツリレー</b>(prop drilling)です。値を運ぶだけのコンポーネントが ' + CX_DRILL + ' つあります。', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', 'theme を渡すだけ'), tones: ['purple', 'amber', 'amber', 'blue', 'blue'], drill: true,
          note: ['amber', '新しい props を足すたびに、途中の全階層に手を入れることになります。1〜2 階層なら問題なし、5 階層ならつらい。'] });
      }, wait: 3600 },
      { line: [0], say: '<code>createContext(\'light\')</code> で context オブジェクトを作ります。引数は<b>既定値</b>で、上に provider がないときだけ使われます。', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', '–'), tones: ['purple', 'gray', 'gray', 'blue', 'blue'], ctx: true,
          note: ['purple', '1 回だけ、専用のモジュールで作って export します。'] });
      }, wait: 3200 },
      { line: [5, 8], say: '<code>App</code> はツリーを <code>&lt;ThemeContext value={theme}&gt;</code> で包みます。これで中のすべてが現在のテーマを読めます(React 19 より前は <code>ThemeContext.Provider</code> と書きました)。', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', '–'), tones: ['purple', 'gray', 'gray', 'blue', 'blue'], ctx: true, reg: true });
      }, wait: 3600 },
      { line: [21, 26], say: 'Avatar と SaveButton は <code>useContext(ThemeContext)</code> を呼び、最も近い provider から <b>light</b> を受け取ります。Layout と Sidebar はもうテーマを知りません。', run: function (a) {
        cxDraw(a, { theme: 'light', rc: CX_RC0, sub: cxSub('light', '–'), tones: ['purple', 'gray', 'gray', 'green', 'green'], ctx: true, reg: true, cw: true,
          note: ['green', '読み取りは provider から、必要なコンポーネントへ直接届きます。'] });
      }, wait: 3400 },
      { line: [7, 3, 12], say: '<b>Dark</b> をクリック。App が新しい値で再レンダーされます。Layout は <code>memo</code> で包まれていて props が変わっていないので<b>スキップ</b>され、Sidebar もスキップされます。', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: [CX_RC1[0], CX_RC1[1], CX_RC1[2], CX_RC0[3], CX_RC0[4]], sub: cxSub('dark', 'スキップ'), tones: ['purple', 'gray', 'gray', 'green', 'green'],
          dim: [1, 2], ctx: true, reg: true, cw: true, note: ['gray', 'ここまでのレンダー回数: App ×' + CX_RC1[0] + ', Layout ×' + CX_RC1[1] + ', Sidebar ×' + CX_RC1[2] + '.'] });
        a.flash('treact-m-cx-0');
      }, wait: 3600 },
      { line: [21, 22, 26, 27], say: 'それでも 2 つの利用側は更新されます。値が変わると、React はその context を<b>読む</b>コンポーネントをすべて再レンダーします。スキップされた親の下でも同じです。合計 ' + (sum(CX_RC1) - sum(CX_RC0)) + ' 回のレンダーです。', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: CX_RC1, sub: cxSub('dark', 'スキップ'), tones: ['purple', 'gray', 'gray', 'red', 'red'],
          dim: [1, 2], ctx: true, reg: true, cw: true, note: ['blue', 'レンダー回数: App ×' + CX_RC1[0] + ', Layout ×' + CX_RC1[1] + ', Sidebar ×' + CX_RC1[2] + ', Avatar ×' + CX_RC1[3] + ', SaveButton ×' + CX_RC1[4] + '.'] });
        a.flash('treact-m-cx-3 treact-m-cx-4');
      }, wait: 3800 },
      { line: [30], say: 'どの provider の<b>外</b>にもあるコンポーネント(この Tooltip など)は、既定値の <b>light</b> を受け取ります。間違った既定値は「なぜかずっと light」というよくあるバグの原因です。', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: CX_RC1, sub: cxSub('dark', 'スキップ'), tones: ['purple', 'gray', 'gray', 'red', 'red'], ctx: true, reg: true, cw: true, tip: true,
          note: ['amber', 'ヒント: 既定値を <code>null</code> にし、<code>useTheme()</code> フックで、ないときにエラーを投げます。'] });
      }, wait: 3600 },
      { line: [31, 32], say: '落とし穴: <code>{{ theme, setTheme }}</code> を渡すと、App がレンダーするたびに<b>新しいオブジェクト</b>ができ、利用側が毎回すべて再レンダーされます。値はメモ化しましょう。', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: CX_RC1, sub: cxSub('dark', 'スキップ'), tones: ['purple', 'gray', 'gray', 'red', 'red'], ctx: true, reg: true, cw: true,
          note: ['red', 'Context は、多くのコンポーネントが読み、めったに変わらない値に使います: テーマ、ログイン中のユーザー、言語。まずは普通の props や <code>children</code> を試しましょう。'] });
      }, wait: 4000 },
      { line: [0, 5, 21], say: 'context を作り、上のほうで値を提供し、必要な場所で読み、値は安定させておきましょう。', run: function (a) {
        cxDraw(a, { theme: 'dark', rc: CX_RC1, sub: cxSub('dark', 'スキップ'), tones: ['purple', 'gray', 'gray', 'green', 'green'], ctx: true, reg: true, cw: true, moral: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'use-effect': {
      facts: [
        ['エフェクト', 'React のコミット後に動き、コンポーネントを React の外にあるものと同期させるコード。'],
        ['依存配列', 'エフェクトが読む値の一覧。どれかが変わると(<code>Object.is</code> で比較)React はエフェクトを再実行します。'],
        ['クリーンアップ', 'エフェクトが返す関数。次にエフェクトが動く前と、コンポーネントがアンマウントされるときに実行されます。'],
        ['Strict Mode', '開発中、React はマウント → アンマウント → 再マウントを行うので、クリーンアップの書き忘れに早く気づけます。']
      ],
      pitfalls: [
        '依存配列に値を入れ忘れると、エフェクトは古い値を使い続けます(古いクロージャ)。',
        '依存値でもある state を条件なしにセットすると、レンダーが無限ループします。',
        'props や state から計算できるものにエフェクトを使うこと。レンダー中に計算しましょう。',
        '<code>res.ok</code> を確認しないこと: <code>fetch</code> が reject するのはネットワークエラーのときだけで、404 や 500 では reject しません。'
      ],
      uses: [
        'URL の id が変わったときのデータ取得(大きなアプリでは TanStack Query などのライブラリや、フレームワークの loader が代わりにやってくれます)。',
        'WebSocket、ブラウザのイベント、外部ウィジェットの購読と、クリーンアップでの購読解除。'
      ],
      interview: [
        { q: 'エフェクトはいつ動き、そのクリーンアップはいつ動きますか?', a: 'React がレンダーを画面にコミットした後です。クリーンアップは、新しい依存値でエフェクトが再実行される前と、コンポーネントのアンマウント時に 1 回動きます。' },
        { q: 'エフェクトでデータを取得するとき、競合状態をどう防ぎますか?', a: '実行ごとに <code>ignore</code> フラグを持たせてクリーンアップで true にするか、クリーンアップで <code>AbortController</code> を使ってリクエストを中断します。こうすると古い応答が state をセットできません。' }
      ]
    },
    'forms-lifting': {
      facts: [
        ['制御された入力', '<code>value</code> が state から来て、<code>onChange</code> を通してだけ変わる入力欄。'],
        ['state のリフトアップ', 'state を、それを必要とするコンポーネントの最も近い共通の親へ移すこと。'],
        ['信頼できる唯一の情報源', '各 state の持ち主はちょうど 1 つ。ほかは props として受け取ります。'],
        ['導出値', '別に保存せず、レンダー中に state から計算するもの(合計、エラーメッセージなど)。']
      ],
      pitfalls: [
        'props をローカル state にコピーすること: コピーは親の変更に追従しなくなります。',
        '入力欄を <code>value={undefined}</code> から文字列に切り替えること: React が「非制御から制御への切り替え」を警告します。',
        '送信時に <code>e.preventDefault()</code> を忘れること: ブラウザがページを再読み込みします。',
        'エラーメッセージを専用の state に入れてエフェクトで同期すること。導出すれば済みます。'
      ],
      uses: [
        'カート、フォーム、注文サマリーがすべて同じ数量を読むチェックアウトページ。',
        'サイドバーのフィルターが、隣の結果一覧を動かす画面。'
      ],
      interview: [
        { q: '兄弟コンポーネント 2 つが同じ値を必要としています。どうしますか?', a: 'state を最も近い共通の親へリフトアップし、値を props で下に渡し、子が親に変更を頼めるようにコールバックも渡します。' },
        { q: '制御された入力と非制御の入力、どちらを使いますか?', a: '変更のたびに値が必要なとき(検証、整形、ほかのコンポーネントが反応する)は制御された入力。簡単なフォームなら非制御(<code>defaultValue</code> で、送信時やフォームアクションで読む)でも十分です。' }
      ]
    },
    'custom-hooks': {
      facts: [
        ['カスタムフック', '<code>useSomething</code> という名前で、ほかのフックを呼び、呼び出し側が必要なものを返す関数。'],
        ['フックのルール', 'フックはコンポーネントとカスタムフックのトップレベルでだけ呼び、条件・ループ・コールバックの中では呼ばない。'],
        ['遅延初期化', '<code>useState(() =&gt; ...)</code>: 関数は最初のレンダーでだけ実行されます。'],
        ['独立した state', 'カスタムフックの呼び出しごとに専用の state があり、同じフックを呼ぶ 2 つのコンポーネントは何も共有しません。']
      ],
      pitfalls: [
        '同じフックを呼ぶ 2 つのコンポーネントがデータを共有すると思い込むこと。共有されません。',
        'フックを呼ばない普通のヘルパーに <code>useX</code> という名前を付けること。読む人もリンターも混乱します。',
        '早期 <code>return</code> の後でフックを呼ぶこと: レンダーごとにフックの順番が変わります。',
        '呼び出しのたびに新しいオブジェクトや関数を返すこと。呼び出し側の <code>memo</code> やエフェクトの依存配列が効かなくなります。'
      ],
      uses: [
        '共有の hooks フォルダーにある <code>useLocalStorage</code>、<code>useDebounce</code>、<code>useMediaQuery</code>、<code>useOnlineStatus</code>。',
        'データソースを包み、fetch のロジックを繰り返さずに <code>useUser(id)</code> と書けるようにする。'
      ],
      interview: [
        { q: 'カスタムフックとは何で、なぜ使うのですか?', a: '<code>use</code> で始まり、ほかのフックを呼ぶ関数です。複数のコンポーネントが状態を持つロジックを再利用でき、state はそれぞれが別々に持ちます。' },
        { q: 'なぜフックを <code>if</code> の中で呼んではいけないのですか?', a: 'React はコンポーネント内のフックを呼び出し順で見分けます。条件があるとレンダーごとに順番が変わり、間違ったスロットから state を読んでしまいます。' }
      ]
    },
    'context': {
      facts: [
        ['createContext(default)', 'context オブジェクトを作ります。既定値は、上に provider がないときだけ使われます。'],
        ['Provider', 'React 19 では <code>&lt;Ctx value={...}&gt;</code>(以前は <code>&lt;Ctx.Provider&gt;</code>)。コンポーネントの上で最も近いものが使われます。'],
        ['useContext(Ctx)', '現在の値を読み、変更を購読します。React 19 には条件付きで呼べる <code>use(Ctx)</code> もあります。'],
        ['プロップのバケツリレー', 'より深いコンポーネントに届けるためだけに、使わないコンポーネントにも props を通すこと。']
      ],
      pitfalls: [
        'レンダーごとに新しいオブジェクトを <code>value</code> に渡すと、利用側がすべて再レンダーされます。<code>useMemo</code> で包みましょう。',
        '頻繁に変わる state(マウス位置、テキスト入力)を、多くのコンポーネントが読む context に入れること。',
        '何でも入った巨大な context を 1 つ作ること。分割すれば、変更で再レンダーされるのは関係する読み手だけになります。',
        'provider を忘れて、気づかないうちに既定値を受け取ること。'
      ],
      uses: [
        'アプリ全体のテーマ、ログイン中のユーザー、言語、機能フラグ。',
        '自分の子パーツと state を共有する複合コンポーネント(Tabs、Accordion)。'
      ],
      interview: [
        { q: 'props ではなく context を使うのはどんなときですか?', a: '深さの違う多くのコンポーネントが、同じで、めったに変わらない値を必要とするときです。1〜2 階層なら、普通の props か JSX を <code>children</code> として渡すほうが簡単です。' },
        { q: 'memo で包まれた親がレンダーをスキップしました。その下の context の利用側は更新されますか?', a: 'はい。provider の値が変わると、React はその context を読むコンポーネントをすべて再レンダーします。途中の親がスキップされていても同じです。' }
      ]
    }
  });
})();
