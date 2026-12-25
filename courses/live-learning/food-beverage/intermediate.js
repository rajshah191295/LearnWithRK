/* Food & Beverage track: Intermediate lessons (level 'mid'): menu engineering, the order-to-kitchen-to-HQ
 * systems (the sample architecture), and actual vs theoretical food cost.
 * Reuses the stage kit window.TFOODBEV from core.js. Stage is 800 x 450 px. Notes panel: steps find their
 * lines by key with at(). Every step paints its full end state with st.paint(). Every number on stage comes
 * from the fixed data below, with checks that throw if it drifts. Every class and id starts with tfoodbevera-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFOODBEV;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 1. Menu engineering ======================= */
  (function () {
    var st = K.stage('tfoodbevera-m1-');
    var I = st.I;
    var nt = K.notes('menu-engineering', [
      ['h1', '# Menu engineering: which dishes earn their place'],
      ['cm', 'Contribution margin (CM) = price − food cost per plate'],
      ['mix', 'Menu mix % = plates of one dish ÷ all plates'],
      ['avg', 'High CM: above the average CM per plate'],
      ['pop', 'Popular: mix % at least 70% of a fair share (1 ÷ dishes)'],
      ['', ''],
      ['h2', '# Four groups'],
      ['star', '- Star: popular, high CM → keep it, protect quality'],
      ['plow', '- Plowhorse: popular, low CM → re-cost, smaller sides'],
      ['puzzle', '- Puzzle: high CM, few sales → better spot, new name'],
      ['dog', '- Dog: low CM, few sales → replace or remove'],
      ['', ''],
      ['take', '→ Judge a dish by yen earned and plates sold, not food cost % alone']
    ]);
    var at = nt.at;
    /* one month at Izakaya Tsubame: [dish, price, food cost per plate, plates sold] */
    var D = [['Karaage', 680, 190, 900], ['Edamame', 380, 80, 700], ['Sashimi platter', 1480, 620, 360],
      ['Yakitori set', 980, 330, 650], ['Potato salad', 480, 150, 250], ['Grilled hokke', 880, 300, 180],
      ['Wagyu tataki', 1680, 800, 120], ['Tofu salad', 580, 170, 190]];
    var N = D.length;
    var CM = D.map(function (d) { return d[1] - d[2]; });
    var TOT = sum(D.map(function (d) { return d[3]; }));
    var MIX = D.map(function (d) { return d[3] / TOT; });
    var TH = 0.7 / N;
    var CMT = sum(D.map(function (d, k) { return CM[k] * d[3]; }));
    var AVG = CMT / TOT;
    var GRP = D.map(function (d, k) { var p = MIX[k] >= TH, h = CM[k] > AVG; return p ? (h ? 'star' : 'plow') : (h ? 'puzzle' : 'dog'); });
    if (TOT !== 3350 || CMT !== 1753500 || Math.round(AVG) !== 523 || GRP.join(' ') !== 'plow plow star star dog puzzle puzzle dog' ||
      Math.round(TH * 10000) !== 875) throw new Error('menu-engineering: data');
    var TONE = { star: 'green', plow: 'amber', puzzle: 'blue', dog: 'red' };
    /* chart area */
    var L = 420, R = 770, T = 90, B = 300;
    var xp = function (m) { return Math.round(L + m / 0.30 * (R - L)); };
    var yp = function (c) { return Math.round(B - (c - 200) / 750 * (B - T)); };
    var TX = xp(TH), AY = yp(AVG);
    var table = function (showCM, hi) {
      var head = ['#', 'Dish', 'Price', 'Cost', 'Plates'].concat(showCM ? ['CM'] : []);
      var rows = D.map(function (d, k) {
        var r = [String(k + 1), d[0], yen(d[1]), yen(d[2]), String(d[3])];
        if (showCM) r.push('<b>' + yen(CM[k]) + '</b>');
        return r;
      });
      return hd('Tsubame menu · one month') + K.table(head, rows, hi);
    };
    var dots = range(N).map(function (k) { return 'd' + k; }).join(' ');
    var CHART = 'ax ay cap ' + dots;
    var Q = 'q0 q1 q2 q3';
    var tone = function (a, groups) {
      range(N).forEach(function (k) { st.tone(a, 'd' + k, groups && groups.indexOf(GRP[k]) >= 0 ? TONE[GRP[k]] : 'gray'); });
    };
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var tbl = function (a, cm, hi) { st.text(a, 'tbl', table(cm, hi)); };
    S.push({
      level: 'mid', id: 'menu-engineering', title: 'Menu Engineering', pillar: 'Process', file: 'menu-engineering.md',
      tag: 'Plot every dish by <b>plates sold</b> and <b>yen earned per plate</b>, and the menu sorts itself into four groups.',
      code: nt.code,
      html:
        I('tbl', 20, 48, '', { w: 372, cls: 'card gray tfoodbevera-card' }) +
        I('cap', L, 40, '↑ CM per plate · → menu mix %', { w: 350, cls: 'tfoodbevera-cap' }) +
        I('ax', L, B, '', { w: R - L, h: 2, cls: 'tfoodbevera-axis' }) +
        I('ay', L, T, '', { w: 2, h: B - T, cls: 'tfoodbevera-tick' }) +
        I('hl', L, AY, '', { w: R - L, h: 2, cls: 'tfoodbevera-hline' }) +
        I('hlt', R - 150, AY - 22, 'average CM ' + yen(Math.round(AVG)), { w: 150, cls: 'tfoodbevera-cap tfoodbevera-r' }) +
        I('vl', TX, T, '', { w: 2, h: B - T, cls: 'tfoodbevera-vline' }) +
        I('vlt', TX + 6, B - 22, 'threshold ' + pct(TH, 2), { w: 130, cls: 'tfoodbevera-cap' }) +
        D.map(function (d, k) { return I('d' + k, xp(MIX[k]) - 12, yp(CM[k]) - 12, String(k + 1), { w: 24, h: 24, cls: 'tfoodbevera-dot' }); }).join('') +
        I('q0', TX + 6, 62, 'Stars', { w: 120, cls: 'tfoodbevera-tag green' }) +
        I('q1', TX + 6, 308, 'Plowhorses', { w: 120, cls: 'tfoodbevera-tag amber' }) +
        I('q2', L - 4, 62, 'Puzzles', { w: TX - L, cls: 'tfoodbevera-tag blue' }) +
        I('q3', L - 4, 308, 'Dogs', { w: TX - L, cls: 'tfoodbevera-tag red' }) +
        I('note', 20, 342, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>Judge a dish by yen earned and plates sold, not by food cost % alone</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1'), say: 'Tsubame sells eight dishes. The menu has limited space, so every dish must <b>earn its place</b>. First, the sales data from the POS.', run: function (a) {
          tbl(a, false, -1);
          note(a, 'Price and food cost per plate come from the recipe cards; plates sold come from the POS.');
          st.paint(a, 'tbl note');
        }, wait: 3800 },
        { line: at('cm'), say: 'For each dish, <b>contribution margin</b> (CM) = price − food cost. Wagyu tataki keeps ' + yen(CM[6]) + ' a plate; edamame only ' + yen(CM[1]) + '.', run: function (a) {
          tbl(a, true, -1);
          note(a, 'CM is the yen each plate adds towards labour, rent and profit.');
          st.paint(a, 'tbl note');
        }, wait: 3800 },
        { line: at('mix'), say: 'Each dish becomes a dot: <b>menu mix %</b> across, CM up. Karaage is ' + pct(MIX[0], 1) + ' of all ' + TOT + ' plates.', run: function (a) {
          tbl(a, true, -1); tone(a, null);
          note(a, 'The numbers in the dots match the rows of the table.');
          st.paint(a, 'tbl ' + CHART + ' note');
        }, wait: 3800 },
        { line: at('avg'), say: 'The <b>average CM</b> per plate is ' + yen(Math.round(AVG)) + ' (all CM ÷ all plates). Dots above the line earn more than average.', run: function (a) {
          tbl(a, true, -1); tone(a, null);
          note(a, 'Total CM ' + yen(CMT) + ' ÷ ' + TOT + ' plates. Karaage, at ' + yen(CM[0]) + ', sits just below the line.');
          st.paint(a, 'tbl ' + CHART + ' hl hlt note');
        }, wait: 4000 },
        { line: at('pop'), say: 'With ' + N + ' dishes a fair share is ' + pct(1 / N, 1) + '. A dish counts as <b>popular</b> at 70% of that: ' + pct(TH, 2) + ' of plates.', run: function (a) {
          tbl(a, true, -1); tone(a, null);
          note(a, 'The 70% rule is a common convention in menu engineering, so a menu does not split simply at the middle.');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt note');
        }, wait: 4000 },
        { line: at('h2', 'star'), say: '<b>Stars</b> are popular and earn well: the sashimi platter and the yakitori set. Keep them, and never let their quality slip.', run: function (a) {
          tbl(a, true, 2); tone(a, ['star']);
          note(a, 'Stars deserve the best spot on the menu and staff who mention them.');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt q0 note');
        }, wait: 4000 },
        { line: at('plow'), say: '<b>Plowhorses</b> sell a lot but earn little each: karaage and edamame. Small changes help, like a slightly smaller side or a ¥20 price step.', run: function (a) {
          tbl(a, true, 0); tone(a, ['star', 'plow']);
          note(a, 'Karaage sells ' + D[0][3] + ' plates: ¥30 more CM each would add ' + yen(30 * D[0][3]) + ' a month.');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt q0 q1 note');
        }, wait: 4200 },
        { line: at('puzzle'), say: '<b>Puzzles</b> earn well but few guests order them: grilled hokke and wagyu tataki. Give them a better spot, a photo or a staff tip.', run: function (a) {
          tbl(a, true, 6); tone(a, ['star', 'plow', 'puzzle']);
          note(a, 'Wagyu tataki has a food cost of ' + pct(D[6][2] / D[6][1]) + ', the “worst” on the menu, yet the highest CM: ' + yen(CM[6]) + '.');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt q0 q1 q2 note');
        }, wait: 4200 },
        { line: at('dog'), say: '<b>Dogs</b> sell little and earn little: potato salad and tofu salad. Replace them, or keep one only if guests truly expect it.', run: function (a) {
          tbl(a, true, 4); tone(a, ['star', 'plow', 'puzzle', 'dog']);
          note(a, 'Every dish also costs prep time, stock and fridge space, even when nobody orders it.');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt ' + Q + ' note');
        }, wait: 4000 },
        { line: at('take'), say: 'Cutting the dish with the highest food cost % would have removed a Puzzle. Judge dishes by <b>yen and plates</b>, and re-run this every season.', run: function (a) {
          tbl(a, true, -1); tone(a, ['star', 'plow', 'puzzle', 'dog']);
          note(a, 'Edamame has the lowest food cost (' + pct(D[1][2] / D[1][1]) + ') but the lowest CM: food cost % alone points the wrong way.');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt ' + Q + ' note moral');
        }, wait: 4000 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'menu-engineering': {
        facts: [['Contribution margin (CM)', 'Menu price − food cost of one plate: the yen a plate adds before labour and rent.'],
          ['Menu mix %', 'Plates of one dish ÷ all plates sold in the same group and period.'],
          ['70% rule', 'A dish is popular when its mix % is at least 70% of a fair share (1 ÷ number of dishes).'],
          ['Stars, Plowhorses, Puzzles, Dogs', 'The four groups of the classic menu engineering matrix.'],
          ['Recipe card (レシピカード)', 'The standard ingredients, amounts and cost of one plate; the base for CM.']],
        pitfalls: ['Removing dishes with a high food cost % that actually earn the most yen per plate.',
          'Mixing drinks, mains and desserts in one matrix: compare dishes that compete with each other.',
          'Using recipe costs that are a year old after supplier prices moved.'],
        uses: ['Seasonal menu reviews in chains and single restaurants.', 'Deciding which dishes get photos and the top spot on a tablet menu.',
          'Testing a price change on a Plowhorse before a full menu reprint.'],
        interview: [{ q: 'A dish sells 50 of 1,000 plates on a 10-dish menu and its CM is above average. Which group is it in, and what would you do?',
          a: 'Fair share 10%, threshold 7%; 50 ÷ 1,000 = 5%, so not popular. High CM + low popularity = Puzzle: move it to a better spot, add a photo or a staff tip, then measure again.' }]
      }
    });
  })();

  /* ======================= 2. From order to kitchen to HQ (sample architecture) ======================= */
  (function () {
    var st = K.stage('tfoodbevera-m2-');
    var I = st.I;
    var nt = K.notes('order-to-kitchen', [
      ['h1', '# From order to plate to data (sample architecture)'],
      ['qr', 'Guest orders on a table QR code or tablet (self-order)'],
      ['pos', 'POS: the record of every order, table and payment'],
      ['kds', 'KDS: kitchen screens send each item to its station'],
      ['time', 'Ticket time: order sent → dish ready · target 15 min'],
      ['pay', 'Payment: cash, card, QR codes, IC cards'],
      ['app', 'Delivery apps send orders through a tablet or an API link'],
      ['hq', 'Every night: sales, items and times go to HQ'],
      ['inv', 'Inventory and ordering: sales × recipes → what to buy'],
      ['bi', 'BI dashboard: sales, FL cost, ticket time by store'],
      ['', ''],
      ['take', '→ The POS is the hub: wrong item data there means wrong reports everywhere']
    ]);
    var at = nt.at;
    /* nodes: [key, title, sub, col, row, tone] */
    var C0 = 16, CW = 160, CG = 196, R0 = 48, RH = 64, RG = 92;
    var NODES = [['n0', 'Table QR · tablet', 'guest orders', 0, 0, 'blue'], ['n1', 'Delivery app', 'orders by API', 0, 1, 'purple'],
      ['n3', 'KDS', 'grill · fryer · drinks', 2, 0, 'amber'], ['n4', 'Payment', 'card · QR · IC', 2, 1, 'green'],
      ['n5', 'HQ data platform', 'all stores, nightly', 1, 2, 'gray'], ['n6', 'Inventory & ordering', 'stock · purchase orders', 0, 2, 'red'],
      ['n7', 'BI dashboard', 'sales · FL · ticket time', 2, 2, 'blue']];
    var cx = function (c) { return C0 + c * CG; }, ry = function (r) { return R0 + r * RG; };
    var midY = function (r) { return ry(r) + RH / 2; };
    /* ticket times of six dinner orders, minutes */
    var TT = [9, 11, 14, 10, 16, 12], TGT = 15;
    var TAVG = sum(TT) / TT.length, OVER = TT.filter(function (t) { return t > TGT; }).length;
    /* inventory: karaage plates forecast × chicken per plate */
    var PLATES = 120, GRAM = 150, NEED = PLATES * GRAM / 1000, ONHAND = 6, PAR = 25, ORDER = PAR - ONHAND;
    if (TAVG !== 12 || OVER !== 1 || NEED !== 18 || ORDER !== 19) throw new Error('order-to-kitchen: data');
    var WIRES = {
      w0: 'M ' + (cx(0) + CW + 2) + ' ' + midY(0) + ' L ' + (cx(1) - 2) + ' ' + midY(0),
      w1: 'M ' + (cx(0) + CW + 2) + ' ' + midY(1) + ' L ' + (cx(1) - 2) + ' ' + midY(1),
      w2: 'M ' + (cx(1) + CW + 2) + ' ' + midY(0) + ' L ' + (cx(2) - 2) + ' ' + midY(0),
      w3: 'M ' + (cx(1) + CW + 2) + ' ' + midY(1) + ' L ' + (cx(2) - 2) + ' ' + midY(1),
      w4: 'M ' + (cx(1) + CW / 2) + ' ' + (ry(1) + RH + 2) + ' L ' + (cx(1) + CW / 2) + ' ' + (ry(2) - 2),
      w5: 'M ' + (cx(1) - 2) + ' ' + midY(2) + ' L ' + (cx(0) + CW + 2) + ' ' + midY(2),
      w6: 'M ' + (cx(1) + CW + 2) + ' ' + midY(2) + ' L ' + (cx(2) - 2) + ' ' + midY(2)
    };
    var chips = TT.map(function (t) { return '<span class="chip' + (t > TGT ? ' tfoodbevera-late' : '') + '">' + t + '</span>'; }).join(' ');
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var on = function (a, keys) { st.mark(a, 'n0 n1 n2 n3 n4 n5 n6 n7', keys, 'tfoodbevera-on'); };
    var pk = function (a, from, to, label, d) { a.later(d || 0, function () { a.send(st.id(from), st.id(to), label); }); };
    var A1 = 'n0 n2 w0', A2 = A1 + ' n3 w2', A3 = A2 + ' tt', A4 = A3 + ' n4 w3', A5 = A4 + ' n1 w1', A6 = A5 + ' n5 w4',
      A7 = A6 + ' n6 w5 iv', A8 = A7 + ' n7 w6';
    S.push({
      level: 'mid', id: 'order-to-kitchen', title: 'Order to Kitchen to HQ', pillar: 'Systems', file: 'order-to-kitchen.md',
      tag: 'One order touches <b>five systems</b> on its way to the plate, and the POS sits in the middle of all of them.',
      code: nt.code,
      html:
        LL.svg(Object.keys(WIRES).map(function (k) { return st.W(k, WIRES[k], {}); }).join('')) +
        NODES.map(function (n) { return I(n[0], cx(n[3]), ry(n[4]), K.node(n[1], n[2]), { w: CW, h: RH, cls: 'tfoodbevera-node ' + n[5] }); }).join('') +
        I('n2', cx(1), ry(0), K.node('POS', 'orders · tables · items · payments'), { w: CW, h: RG + RH, cls: 'tfoodbevera-node purple' }) +
        I('tt', 584, 48, hd('Ticket times') + '<div class="tfoodbevera-chips">' + chips + '</div>' +
          li('Average <b>' + TAVG.toFixed(1) + ' min</b> · ' + OVER + ' late'), { w: 200, cls: 'card amber tfoodbevera-card' }) +
        I('iv', 584, 166, hd('Tomorrow: chicken') + li(PLATES + ' × ' + GRAM + ' g = <b>' + NEED + ' kg</b> needed') +
          li('Par ' + PAR + ' − ' + ONHAND + ' on hand → <b>' + ORDER + ' kg</b>'), { w: 200, cls: 'card red tfoodbevera-card' }) +
        I('note', 16, 330, '', { w: 768, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>The POS is the hub: wrong item data there means wrong reports everywhere</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'qr'), say: 'A guest scans the <b>QR code</b> on the table and orders two karaage and a beer on their own phone: no waiting for staff.', run: function (a) {
          note(a, 'Self-order also stores the exact item, time and table, which paper tickets never did.');
          st.paint(a, 'n0 note'); on(a, 'n0');
        }, wait: 3600 },
        { line: at('pos'), say: 'The order lands in the <b>POS</b> (point of sale). It holds the menu, the prices, every open table and every payment.', run: function (a) {
          note(a, 'Item codes, prices and tax rates are set in the POS menu master; every other system trusts them.');
          st.paint(a, A1 + ' note'); on(a, 'n2');
          pk(a, 'n0', 'n2', 'order');
        }, wait: 3800 },
        { line: at('kds'), say: 'The POS splits the order for the <b>KDS</b> (kitchen display system): karaage to the fryer screen, beer to the drinks station.', run: function (a) {
          note(a, 'Each station sees only its items, in order, with a timer. No more lost paper tickets.');
          st.paint(a, A2 + ' note'); on(a, 'n3');
          pk(a, 'n2', 'n3', 'karaage ×2');
        }, wait: 3800 },
        { line: at('time'), say: 'The KDS records <b>ticket time</b>: from order sent to dish ready. Tonight the average is ' + TAVG.toFixed(1) + ' minutes; orders over ' + TGT + ' minutes: ' + OVER + '.', run: function (a) {
          note(a, 'A slow ticket is a guest waiting. Managers look at the slow ones, not just the average.');
          st.paint(a, A3 + ' note'); on(a, 'n3');
        }, wait: 4000 },
        { line: at('pay'), say: 'At the end, <b>payment</b>: cash, card, QR code or IC card. The POS closes the table and records the tax and the payment method.', run: function (a) {
          note(a, 'Each cashless method has its own fee, which is why the payment mix matters for cost.');
          st.paint(a, A4 + ' note'); on(a, 'n4');
          pk(a, 'n2', 'n4', '¥');
        }, wait: 3800 },
        { line: at('app'), say: '<b>Delivery apps</b> are another way in. Best is an API link straight into the POS; otherwise staff re-type orders from a tablet.', run: function (a) {
          note(a, 'Re-typing means errors and one more screen on a busy counter; a link puts delivery on the KDS too.');
          st.paint(a, A5 + ' note'); on(a, 'n1');
          pk(a, 'n1', 'n2', 'order');
        }, wait: 4000 },
        { line: at('hq'), say: 'Every night the POS sends sales, items and times to the <b>HQ data platform</b>, so HQ sees every store the next morning.', run: function (a) {
          note(a, 'Many POS systems are cloud services now, so stores send data during the day as well.');
          st.paint(a, A6 + ' note'); on(a, 'n5');
          pk(a, 'n2', 'n5', 'sales');
        }, wait: 3800 },
        { line: at('inv'), say: '<b>Inventory and ordering</b> turns sales into ingredients with the recipes: tomorrow needs ' + NEED + ' kg of chicken, so it orders ' + ORDER + ' kg.', run: function (a) {
          note(a, '<b>Par level</b>: the stock to have after delivery. Order = par − on hand.');
          st.paint(a, A7 + ' note'); on(a, 'n6');
          pk(a, 'n5', 'n6', 'items');
        }, wait: 4000 },
        { line: at('bi'), say: 'The <b>BI dashboard</b> shows sales, FL cost and ticket time for every store, so area managers know where to go first.', run: function (a) {
          note(a, 'Same numbers as the store sees, one level up: compare stores, spot the outlier.');
          st.paint(a, A8 + ' note'); on(a, 'n7');
          pk(a, 'n5', 'n7', 'KPIs');
        }, wait: 3800 },
        { line: at('take'), say: 'Everything flows through the <b>POS</b>. If an item is set up wrong there, the kitchen, the stock and the reports are all wrong.', run: function (a) {
          note(a, 'A new menu launch is also a data job: item codes, prices, tax, recipes and KDS routing.');
          st.paint(a, A8 + ' note moral'); on(a, 'n2');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'order-to-kitchen': {
        facts: [['POS (point of sale, POSレジ)', 'Records orders, tables, items, taxes and payments; the hub of store data.'],
          ['KDS (kitchen display system)', 'Screens in the kitchen that show each station its items in order, with timers.'],
          ['Self-order (セルフオーダー)', 'Guests order on a table tablet or their own phone through a QR code.'],
          ['Ticket time', 'Time from order sent to dish ready; managers watch the slow orders, not only the average.'],
          ['Par level', 'The stock level to reach after each delivery; order = par − on hand.']],
        pitfalls: ['Launching a new dish in the POS without its recipe, so inventory and food cost reports go wrong.',
          'Delivery orders typed in by hand: errors, and no ticket times for them.',
          'A dashboard with many charts but no owner who acts on them.'],
        uses: ['Choosing a POS, KDS and self-order set for a chain.', 'Designing the nightly data feed from stores to HQ.',
          'Setting par levels for key ingredients per store and weekday.'],
        interview: [{ q: 'A chain says its food cost report is wrong in every store since the new menu launched. Where do you look first?',
          a: 'At the POS menu master and recipe links: new item codes with no recipe or a wrong recipe give wrong theoretical cost. Then check the inventory units (kg vs pack).' }]
      }
    });
  })();

  /* ======================= 3. Actual vs theoretical food cost ======================= */
  (function () {
    var st = K.stage('tfoodbevera-m3-');
    var I = st.I;
    var nt = K.notes('food-cost-gap', [
      ['h1', '# Actual vs theoretical food cost'],
      ['used', 'Used = opening stock + purchases − closing stock'],
      ['act', 'Actual food cost % = used ÷ food sales'],
      ['theo', 'Theoretical = Σ (plates sold × recipe cost) ÷ food sales'],
      ['gap', 'Gap = actual − theoretical · aim for 1–2 points or less'],
      ['', ''],
      ['h2', '# Where the gap hides'],
      ['waste', '- Waste: spoiled stock, burnt or returned dishes'],
      ['portion', '- Portions bigger than the recipe card'],
      ['other', '- Staff meals not recorded, wrong counts or prices'],
      ['', ''],
      ['fix', '→ Count key items daily, weigh portions, log every waste'],
      ['take', '→ The gap is food you paid for that no guest paid for']
    ]);
    var at = nt.at;
    var SALES = 5000000, OPEN = 400000, BUY = 1620000, CLOSE = 370000, THEO = 1500000;
    var USED = OPEN + BUY - CLOSE, ACT = USED / SALES, TH = THEO / SALES, GAP = USED - THEO;
    /* gap: [label, yen, tone] */
    var G = [['Waste', 60000, 'red'], ['Big portions', 55000, 'amber'], ['Staff meals', 20000, 'purple'], ['Counts', 15000, 'gray']];
    if (USED !== 1650000 || Math.round(ACT * 1000) !== 330 || Math.round(TH * 1000) !== 300 || GAP !== 150000 ||
      sum(G.map(function (g) { return g[1]; })) !== GAP) throw new Error('food-cost-gap: data');
    var BX = 210, PXP = 16; /* 1 point = 16 px */
    var bw = function (p) { return Math.round(p * 100 * PXP); };
    var GX = 40, GS = 0.0048; /* ¥1 = 0.0048 px */
    var segs = (function () {
      var x = GX;
      return G.map(function (g, k) { var w = Math.round(g[1] * GS), h = I('g' + k, x, 252, '<b>' + yen(g[1]) + '</b><small>' + g[0] + '</small>', { w: w, h: 50, cls: 'tfoodbevera-seg ' + g[2] }); x += w; return h; }).join('');
    })();
    var TILES = 't0 o0 t1 o1 t2 o2 t3';
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var B1 = TILES + ' la ba', B2 = B1 + ' lt bt', B3 = B2 + ' gt';
    S.push({
      level: 'mid', id: 'food-cost-gap', title: 'Actual vs Theoretical Food Cost', pillar: 'Data', file: 'food-cost-gap.md',
      tag: 'The gap between what food <b>should</b> have cost and what it <b>did</b> cost is where profit leaks.',
      code: nt.code,
      html:
        I('t0', 24, 48, K.tile('Opening stock', yen(OPEN)), { w: 150, cls: 'tfoodbevera-tile gray' }) +
        I('o0', 178, 66, '+', { w: 24, cls: 'tfoodbevera-op' }) +
        I('t1', 206, 48, K.tile('Purchases', yen(BUY)), { w: 160, cls: 'tfoodbevera-tile blue' }) +
        I('o1', 370, 66, '−', { w: 24, cls: 'tfoodbevera-op' }) +
        I('t2', 398, 48, K.tile('Closing stock', yen(CLOSE)), { w: 150, cls: 'tfoodbevera-tile gray' }) +
        I('o2', 552, 66, '=', { w: 24, cls: 'tfoodbevera-op' }) +
        I('t3', 580, 48, K.tile('Food used', yen(USED), 'one month'), { w: 196, cls: 'tfoodbevera-tile red' }) +
        I('la', 24, 140, 'Actual <b>' + pct(ACT, 1) + '</b>', { w: 180, h: 30, cls: 'tfoodbevera-blab' }) +
        I('ba', BX, 140, '', { w: bw(ACT), h: 30, cls: 'tfoodbevera-bar red' }) +
        I('lt', 24, 180, 'Theoretical <b>' + pct(TH, 1) + '</b>', { w: 180, h: 30, cls: 'tfoodbevera-blab' }) +
        I('bt', BX, 180, '', { w: bw(TH), h: 30, cls: 'tfoodbevera-bar green' }) +
        I('gt', 566, 214, 'Gap ' + ((ACT - TH) * 100).toFixed(1) + ' points = ' + yen(GAP), { w: 210, cls: 'tfoodbevera-tag red' }) +
        segs +
        I('note', 24, 318, '', { w: 752, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>The gap is food you paid for that no guest paid for</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'used'), say: 'How much food did Tsubame really use this month? Start with the stock count: <b>opening stock</b> plus everything bought.', run: function (a) {
          note(a, 'Stock is counted on the last night of the month, in yen at purchase price.');
          st.paint(a, 't0 o0 t1 note');
        }, wait: 3600 },
        { line: at('used'), say: 'Take away the <b>closing stock</b> still on the shelves: ' + yen(USED) + ' of food was used.', run: function (a) {
          note(a, 'Purchases alone would mislead: a big delivery on the 30th is not food used this month.');
          st.paint(a, TILES + ' note');
        }, wait: 3600 },
        { line: at('act'), say: 'Food sales were ' + yen(SALES) + ', so the <b>actual food cost</b> is ' + pct(ACT, 1) + '.', run: function (a) {
          note(a, 'Is ' + pct(ACT, 1) + ' good? We cannot tell yet: we need to know what it should have been.');
          st.paint(a, B1 + ' note');
        }, wait: 3600 },
        { line: at('theo'), say: 'The POS knows every plate sold, and the recipe cards know each plate’s cost. Together: the <b>theoretical food cost</b>, ' + yen(THEO) + ' or ' + pct(TH, 1) + '.', run: function (a) {
          note(a, 'Theoretical = what the food would have cost if every plate matched its recipe card and nothing was lost.');
          st.paint(a, B2 + ' note');
        }, wait: 4000 },
        { line: at('gap'), say: 'The <b>gap</b> is ' + ((ACT - TH) * 100).toFixed(1) + ' points, or ' + yen(GAP) + ' this month. Many operators aim to keep it to 1–2 points.', run: function (a) {
          note(a, 'At this store ' + yen(GAP) + ' a month is ' + yen(GAP * 12) + ' a year: more than a full-time cook.');
          st.paint(a, B3 + ' note');
          a.flash(st.id('gt'));
        }, wait: 4000 },
        { line: at('h2', 'waste'), say: 'Where did it go? The biggest part is <b>waste</b>: spoiled stock, burnt dishes, plates sent back.', run: function (a) {
          note(a, 'A waste log on a tablet by the bin: item, amount, reason. Without it, waste is invisible.');
          st.paint(a, B3 + ' g0 note');
        }, wait: 3800 },
        { line: at('portion'), say: 'Next, <b>portions</b>: karaage served with five pieces instead of four on busy nights.', run: function (a) {
          note(a, 'One extra piece on many plates adds up fast. Scales and portion photos at the station help.');
          st.paint(a, B3 + ' g0 g1 note');
        }, wait: 3800 },
        { line: at('other'), say: 'The rest: <b>staff meals</b> nobody recorded, and errors in counts and prices.', run: function (a) {
          note(a, 'Staff meals are fine; recording them keeps the numbers honest. Wrong counts make the gap jump each month.');
          st.paint(a, B3 + ' g0 g1 g2 g3 note');
        }, wait: 3800 },
        { line: at('fix'), say: 'The fixes are simple habits: count the <b>top 20 items</b> daily, weigh portions, and log every waste.', run: function (a) {
          note(a, 'Most of the cost sits in a few items (meat, fish, oil). Count those often, the rest monthly.');
          st.paint(a, B3 + ' g0 g1 g2 g3 note');
        }, wait: 3800 },
        { line: at('take'), say: 'Actual minus theoretical is food you <b>paid for</b> but no guest paid for. Watch the gap, not just the food cost %.', run: function (a) {
          note(a, 'A rising food cost % can be supplier prices (fix the recipe cost) or a growing gap (fix the kitchen).');
          st.paint(a, B3 + ' g0 g1 g2 g3 note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'food-cost-gap': {
        facts: [['Food used (使用高)', 'Opening stock + purchases − closing stock, in yen.'],
          ['Actual food cost %', 'Food used ÷ food sales for the period.'],
          ['Theoretical food cost', 'Σ plates sold × recipe cost; what the food should have cost.'],
          ['Variance (gap)', 'Actual − theoretical, in points or yen; the money lost to waste, portions and errors.'],
          ['Waste log (廃棄記録)', 'A record of every item thrown away, with amount and reason.']],
        pitfalls: ['Using purchases as food cost, so the % jumps with delivery days.',
          'Recipe cards with old prices, which makes the theoretical number wrong.',
          'Counting stock in different units each month (kg one month, packs the next).'],
        uses: ['Monthly food cost review per store.', 'Finding which station or item causes most of the gap.',
          'Setting a target gap in a store manager’s goals.'],
        interview: [{ q: 'Food sales ¥4M, opening stock ¥300k, purchases ¥1.35M, closing ¥250k, theoretical ¥1.28M. What are actual %, theoretical % and the gap?',
          a: 'Used = ¥1.4M → actual 35%. Theoretical = ¥1.28M → 32%. Gap = 3 points = ¥120,000. Look at waste and portions first.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
