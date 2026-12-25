/* Media & Entertainment track: Advanced lessons (level 'adv').
 * Risks, regulation, digital and AI: piracy and forensic watermarks, programmatic ads with consent and
 * privacy rules, and AI recommendations with generative-AI risk controls.
 * The right-hand panel is a NOTES panel; steps find their lines by fixed key with N.at('key').
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. People, companies and figures are fictional examples.
 * CSS: core.css (shared kit classes mde-) and advanced.css (this level's ids mda-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="mde-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral mde-moral hidden' }); };
  var side = function (id) { return I(id, 506, 30, '', { w: 274, cls: 'card gray mde-side hidden' }); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('media-entertainment ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  /* one step: o = { k: [notes keys], say, h: side heading, li: [side lines], on: 'ids', w: 'wire ids', pre(a), fx(a), wait } */
  var scene = function (N, ALL, WALL, sid) {
    return function (o) {
      return {
        line: N.at.apply(null, o.k), say: o.say, wait: o.wait || 3800,
        run: function (a) {
          if (o.pre) o.pre(a);
          a.text(sid, hd(o.h) + o.li.map(li).join(''));
          paint(a, ALL, sid + ' ' + (o.on || ''));
          if (WALL.length) wires(a, WALL, o.w || '');
          if (o.fx) o.fx(a);
        }
      };
    };
  };

  var S = [];

  /* ======================= 1. Piracy, leaks and forensic watermarks ======================= */
  /* screener copies sent before release: [partner, watermark id, tone] (all fictional) */
  var PC = [['Dubbing studio', 'W-1', 'blue'], ['Subtitle vendor', 'W-2', 'blue'], ['Overseas licensee', 'W-3', 'blue'], ['Press screening', 'W-4', 'blue']];
  var PC_LEAK = 2;                                   /* the leaked file decodes to W-3 */
  /* thousand views of pirate copies per hour if nothing is done */
  var PH = [2, 6, 12, 20, 30, 40, 48, 56, 60, 64, 64, 68];
  var PH_MIRROR = 25;                                /* % of views that survive on mirror sites after a takedown */
  var phTotal = function (hour) { return sum(PH.map(function (v, k) { return k < hour ? v : v * PH_MIRROR / 100; })); };
  var PH_NONE = phTotal(PH.length), PH_MAN = phTotal(6), PH_AUTO = phTotal(1);
  var PH_CONV = 10, PH_PRICE = 400;                  /* own assumption: % of pirate views that were lost sales, ¥ per sale */
  var PH_SAVED = (PH_NONE - PH_AUTO) * 1000 * PH_CONV / 100 * PH_PRICE;
  if (PH_NONE !== 470 || PH_MAN !== 200 || PH_AUTO !== 119 || PH_SAVED !== 14040000 || PC[PC_LEAK][1] !== 'W-3') throw new Error('me-piracy: data');
  var pr = notes('me-piracy', [
    ['h1', '# Episode 1 leaks two days early'],
    ['p1', 'Screeners went to four partners'],
    ['p2', 'Each copy carries an invisible watermark'],
    ['p3', 'Leaked file decodes to W-3 → overseas licensee'],
    ['b1', ''],
    ['h2', '# Views of pirate copies (thousand)'],
    ['v1', f('No action: {0}k in 12 hours', PH_NONE)],
    ['v2', f('Takedown after 6 hours: {0}k', PH_MAN)],
    ['v3', f('Automatic takedown after 1 hour: {0}k', PH_AUTO)],
    ['v4', f('Mirrors keep {0}% of views after a takedown', PH_MIRROR)],
    ['b2', ''],
    ['h3', '# Layers of defence'],
    ['d1', 'DRM · watermark · access control · monitoring · legal'],
    ['take', '→ Speed matters most in the first hours']
  ]);
  var PC_B = ids('mda-pr-c', 4), PH_B = ids('mda-pr-h', 12), PD = ['DRM', 'Watermark', 'Access control', 'Monitoring', 'Legal action'], PD_B = ids('mda-pr-d', 5);
  var PR_ALL = PC_B.concat(PH_B, PD_B, ['mda-pr-src', 'mda-pr-leak', 'mda-pr-dec', 'mda-pr-ax', 'mda-pr-tot', 'mda-pr-side', 'mda-pr-moral']);
  var PR_W = ids('mda-pr-w', 4).concat(['mda-pr-wl']);
  var PH_X = 30, PH_BASE = 330, PH_PX = 1.6;
  /* mode: 0 none, else hour of takedown */
  var phPaint = function (a, hour) {
    PH.forEach(function (v, k) {
      var h = Math.round((hour && k >= hour ? v * PH_MIRROR / 100 : v) * PH_PX);
      a.css('mda-pr-h' + k, 'height', Math.max(3, h) + 'px');
      a.css('mda-pr-h' + k, 'top', (PH_BASE - Math.max(3, h)) + 'px');
      tone(a, 'mda-pr-h' + k, hour && k >= hour ? 'gray' : 'red');
    });
    var t = hour === 6 ? PH_MAN : hour === 1 ? PH_AUTO : PH_NONE;
    a.text('mda-pr-tot', hour ? f('Takedown after {0} h → <b>{1}k</b> views (vs {2}k)', hour, t, PH_NONE) : f('No action → <b>{0}k</b> views in 12 hours', PH_NONE));
  };
  var PR_CH = PH_B.join(' ') + ' mda-pr-ax mda-pr-tot';
  var PR_TOP = 'mda-pr-src ' + PC_B.join(' ');
  var prStep = scene(pr, PR_ALL, PR_W, 'mda-pr-side');
  var prMark = function (a, leak) { PC_B.forEach(function (id, k) { tone(a, id, leak && k === PC_LEAK ? 'red' : PC[k][2]); }); };
  S.push({
    level: 'adv', id: 'me-piracy', title: 'Piracy, Leaks and Forensic Watermarks', pillar: 'Risk', file: 'piracy.md',
    tag: 'A leaked episode spreads by the hour. <b>Watermarks</b> find the source; <b>fast takedowns</b> limit the damage.',
    code: pr.code,
    html:
      svg(PC.map(function (r, k) { return wire('mda-pr-w' + k, 'M 80 58 L ' + (16 + k * 120 + 54) + ' 94', {}); }).join('') +
        wire('mda-pr-wl', 'M ' + (16 + PC_LEAK * 120 + 54) + ' 94 L 390 58', {})) +
      I('mda-pr-src', 0, 10, '<b>Master · Episode 1</b><small>release on Friday</small>', { w: 160, h: 48, cls: 'mde-box purple hidden' }) +
      PC.map(function (r, k) { return I('mda-pr-c' + k, 16 + k * 120, 94, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 108, h: 52, cls: 'mde-box blue hidden' }); }).join('') +
      I('mda-pr-leak', 300, 10, '<b>Pirate site</b><small>file appears Wednesday</small>', { w: 180, h: 48, cls: 'mde-box red hidden' }) +
      I('mda-pr-dec', 230, 160, 'Decoded watermark: <b>W-3</b>', { w: 250, cls: 'mde-tag red hidden' }) +
      PH.map(function (v, k) { return I('mda-pr-h' + k, PH_X + k * 36, PH_BASE - 10, '', { w: 28, h: 10, cls: 'mde-bar mde-vbar red hidden' }); }).join('') +
      I('mda-pr-ax', PH_X - 6, PH_BASE, '', { w: 440, h: 2, cls: 'mde-axis hidden' }) +
      I('mda-pr-tot', 0, 344, '', { w: 486, cls: 'mde-tag amber hidden' }) +
      PD.map(function (d, k) { return I('mda-pr-d' + k, k * 98, 176, d, { w: 92, cls: 'mde-tag green hidden' }); }).join('') +
      side('mda-pr-side') +
      moral('mda-pr-moral', 'Find the source, act within the hour, and close the hole'),
    steps: [
      prStep({ k: ['h1', 'p1'], say: 'Before release, Kumo Media sends <b>screener copies</b> of Episode 1 to four partners who need it early: dubbing, subtitles, a licensee and the press.',
        h: 'Pre-release copies', li: ['Every extra copy is an extra place it can leak from.', 'Leaks before release do the most harm: the official version is not out yet.'],
        on: PR_TOP, w: 'mda-pr-w0 mda-pr-w1 mda-pr-w2 mda-pr-w3', pre: function (a) { prMark(a, false); }, wait: 3800 }),
      prStep({ k: ['p2'], say: 'Each copy carries a different invisible <b>forensic watermark</b>: a code hidden in the picture that survives screen recording and re-encoding in most cases.',
        h: 'Forensic watermark', li: ['Not a visible logo: viewers cannot see it.', 'For streams, a session watermark can mark each viewer\'s copy too.'],
        on: PR_TOP, w: 'mda-pr-w0 mda-pr-w1 mda-pr-w2 mda-pr-w3', pre: function (a) { prMark(a, false); }, fx: function (a) { a.flash(PC_B.join(' ')); } }),
      prStep({ k: ['p3'], say: 'On Wednesday the episode appears on a pirate site. The security team decodes the file: watermark <b>W-3</b>, the overseas licensee\'s copy.',
        h: 'Tracing the leak', li: ['The licensee must investigate under its contract\'s security terms.', 'Evidence from the watermark supports legal and contract action.'],
        on: PR_TOP + ' mda-pr-leak mda-pr-dec', w: PR_W.join(' '), pre: function (a) { prMark(a, true); }, fx: function (a) { a.flash('mda-pr-dec'); } }),
      prStep({ k: ['h2', 'v1'], say: f('Meanwhile views grow every hour. With <b>no action</b>, pirate copies reach <b>{0}k views</b> in 12 hours.', PH_NONE),
        h: 'Spread by the hour', li: ['Links are copied to forums, chat groups and mirror sites.', 'The longer a file stays up, the more copies exist.'],
        on: PR_TOP + ' mda-pr-leak ' + PR_CH, w: '', pre: function (a) { prMark(a, true); phPaint(a, 0); } }),
      prStep({ k: ['v2', 'v4'], say: f('A manual <b>takedown notice</b> after 6 hours removes the main file, but mirrors keep about {0}% of views. Total: <b>{1}k</b>.', PH_MIRROR, PH_MAN),
        h: 'Takedown', li: ['A notice asks the site or its host to remove the copy.', 'Many sites comply; some ignore notices, so search and app stores are asked too.'],
        on: PR_TOP + ' mda-pr-leak ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 6); } }),
      prStep({ k: ['v3'], say: f('With <b>automatic detection</b> (fingerprint matching that scans sites around the clock), the takedown goes out after 1 hour: <b>{0}k</b> views.', PH_AUTO),
        h: 'Automated monitoring', li: ['A <b>fingerprint</b> is a compact signature of the video used to find copies.', 'Watermark = who leaked it. Fingerprint = where copies are.'],
        on: PR_TOP + ' mda-pr-leak ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 1); }, fx: function (a) { a.flash('mda-pr-tot'); } }),
      prStep({ k: ['v1', 'v3'], say: f('Kumo\'s own estimate: if {0}% of pirate views were lost ¥{1} sales, acting in 1 hour instead of never saved about <b>¥{2}</b>.', PH_CONV, PH_PRICE, num(PH_SAVED)),
        h: 'Putting a value on it', li: [f('({0}k − {1}k) × {2}% × ¥{3} = ¥{4}.', PH_NONE, PH_AUTO, PH_CONV, PH_PRICE, num(PH_SAVED)), 'Not every pirate viewer would have paid: state the assumption clearly.'],
        on: PR_TOP + ' mda-pr-leak ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 1); } }),
      prStep({ k: ['h3', 'd1'], say: 'No single control is enough. Studios combine <b>layers</b>: DRM, watermarks, strict access to screeners, monitoring and legal action.',
        h: 'Defence in depth', li: ['Fewer pre-release copies, secure screening links that expire, and audit logs.', 'Fast, legal, easy-to-find official releases also reduce piracy.'],
        on: PR_TOP + ' mda-pr-leak ' + PD_B.join(' ') + ' ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 1); } }),
      prStep({ k: ['take'], say: 'The lesson: know <b>where it leaked</b>, act in the <b>first hour</b>, and fix the process that let it out.',
        h: 'Takeaway', li: ['Watermark → source. Fingerprint → copies. Takedown → speed.', 'After the incident, tighten the partner\'s security terms.'],
        on: PR_TOP + ' mda-pr-leak mda-pr-moral ' + PD_B.join(' ') + ' ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 1); }, wait: 4000 })
    ]
  });

  /* ======================= 2. Programmatic ads, consent and privacy ======================= */
  var DSP = ['Buyer A', 'Buyer B', 'Buyer C'];
  var BID_ID = [2400, 2100, 1800], BID_CTX = [1100, 900, 700];   /* CPM bids ¥: with consent (audience data) / contextual only */
  var AD_CONS = 60, AD_FLOOR = 800, AD_FLOOR2 = 1200;            /* consent rate %, floor prices ¥ CPM */
  var win = function (bids, floor) { var m = Math.max.apply(null, bids); return m >= floor ? m : 0; };
  /* revenue per 1,000 ad requests: consented share × winning CPM ÷ 1,000 + the rest */
  var adRev = function (floor) { return (AD_CONS * 10 * win(BID_ID, floor) + (100 - AD_CONS) * 10 * win(BID_CTX, floor)) / 1000; };
  var AD_R1 = adRev(AD_FLOOR), AD_R2 = adRev(AD_FLOOR2);
  if (win(BID_ID, AD_FLOOR) !== 2400 || win(BID_CTX, AD_FLOOR) !== 1100 || win(BID_CTX, AD_FLOOR2) !== 0 || AD_R1 !== 1880 || AD_R2 !== 1440) throw new Error('me-programmatic-ads: data');
  var pa = notes('me-programmatic-ads', [
    ['h1', '# One ad break, one auction'],
    ['a1', 'Player → ad server → SSP sends a bid request'],
    ['a2', 'Request: show, genre, device, region (+ ID if consent)'],
    ['a3', f('Bids ¥{0} / ¥{1} / ¥{2} → highest wins, pays its bid', num(BID_ID[0]), num(BID_ID[1]), num(BID_ID[2]))],
    ['a4', 'Impression logged · frequency cap 3 a day'],
    ['b1', ''],
    ['h2', '# Without consent'],
    ['c1', f('Contextual bids only: ¥{0} / ¥{1} / ¥{2}', num(BID_CTX[0]), BID_CTX[1], BID_CTX[2])],
    ['c2', f('{0}% consent → ¥{1} per 1,000 requests', AD_CONS, num(AD_R1))],
    ['c3', f('Floor ¥{0} → ¥{1}: price up, fill down', num(AD_FLOOR2), num(AD_R2))],
    ['b2', ''],
    ['h3', '# Privacy rules'],
    ['r1', 'Ask clearly · record consent · honour opt-out'],
    ['r2', 'Japan APPI: check before sharing linkable IDs'],
    ['take', '→ First-party data and context keep ads working']
  ]);
  var PA_BOX = [['view', 'Viewer', 'ad break starts', 0, 14, 'green'], ['ssp', 'Ad server + SSP', 'sells the slot', 160, 14, 'purple']];
  var PA_D = ids('mda-pa-d', 3), PA_W = ids('mda-pa-w', 3).concat(['mda-pa-w9']);
  var PA_ALL = ['mda-pa-view', 'mda-pa-ssp', 'mda-pa-req', 'mda-pa-win', 'mda-pa-mix', 'mda-pa-r0', 'mda-pa-r1', 'mda-pa-r2', 'mda-pa-r3', 'mda-pa-side', 'mda-pa-moral'].concat(PA_D);
  var PA_RULE = ['Clear consent, easy to withdraw', 'APPI: confirm consent before a partner links data to a person', 'Kids\' profiles: no personalised ads', 'No targeting on sensitive traits'];
  /* bids shown: 0 none, 1 with consent, 2 contextual; floor */
  var paBids = function (a, mode, floor) {
    var B = mode === 2 ? BID_CTX : BID_ID;
    DSP.forEach(function (d, k) {
      var lost = mode && B[k] < floor;
      a.text('mda-pa-d' + k, '<b>' + d + '</b><small>' + (mode ? '¥' + num(B[k]) + (lost ? ' · below floor' : ' CPM') : 'DSP') + '</small>');
      mark(a, ['mda-pa-d' + k], mode && B[k] === win(B, floor) ? 'mda-pa-d' + k : '', 'mde-on');
      mark(a, ['mda-pa-d' + k], lost ? 'mda-pa-d' + k : '', 'mde-dim');
    });
  };
  var paReq = function (a, cons) {
    a.text('mda-pa-req', hd('Bid request') + li('show: <b>Harbor Lights</b> · genre: drama') + li('device: TV · region: Osaka') +
      li(cons ? 'user ID: <b>a7f3…</b> (consent given)' : 'user ID: <b>none</b> (no consent)'));
    tone(a, 'mda-pa-req', cons ? 'blue' : 'gray');
  };
  var PA_FLOW = 'mda-pa-view mda-pa-ssp mda-pa-req ' + PA_D.join(' ');
  var PA_RULES = 'mda-pa-r0 mda-pa-r1 mda-pa-r2 mda-pa-r3';
  var paStep = scene(pa, PA_ALL, PA_W, 'mda-pa-side');
  S.push({
    level: 'adv', id: 'me-programmatic-ads', title: 'Programmatic Ads, Consent and Privacy', pillar: 'Regulation', file: 'programmatic.md',
    tag: 'Every ad slot is sold in a <b>split-second auction</b>. Consent decides what data the bidders see, and so <b>what the slot is worth</b>.',
    code: pa.code,
    html:
      svg(DSP.map(function (d, k) { return wire('mda-pa-w' + k, 'M 380 46 L 400 ' + (24 + k * 70), {}); }).join('') + wire('mda-pa-w9', 'M 130 44 L 160 44', {})) +
      PA_BOX.map(function (r) { return I('mda-pa-' + r[0], r[3], r[4], '<b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: r[0] === 'ssp' ? 220 : 130, h: 60, cls: 'mde-box ' + r[5] + ' hidden' }); }).join('') +
      DSP.map(function (d, k) { return I('mda-pa-d' + k, 398, k * 70, '', { w: 92, h: 64, cls: 'mde-box amber hidden' }); }).join('') +
      I('mda-pa-req', 0, 90, '', { w: 380, cls: 'card blue hidden' }) +
      I('mda-pa-win', 0, 234, '', { w: 486, cls: 'mde-tag amber hidden' }) +
      I('mda-pa-mix', 0, 276, '', { w: 486, cls: 'mde-tag purple hidden' }) +
      PA_RULE.map(function (r, k) { return I('mda-pa-r' + k, (k % 2) * 246, 318 + Math.floor(k / 2) * 40, r, { w: 240, cls: 'mde-tag green hidden' }); }).join('') +
      side('mda-pa-side') +
      moral('mda-pa-moral', 'Respect consent, and make every slot valuable without it'),
    steps: [
      paStep({ k: ['h1', 'a1'], say: 'A viewer on the free tier reaches an <b>ad break</b>. The ad server asks an <b>SSP</b> (supply-side platform) to sell the slot.',
        h: 'Programmatic selling', li: ['<b>Programmatic</b> = ad slots bought and sold by software, one at a time.', 'Premium slots are also sold in direct deals at a fixed price.'],
        on: 'mda-pa-view mda-pa-ssp', w: 'mda-pa-w9', pre: function (a) { paBids(a, 0, AD_FLOOR); }, wait: 3600 }),
      paStep({ k: ['a2'], say: 'The SSP sends a <b>bid request</b> to buyers\' platforms (<b>DSPs</b>): what is on screen, the device, the region and, if the viewer agreed, an ID.',
        h: 'Bid request', li: ['<b>DSP</b> = demand-side platform, used by advertisers and agencies.', 'The whole auction takes a fraction of a second.'],
        on: PA_FLOW, w: PA_W.join(' '), pre: function (a) { paReq(a, true); paBids(a, 0, AD_FLOOR); } }),
      paStep({ k: ['a3'], say: f('Bidders who know the audience bid high: ¥{0}, ¥{1}, ¥{2} CPM. In a <b>first-price</b> auction the highest bid wins and pays what it bid.', num(BID_ID[0]), num(BID_ID[1]), num(BID_ID[2])),
        h: 'The auction', li: ['Most programmatic auctions today are first-price.', f('A <b>floor price</b> (here ¥{0}) is the lowest bid the seller accepts.', AD_FLOOR)],
        on: PA_FLOW + ' mda-pa-win', w: PA_W.join(' '), pre: function (a) { paReq(a, true); paBids(a, 1, AD_FLOOR); a.text('mda-pa-win', f('With consent: winning bid <b>¥{0}</b> CPM', num(win(BID_ID, AD_FLOOR)))); }, fx: function (a) { a.flash('mda-pa-d0'); } }),
      paStep({ k: ['a4'], say: 'The winning ad plays and the <b>impression</b> is logged. A <b>frequency cap</b> stops the same ad playing more than 3 times a day to this viewer.',
        h: 'After the auction', li: ['Advertisers check delivery with measurement partners.', 'Too-frequent repeats annoy viewers and waste budget.'],
        on: PA_FLOW + ' mda-pa-win', w: PA_W.join(' '), pre: function (a) { paReq(a, true); paBids(a, 1, AD_FLOOR); a.text('mda-pa-win', f('With consent: winning bid <b>¥{0}</b> CPM', num(win(BID_ID, AD_FLOOR)))); }, fx: function (a) { a.send('mda-pa-d0', 'mda-pa-view', 'ad'); } }),
      paStep({ k: ['h2', 'c1'], say: f('Another viewer said <b>no</b> to tracking. The request carries no ID, so buyers bid on <b>context</b> only: the show and genre. Best bid: ¥{0}.', num(BID_CTX[0])),
        h: 'Contextual bids', li: ['Context still has value: a cooking show suits a kitchen brand.', 'But bids are lower without audience data.'],
        on: PA_FLOW + ' mda-pa-win', w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR); a.text('mda-pa-win', f('No consent: winning bid <b>¥{0}</b> CPM', num(win(BID_CTX, AD_FLOOR)))); } }),
      paStep({ k: ['c2'], say: f('With {0}% of viewers consenting, 1,000 ad requests earn {0}% × ¥{1} + {2}% × ¥{3}, divided by 1,000: <b>¥{4}</b>.', AD_CONS, num(BID_ID[0]), 100 - AD_CONS, num(BID_CTX[0]), num(AD_R1)),
        h: 'Blended yield', li: ['<b>Yield</b> = revenue per request (or per 1,000 requests).', 'Raising the consent rate honestly, with clear value for the viewer, raises yield.'],
        on: PA_FLOW + ' mda-pa-win mda-pa-mix', w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR); a.text('mda-pa-win', f('No consent: winning bid <b>¥{0}</b> CPM', num(win(BID_CTX, AD_FLOOR)))); a.text('mda-pa-mix', f('Floor ¥{0} → <b>¥{1}</b> per 1,000 requests', AD_FLOOR, num(AD_R1))); } }),
      paStep({ k: ['c3'], say: f('Sales raises the floor to ¥{0} to "protect price". Now no contextual bid clears it: those slots go <b>unsold</b> and yield falls to <b>¥{1}</b>.', num(AD_FLOOR2), num(AD_R2)),
        h: 'Price vs fill', li: ['A higher floor lifts the average price but lowers the fill rate.', 'Test floors with data, by audience and device.'],
        on: PA_FLOW + ' mda-pa-win mda-pa-mix', w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR2); a.text('mda-pa-win', 'No consent: no bid clears the floor → <b>unsold</b>'); a.text('mda-pa-mix', f('Floor ¥{0} → <b>¥{1}</b> per 1,000 requests', num(AD_FLOOR2), num(AD_R2))); }, fx: function (a) { a.flash('mda-pa-mix'); } }),
      paStep({ k: ['h3', 'r1', 'r2'], say: 'Privacy law shapes all of this. Ask clearly, record consent, honour opt-outs. In Japan, the <b>APPI</b> adds a check before passing on IDs a partner can link to a person.',
        h: 'Privacy rules', li: ['APPI = Act on the Protection of Personal Information.', 'Rules differ by country (for example GDPR in the EU): check each market with legal.'],
        on: PA_FLOW + ' mda-pa-mix ' + PA_RULES, w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR2); a.text('mda-pa-mix', f('Floor ¥{0} → <b>¥{1}</b> per 1,000 requests', num(AD_FLOOR2), num(AD_R2))); } }),
      paStep({ k: ['take'], say: 'Streamers have an edge: logged-in viewers give <b>first-party data</b> with consent, and the show itself gives <b>context</b>. Both keep ads valuable.',
        h: 'Takeaway', li: ['Auction: request → bids → highest wins → impression.', 'Consent changes the bids; floors trade price for fill.'],
        on: PA_FLOW + ' mda-pa-mix mda-pa-moral ' + PA_RULES, w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR); a.text('mda-pa-mix', f('Floor ¥{0} → <b>¥{1}</b> per 1,000 requests', AD_FLOOR, num(AD_R1))); }, wait: 4000 })
    ]
  });

  /* ======================= 3. AI recommendations and generative AI risk ======================= */
  var AB_N = 100000, AB_HRS = [18, 20], AB_CH = [50, 45], AB_ARPU = 1200;   /* users per group, hours a month, churn per 1,000 */
  var AB_LOST = AB_CH.map(function (c) { return AB_N * c / 1000; });
  var AB_KEPT = AB_LOST[0] - AB_LOST[1], AB_VAL = AB_KEPT * AB_ARPU;
  if (AB_LOST[0] !== 5000 || AB_LOST[1] !== 4500 || AB_KEPT !== 500 || AB_VAL !== 600000) throw new Error('me-ai-recs: data');
  /* generative AI uses: [label, value 1-3, risk 1-3, tone] */
  var GA = [['Draft subtitles, human check', 3, 1, 'green'], ['Metadata tags', 2, 1, 'green'], ['Artwork variants', 3, 2, 'amber'],
    ['Synthetic voice dub', 3, 3, 'red'], ['Script ideas', 1, 2, 'amber']];
  var ai = notes('me-ai-recs', [
    ['h1', '# Recommendations'],
    ['r1', 'Signals: plays, completion, searches, time of day'],
    ['r2', 'Model ranks titles for each profile'],
    ['r3', f('A/B test: {0} users per group, one month', num(AB_N))],
    ['r4', f('Hours {0} → {1} · churn {2}% → {3}%', AB_HRS[0], AB_HRS[1], (AB_CH[0] / 10).toFixed(1), (AB_CH[1] / 10).toFixed(1))],
    ['r5', f('{0} more subscribers kept → ¥{1} a month', AB_KEPT, num(AB_VAL))],
    ['b1', ''],
    ['h2', '# Generative AI'],
    ['g1', 'Plot each use by value and risk'],
    ['g2', 'Voice and likeness need consent and a contract'],
    ['g3', 'Training data rights · labels · human review'],
    ['take', '→ Test with experiments; govern with consent']
  ]);
  var AB_C = ids('mda-ai-g', 2), GA_P = ids('mda-ai-p', 5);
  var AI_ALL = AB_C.concat(GA_P, ['mda-ai-home', 'mda-ai-sig', 'mda-ai-res', 'mda-ai-bias', 'mda-ai-grid', 'mda-ai-gx', 'mda-ai-gy', 'mda-ai-ctl', 'mda-ai-side', 'mda-ai-moral']);
  var GX = 30, GY = 150, GW = 420, GH = 210;           /* value → x, risk → y (high risk at top) */
  var gaPos = function (r, k) { return [GX + (r[1] - 1) * 140 + 7, GY + (3 - r[2]) * 70 + 10]; };
  var abCard = function (a, k, st) {
    var nm = k ? 'New model' : 'Current model';
    a.text('mda-ai-g' + k, hd(nm) + '<div class="field"><i>Users</i><b>' + num(AB_N) + '</b></div>' +
      '<div class="field"><i>Hours a month</i><b>' + (st >= 1 ? AB_HRS[k] : '?') + '</b></div>' +
      '<div class="field"><i>Churn</i><b>' + (st >= 2 ? (AB_CH[k] / 10).toFixed(1) + '%' : '?') + '</b></div>' +
      '<div class="field"><i>Cancelled</i><b>' + (st >= 2 ? num(AB_LOST[k]) : '?') + '</b></div>');
  };
  var aiAB = function (a, st) { abCard(a, 0, st); abCard(a, 1, st); };
  var AI_GRID = 'mda-ai-grid mda-ai-gx mda-ai-gy ' + GA_P.join(' ');
  var aiStep = scene(ai, AI_ALL, [], 'mda-ai-side');
  S.push({
    level: 'adv', id: 'me-ai-recs', title: 'AI Recommendations and Generative AI Risk', pillar: 'AI', file: 'ai.md',
    tag: 'Recommendations decide much of what people watch: <b>prove them with A/B tests</b>. Generative AI helps too, but <b>consent and rights</b> come first.',
    code: ai.code,
    html:
      I('mda-ai-home', 0, 10, '<b>Home screen</b><small>rows ranked for each profile</small>', { w: 230, h: 54, cls: 'mde-box purple hidden' }) +
      I('mda-ai-sig', 250, 10, '<b>Signals</b><small>plays · completion · search · time</small>', { w: 236, h: 54, cls: 'mde-box gray hidden' }) +
      AB_C.map(function (id, k) { return I(id, k * 246, 80, '', { w: 236, cls: 'card mdc-sv-card ' + (k ? 'green' : 'gray') + ' hidden' }); }).join('') +
      I('mda-ai-res', 0, 250, '', { w: 486, cls: 'mde-tag green hidden' }) +
      I('mda-ai-bias', 0, 304, 'Watch for <b>popularity bias</b>: the same hits for everyone, and the long tail never shown', { w: 486, cls: 'mde-tag amber hidden' }) +
      I('mda-ai-grid', GX, GY, '', { w: GW, h: GH, cls: 'mda-ai-grid hidden' }) +
      I('mda-ai-gx', GX, GY + GH + 4, 'value →', { w: GW, cls: 'mde-tick hidden' }) +
      I('mda-ai-gy', 0, GY - 22, '↑ risk', { w: 80, cls: 'mde-tick hidden' }) +
      GA.map(function (r, k) { var p = gaPos(r, k); return I('mda-ai-p' + k, p[0], p[1], r[0], { w: 126, cls: 'mde-tag ' + r[3] + ' hidden' }); }).join('') +
      I('mda-ai-ctl', 0, 80, '', { w: 486, cls: 'card amber hidden' }) +
      side('mda-ai-side') +
      moral('mda-ai-moral', 'Prove AI with experiments, and use it only with consent'),
    steps: [
      aiStep({ k: ['h1', 'r1'], say: 'On a streaming service, much of what people watch starts from the <b>home screen</b>, and every row on it is ranked by a recommendation model.',
        h: 'Why recommendations matter', li: ['Viewers give up after a short browse if nothing appeals.', 'A good model surfaces titles from the whole catalogue, not only new hits.'],
        on: 'mda-ai-home', pre: function (a) { aiAB(a, 0); }, wait: 3600 }),
      aiStep({ k: ['r1', 'r2'], say: 'The model learns from <b>signals</b>: what each profile played, finished, searched for and when, and ranks titles for that profile.',
        h: 'Signals', li: ['<b>Completion</b> says more than a click: finishing a series is strong interest.', 'Artwork and row order are personalised too.'],
        on: 'mda-ai-home mda-ai-sig', pre: function (a) { aiAB(a, 0); } }),
      aiStep({ k: ['r3'], say: f('Data scientists build a new model. Is it better? They run an <b>A/B test</b>: {0} random users see the current model, {0} see the new one.', num(AB_N)),
        h: 'A/B test', li: ['Random groups: the only planned difference is the model.', 'Decide the success metric before the test starts.'],
        on: 'mda-ai-home mda-ai-sig ' + AB_C.join(' '), pre: function (a) { aiAB(a, 0); } }),
      aiStep({ k: ['r4'], say: f('After a month, viewing rises from {0} to <b>{1} hours</b> a month per user. Good, but hours alone are not the goal.', AB_HRS[0], AB_HRS[1]),
        h: 'Engagement', li: ['Hours can rise for bad reasons, like autoplay that nobody watches.', 'Use <b>guardrail metrics</b>: complaints, kids\' viewing, catalogue variety.'],
        on: 'mda-ai-home mda-ai-sig ' + AB_C.join(' '), pre: function (a) { aiAB(a, 1); } }),
      aiStep({ k: ['r4', 'r5'], say: f('Churn falls from {0}% to {1}%: <b>{2} fewer</b> cancellations per {3} users, worth <b>¥{4}</b> a month at ¥{5} ARPU.', (AB_CH[0] / 10).toFixed(1), (AB_CH[1] / 10).toFixed(1), AB_KEPT, num(AB_N), num(AB_VAL), num(AB_ARPU)),
        h: 'The business result', li: ['Check the difference is larger than random noise before you roll out.', 'Retention is what pays: it compounds month after month.'],
        on: 'mda-ai-home mda-ai-sig mda-ai-res ' + AB_C.join(' '), pre: function (a) { aiAB(a, 2); a.text('mda-ai-res', f('{0} − {1} = <b>{2}</b> subscribers kept × ¥{3} = <b>¥{4}</b> a month', num(AB_LOST[0]), num(AB_LOST[1]), AB_KEPT, num(AB_ARPU), num(AB_VAL))); }, fx: function (a) { a.flash('mda-ai-res'); } }),
      aiStep({ k: ['r2', 'r5'], say: 'Recommendations have risks too: <b>popularity bias</b> pushes the same few hits, and a narrow feed can bore viewers over time.',
        h: 'Responsible ranking', li: ['Mix in variety and new releases on purpose.', 'Kids\' profiles need stricter rules on what can be recommended.'],
        on: 'mda-ai-home mda-ai-sig mda-ai-res mda-ai-bias ' + AB_C.join(' '), pre: function (a) { aiAB(a, 2); a.text('mda-ai-res', f('{0} − {1} = <b>{2}</b> subscribers kept × ¥{3} = <b>¥{4}</b> a month', num(AB_LOST[0]), num(AB_LOST[1]), AB_KEPT, num(AB_ARPU), num(AB_VAL))); } }),
      aiStep({ k: ['h2', 'g1'], say: 'Now <b>generative AI</b>. Kumo plots each idea by <b>value</b> and <b>risk</b>. Draft subtitles with human checks: high value, low risk.',
        h: 'Use cases', li: ['Low risk: tasks a person reviews before release.', 'High risk: anything that copies a real performer or replaces creative credit.'],
        on: AI_GRID, pre: function (a) { aiAB(a, 2); } }),
      aiStep({ k: ['g2', 'g3'], say: 'A <b>synthetic voice dub</b> is high value and high risk: it needs the actor\'s <b>consent</b>, a contract on pay and use, and clear labels.',
        h: 'Controls', li: ['Know the rights in any training data.', 'Label AI-made content, keep a human reviewer, and log what was generated.'],
        on: 'mda-ai-ctl', pre: function (a) { aiAB(a, 2); a.text('mda-ai-ctl', hd('Before using generative AI') + li('<b>Consent</b> from performers for voice and likeness, in the contract') + li('<b>Rights</b>: know what the model was trained on') + li('<b>Labels</b>: tell viewers when content is AI-made') + li('<b>Review</b>: a person approves before release')); }, fx: function (a) { a.flash('mda-ai-ctl'); } }),
      aiStep({ k: ['take'], say: 'The lesson: prove recommendation changes with <b>experiments</b>, and use generative AI only with <b>consent, rights and review</b> in place.',
        h: 'Takeaway', li: ['A/B test → business metric + guardrails.', 'Value × risk grid → controls before launch.'],
        on: AI_GRID + ' mda-ai-moral', pre: function (a) { aiAB(a, 2); }, wait: 4000 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'me-piracy': {
      facts: [['Forensic watermark', 'An invisible mark that identifies which copy or session leaked'], ['Fingerprint', 'A signature of the content, used to find copies online'],
        ['Takedown notice', 'A request to a site or host to remove an infringing copy'], ['Screener', 'A copy sent before release to partners or press'],
        ['Japan', 'Copyright Act amendments in force from 2021 widened the ban on knowingly downloading pirated copies to manga and other works']],
      pitfalls: ['Sending pre-release files by email or open links that never expire.',
        'Relying on DRM alone: a camera pointed at a screen bypasses it.',
        'Counting every pirate view as a lost sale, which overstates the loss.'],
      uses: ['Writing security terms into dubbing and licensing contracts.', 'Choosing an anti-piracy monitoring vendor and its response time.'],
      interview: [{ q: 'What is the difference between a watermark and a fingerprint?', a: 'A watermark is added to each copy to identify where a leak came from. A fingerprint is taken from the content itself to recognise copies wherever they appear. You use the first to find the source and the second to find the copies.' }]
    },
    'me-programmatic-ads': {
      facts: [['SSP', 'Supply-side platform: sells a publisher\'s ad slots'], ['DSP', 'Demand-side platform: buys slots for advertisers'],
        ['First-price auction', 'The highest bidder wins and pays its own bid'], ['Floor price', 'The lowest bid the seller will accept'],
        ['APPI', 'Japan\'s Act on the Protection of Personal Information']],
      pitfalls: ['Hiding consent choices or making "no" hard to find.',
        'Raising floors everywhere and losing fill on viewers without consent.',
        'Personalised ads on kids\' profiles.'],
      uses: ['Running the ad business of a free or ad-supported streaming tier.', 'Designing the consent screen and what happens after each choice.'],
      interview: [{ q: 'Consent rates fall after a new law. How do you protect ad revenue?', a: 'Make the consent request clear and fair, grow logged-in first-party data, sell contextual packages by genre and show, keep direct deals for premium slots, and retest floor prices so contextual demand can still fill the slots.' }]
    },
    'me-ai-recs': {
      facts: [['A/B test', 'Random groups see different versions so the effect can be measured'], ['Guardrail metric', 'A measure that must not get worse while the main metric improves'],
        ['Popularity bias', 'A model favouring already-popular titles over the rest of the catalogue'], ['Synthetic voice', 'AI-generated speech that sounds like a person']],
      pitfalls: ['Shipping a model because hours went up, without checking churn and guardrails.',
        'Ending an A/B test early as soon as the numbers look good.',
        'Using a performer\'s voice or likeness with AI without consent in the contract.'],
      uses: ['Proving a new recommendation model before rollout.', 'Writing a generative-AI policy for a studio or streaming service.'],
      interview: [{ q: 'Your new model raises hours watched by 10% but complaints also rise. What do you do?', a: 'Treat complaints as a guardrail and do not roll out yet. Look at what is driving the hours, such as autoplay or repeated titles, fix it, and test again with churn as the main business metric.' }]
    }
  });
})();
