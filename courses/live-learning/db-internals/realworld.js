/* Database Internals track: Real world lessons (level 'pro'): a slow-query incident, a bloated table, a Tokyo-to-Osaka DR drill.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Uses the shared helpers window.DBI from core.js. Every class and id starts with dbi- (CSS: core.css, realworld.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * People, companies, times and figures are fictional examples. Rules and guidelines: check the official source. */
(function () {
  'use strict';
  var H = window.DBI, svg = LL.svg;
  var tone = H.tone, comma = H.comma, range = H.range;
  var S = [];

  /* ======================= 13. Incident: the checkout is slow ======================= */
  var SQ_T = ['11:50', '11:55', '12:00', '12:05', '12:10', '12:15', '12:20', '12:25', '12:30', '12:35'];
  var SQ_P95 = [40, 41, 2350, 2400, 2420, 2390, 2410, 2380, 35, 34];
  var SQ_ROWS = 8000000, SQ_PER = 78, SQ_PAGES = Math.ceil(SQ_ROWS / SQ_PER), SQ_BAD = 2400, SQ_GOOD = 35;
  var SQ_X = Math.round(SQ_BAD / SQ_GOOD);
  if (SQ_PAGES !== 102565 || SQ_X !== 69 || SQ_T.length !== SQ_P95.length || Math.max.apply(null, SQ_P95) !== 2420) throw new Error('slow-query: data');
  var sq = H.reg();
  var sqBars = range(10).map(function (i) { return 'dbi-sq-b' + i; });
  var sqBarH = function (v) { return Math.max(3, Math.round(v / 2500 * 110)); };
  /* st: bars shown, right card, explain mode ('before'|'after'|null) */
  var sqPaint = function (a, st, extra) {
    var on = ['dbi-sq-cl', 'dbi-sq-ax', 'dbi-sq-n'].concat(sqBars.slice(0, st.bars));
    if (st.stat) on.push('dbi-sq-ps');
    if (st.ex) on.push('dbi-sq-ex');
    if (st.card) on.push('dbi-sq-' + st.card);
    sq.paint(a, on.concat(extra || []));
    sqBars.forEach(function (id, i) { tone(a, id, SQ_P95[i] < 100 ? 'green' : 'red'); });
    if (st.ex) {
      var b = st.ex === 'before';
      a.text('dbi-sq-exh', b ? 'Seq Scan on orders' : 'Index Scan using orders_cust_status');
      a.text('dbi-sq-ex1', b ? comma(SQ_ROWS) : '2');
      a.text('dbi-sq-ex2', b ? comma(SQ_PAGES) : '3 + 2');
      a.text('dbi-sq-ex3', b ? '2,310 ms' : '0.4 ms');
      tone(a, 'dbi-sq-ex', b ? 'red' : 'green');
    }
    a.rm('dbi-sq-ps0', 'dbi-ls-hit');
    if (st.stat === 'hl') a.add('dbi-sq-ps0', 'dbi-ls-hit');
  };

  S.push({
    level: 'pro', id: 'slow-query-incident', title: 'Incident: The Checkout Is Slow', pillar: 'Operations', file: 'incident_0614.sql', lang: 'sql',
    tag: 'Noon flash sale at a fictional Japanese online shop. Checkout jumps from 40 ms to 2.4 s. Follow the trail from <b>dashboard</b> to <b>query stats</b> to <b>EXPLAIN</b>, and fix it without stopping sales.',
    code: [
      '-- Sakura Mart · flash sale · 12:05',
      '-- p95 checkout 2,400 ms (normal: 40 ms)',
      'SELECT query, calls, mean_exec_time',
      'FROM pg_stat_statements',
      'ORDER BY total_exec_time DESC',
      'LIMIT 3;',
      'EXPLAIN ANALYZE',
      'SELECT id, total FROM orders',
      'WHERE customer_id = 4217',
      '  AND status = \'pending\';',
      '-- Seq Scan on orders: 8,000,000 rows read',
      '-- for 2 rows returned',
      '-- cause: last night\'s migration dropped',
      '-- the index orders_cust_status',
      'CREATE INDEX CONCURRENTLY orders_cust_status',
      '  ON orders (customer_id, status);',
      '-- writes continue while it builds',
      'EXPLAIN ANALYZE',
      'SELECT id, total FROM orders',
      'WHERE customer_id = 4217',
      '  AND status = \'pending\';',
      '-- Index Scan using orders_cust_status',
      '-- 12:31 · p95 checkout 35 ms'
    ].join('\n'),
    html: svg() +
      sq.I('dbi-sq-cl', 20, 8, 'checkout p95 latency · ms', { cls: 'dbi-lbl' }) +
      sq.I('dbi-sq-ax', 20, 150, '', { w: 372, h: 2, style: 'background:var(--line-strong)' }) +
      SQ_P95.map(function (v, i) {
        var h = sqBarH(v);
        return sq.I('dbi-sq-b' + i, 28 + i * 36, 150 - h, '<small class="dbi-sq-v">' + comma(v) + '</small><small class="dbi-sq-t">' + SQ_T[i] + '</small>', { w: 28, h: h, cls: 'dbi-sq-bar gray' });
      }).join('') +
      sq.I('dbi-sq-ps', 420, 8, '<div class="hd">pg_stat_statements · top 3</div>' +
        '<div class="dbi-kv" id="dbi-sq-ps0"><i>SELECT … FROM orders WHERE …</i><b>2,310 ms</b></div>' +
        '<div class="dbi-kv"><i>UPDATE stock SET …</i><b>4 ms</b></div>' +
        '<div class="dbi-kv"><i>SELECT … FROM products …</i><b>1 ms</b></div>', { w: 360, cls: 'card purple' }) +
      sq.I('dbi-sq-ex', 20, 190, '<div class="hd" id="dbi-sq-exh">–</div>' +
        '<div class="dbi-kv"><i>rows examined</i><b id="dbi-sq-ex1">–</b></div>' +
        '<div class="dbi-kv"><i>pages read</i><b id="dbi-sq-ex2">–</b></div>' +
        '<div class="dbi-kv"><i>time per call</i><b id="dbi-sq-ex3">–</b></div>', { w: 380, cls: 'card red' }) +
      sq.I('dbi-sq-log', 420, 150, '<div class="hd">change log · last night</div>' +
        '<div class="dbi-kv"><i>23:10</i><b>migration 0142 deployed</b></div>' +
        '<div class="dbi-kv"><i>what it did</i><b>renamed 6 indexes</b></div>' +
        '<div class="dbi-kv"><i>mistake</i><b>orders_cust_status dropped</b></div>', { w: 360, cls: 'card amber' }) +
      sq.I('dbi-sq-fix', 420, 150, '<div class="hd">how to rebuild it</div>' +
        '<div class="dbi-kv"><i>CREATE INDEX</i><b>blocks writes: checkout stops</b></div>' +
        '<div class="dbi-kv"><i>… CONCURRENTLY</i><b>writes go on · slower build</b></div>' +
        '<div class="dbi-kv"><i>build time here</i><b>about 9 min</b></div>', { w: 360, cls: 'card blue' }) +
      sq.I('dbi-sq-rep', 420, 150, '<div class="hd">incident report (障害報告書)</div>' +
        '<div class="dbi-kv"><i>impact</i><b>31 min slow checkout</b></div>' +
        '<div class="dbi-kv"><i>root cause</i><b>index dropped by migration</b></div>' +
        '<div class="dbi-kv"><i>prevention (再発防止策)</i><b>3 actions</b></div>', { w: 360, cls: 'card green' }) +
      sq.note('dbi-sq-n', 20, 330, 760) +
      sq.moral('dbi-sq-moral', 400, 'Measure, find the top query, read its plan, fix safely, then prevent it'),
    steps: [
      { line: [0, 1], say: '12:00, the flash sale starts at Sakura Mart. Within minutes the checkout <b>p95 latency</b> jumps from about 40 ms to over <b>2,400 ms</b>. Database CPU is at 95%.', run: function (a) {
        sqPaint(a, { bars: 4 });
        H.say(a, 'dbi-sq-n', 'red', 'p95 = 95% of requests are faster than this. Customers are abandoning carts.');
      }, wait: 3800 },
      { line: 1, say: 'First triage: is it the database? Application traces show <b>2.3 seconds</b> of each checkout spent inside a single SQL call.', run: function (a) {
        sqPaint(a, { bars: 5 });
        H.say(a, 'dbi-sq-n', 'blue', 'Do not guess. A trace or APM tool shows where the time goes before anyone restarts anything.');
      }, wait: 3600 },
      { line: [2, 3, 4, 5], say: '<b>pg_stat_statements</b> ranks queries by total time. One query stands out: the order lookup by customer and status, <b>2,310 ms</b> per call.', run: function (a) {
        sqPaint(a, { bars: 6, stat: 'hl' });
        H.say(a, 'dbi-sq-n', 'purple', 'pg_stat_statements is a PostgreSQL extension that records calls and time per normalized query.');
      }, wait: 3800 },
      { line: [6, 7, 8, 9, 10, 11], say: '<b>EXPLAIN ANALYZE</b> on that query: a <b>Seq Scan</b>. It reads all 8,000,000 rows, ' + comma(SQ_PAGES) + ' pages, to return <b>2 rows</b>.', run: function (a) {
        sqPaint(a, { bars: 6, stat: 'hl', ex: 'before' });
        H.say(a, 'dbi-sq-n', 'red', 'This query used to be fast. A Seq Scan on a big table for a 2-row answer means an index is missing or not used.');
      }, wait: 4000 },
      { line: [12, 13], say: 'The change log explains it: last night’s migration renamed indexes and <b>dropped orders_cust_status</b> without creating the new one.', run: function (a) {
        sqPaint(a, { bars: 7, ex: 'before', card: 'log' });
        H.say(a, 'dbi-sq-n', 'amber', 'At night the traffic was low, so nobody noticed. The noon sale made it visible.');
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'Fix with care. A plain <b>CREATE INDEX</b> blocks writes to orders for the whole build: checkout would stop. <b>CREATE INDEX CONCURRENTLY</b> lets writes continue.', run: function (a) {
        sqPaint(a, { bars: 8, ex: 'before', card: 'fix' });
        H.say(a, 'dbi-sq-n', 'blue', 'CONCURRENTLY takes longer, cannot run inside a transaction block, and if it fails it leaves an invalid index to drop and retry.');
      }, wait: 4200 },
      { line: [17, 18, 19, 20, 21], say: 'Once built, the same EXPLAIN shows an <b>Index Scan</b>: 3 index pages and 2 heap pages, instead of ' + comma(SQ_PAGES) + ' pages before.', run: function (a) {
        sqPaint(a, { bars: 8, ex: 'after', card: 'fix' });
        H.say(a, 'dbi-sq-n', 'green', 'Same SQL, same data. Only the access path changed.');
      }, wait: 3600 },
      { line: 22, say: 'By 12:31 the p95 is back to <b>35 ms</b>, about <b>' + SQ_X + '×</b> faster than during the incident. Sales recover.', run: function (a) {
        sqPaint(a, { bars: 10, ex: 'after' });
        H.say(a, 'dbi-sq-n', 'green', 'Keep watching for an hour: confirm CPU is normal and no other query took its place at the top.');
      }, wait: 3600 },
      { line: [12, 13], say: 'Write the <b>incident report</b> (障害報告書) without blame: timeline, impact, root cause, and <b>prevention</b> (再発防止策).', run: function (a) {
        sqPaint(a, { bars: 10, card: 'rep' });
        H.say(a, 'dbi-sq-n', 'blue', 'Actions: a CI check that flags dropped indexes in migrations; an alert on Seq Scans of large tables; a load test before every big sale.');
      }, wait: 4200 },
      { line: 22, say: 'In Japan, clients usually expect this report quickly, often a first version the same day, with the prevention plan to follow.', run: function (a) {
        sqPaint(a, { bars: 10, card: 'rep' }, ['dbi-sq-moral']);
        a.hide('dbi-sq-n');
      }, wait: 3800 }
    ]
  });

  /* ======================= 14. Incident: the table that kept growing ======================= */
  var VB_LIVE = 50000, VB_DEAD = 9150000, VB_PER = 78, VB_PAGE = 8192;
  var VB_PAGES = Math.ceil((VB_LIVE + VB_DEAD) / VB_PER), VB_MB = Math.floor(VB_PAGES * VB_PAGE / Math.pow(2, 20));
  var VB_NEED = Math.ceil(VB_LIVE / VB_PER), VB_NEED_MB = Math.round(VB_NEED * VB_PAGE / Math.pow(2, 20));
  var VB_BOX = Math.round(VB_PAGES / 20 / 100) * 100;
  if (VB_PAGES !== 117949 || VB_MB !== 921 || VB_NEED !== 642 || VB_NEED_MB !== 5 || VB_BOX !== 5900) throw new Error('vacuum-bloat: data');
  var vb = H.reg();
  var vbCells = range(20).map(function (i) { return 'dbi-vb-c' + i; });
  var vbStat = function (a, dead, size, last) {
    a.text('dbi-vb-sd', dead); a.text('dbi-vb-ss', size); a.text('dbi-vb-sl', last);
  };
  /* st: strip ('bloat'|'free'|'shrunk'), card, stats */
  var vbPaint = function (a, st, extra) {
    var on = ['dbi-vb-sl0', 'dbi-vb-st', 'dbi-vb-n'];
    on = on.concat(st.strip === 'shrunk' ? ['dbi-vb-c0'] : vbCells);
    if (st.card) on.push('dbi-vb-' + st.card);
    vb.paint(a, on.concat(extra || []));
    vbCells.forEach(function (id, i) {
      a.rm(id, 'dbi-free dbi-dead');
      if (i === 0) { tone(a, id, 'green'); return; }
      if (st.strip === 'free') { tone(a, id, 'gray'); a.add(id, 'dbi-free'); } else { tone(a, id, 'gray'); a.add(id, 'dbi-dead'); }
    });
    a.text('dbi-vb-sl0', st.strip === 'shrunk' ? 'job_queue file · after pg_repack · <b>' + VB_NEED + ' pages ≈ ' + VB_NEED_MB + ' MB</b>' : 'job_queue file · each box ≈ <b>' + comma(VB_BOX) + ' pages</b>');
    vbStat(a, st.dead || comma(VB_DEAD), st.size || VB_MB + ' MB', st.last || 'ran 6 min ago · removed 0');
    tone(a, 'dbi-vb-st', st.stTone || 'red');
    tone(a, 'dbi-vb-hz', st.hzTone || 'red');
    a.text('dbi-vb-hzs', st.hz || 'Mon 09:12 · 3 days ago');
  };

  S.push({
    level: 'pro', id: 'vacuum-bloat', title: 'Incident: The Table That Kept Growing', pillar: 'Operations', file: 'bloat_fix.sql', lang: 'sql',
    tag: 'A small job queue table grows to almost 1 GB and the disk fills up. The cause is not the data but <b>dead row versions</b> that clean-up cannot remove, because one forgotten transaction is still <b>open</b>.',
    code: [
      '-- PaperKite · job_queue table · disk 85%',
      'SELECT n_live_tup, n_dead_tup,',
      '       last_autovacuum',
      'FROM pg_stat_user_tables',
      'WHERE relname = \'job_queue\';',
      '-- 50000 | 9150000 | 6 min ago (removed 0)',
      'SELECT pid, state, xact_start',
      'FROM pg_stat_activity',
      'WHERE state = \'idle in transaction\'',
      'ORDER BY xact_start;',
      '-- 4821 | idle in transaction | Mon 09:12',
      'SELECT pg_terminate_backend(4821);',
      'VACUUM (VERBOSE) job_queue;',
      '-- dead rows removed; file still 921 MB',
      '-- shrink: VACUUM FULL (locks the table)',
      '-- or pg_repack (online), in a quiet hour',
      'ALTER SYSTEM SET',
      '  idle_in_transaction_session_timeout',
      '  = \'10min\';',
      'SELECT pg_reload_conf();'
    ].join('\n'),
    html: svg() +
      vb.I('dbi-vb-sl0', 20, 8, '', { cls: 'dbi-lbl' }) +
      vbCells.map(function (id, i) { return vb.I(id, 20 + i * 38, 30, i === 0 ? '<small>live</small>' : '', { w: 32, h: 56, cls: 'dbi-cell gray' }); }).join('') +
      vb.I('dbi-vb-st', 20, 104, '<div class="hd">pg_stat_user_tables · job_queue</div>' +
        '<div class="dbi-kv"><i>live rows</i><b>' + comma(VB_LIVE) + '</b></div>' +
        '<div class="dbi-kv"><i>dead rows</i><b id="dbi-vb-sd">–</b></div>' +
        '<div class="dbi-kv"><i>table size</i><b id="dbi-vb-ss">–</b></div>' +
        '<div class="dbi-kv"><i>last autovacuum</i><b id="dbi-vb-sl">–</b></div>', { w: 380, cls: 'card red' }) +
      vb.I('dbi-vb-life', 420, 104, '<div class="hd">one job, three versions</div>' +
        '<div class="row"><span class="chip gray">pending</span><span class="chip gray">running</span><span class="chip green">done</span></div>' +
        '<div class="dbi-kv"><i>per job</i><b>2 dead versions</b></div>' +
        '<div class="dbi-kv"><i>jobs per day</i><b>about 1.5 million</b></div>', { w: 360, cls: 'card amber' }) +
      vb.I('dbi-vb-hz', 420, 104, '<div class="hd">oldest open transaction</div>' +
        '<div class="dbi-kv"><i>pid</i><b>4821</b></div>' +
        '<div class="dbi-kv"><i>state</i><b>idle in transaction</b></div>' +
        '<div class="dbi-kv"><i>started</i><b id="dbi-vb-hzs">–</b></div>' +
        '<div class="dbi-kv"><i>client</i><b>BI tool, forgot COMMIT</b></div>', { w: 360, cls: 'card red' }) +
      vb.I('dbi-vb-fix', 420, 104, '<div class="hd">shrinking the file</div>' +
        '<div class="dbi-kv"><i>VACUUM</i><b>reuses space · file stays</b></div>' +
        '<div class="dbi-kv"><i>VACUUM FULL</i><b>shrinks · locks the table</b></div>' +
        '<div class="dbi-kv"><i>pg_repack</i><b>shrinks · short locks only</b></div>', { w: 360, cls: 'card blue' }) +
      vb.I('dbi-vb-prev', 420, 104, '<div class="hd">prevention (再発防止策)</div>' +
        '<div class="dbi-kv"><i>timeout</i><b>idle in transaction: 10 min</b></div>' +
        '<div class="dbi-kv"><i>alert</i><b>oldest transaction &gt; 1 h</b></div>' +
        '<div class="dbi-kv"><i>alert</i><b>dead rows &gt; 20% of table</b></div>' +
        '<div class="dbi-kv"><i>BI tool</i><b>read-only user + autocommit</b></div>', { w: 360, cls: 'card green' }) +
      vb.note('dbi-vb-n', 20, 286, 380) +
      vb.moral('dbi-vb-moral', 400, 'Dead rows need clean-up, and clean-up needs every transaction to end'),
    steps: [
      { line: 0, say: 'An alert: the database disk is <b>85%</b> full. The job_queue table is ' + VB_MB + ' MB, yet it holds only <b>' + comma(VB_LIVE) + '</b> live rows.', run: function (a) {
        vbPaint(a, { strip: 'bloat' });
        H.say(a, 'dbi-vb-n', 'red', 'Gray boxes are pages full of dead row versions. The green one is all the real data.');
      }, wait: 3800 },
      { line: 0, say: 'Why does a queue grow? Each job is updated twice (pending → running → done). With MVCC every update leaves a <b>dead version</b> behind.', run: function (a) {
        vbPaint(a, { strip: 'bloat', card: 'life' });
        H.say(a, 'dbi-vb-n', 'amber', 'Normally autovacuum removes dead versions within minutes and the table stays small.');
      }, wait: 3800 },
      { line: [1, 2, 3, 4, 5], say: 'pg_stat_user_tables: <b>' + comma(VB_DEAD) + ' dead rows</b>. Autovacuum ran 6 minutes ago, but it <b>removed nothing</b>.', run: function (a) {
        vbPaint(a, { strip: 'bloat', card: 'life' });
        a.flash('dbi-vb-sl', 'changed');
        H.say(a, 'dbi-vb-n', 'red', 'Vacuum is running, so the problem is not vacuum itself. Something stops it.');
      }, wait: 3800 },
      { line: [6, 7, 8, 9], say: 'Vacuum may only remove versions that <b>no open transaction</b> could still see. So look for the <b>oldest open transaction</b>.', run: function (a) {
        vbPaint(a, { strip: 'bloat', card: 'hz' });
        H.say(a, 'dbi-vb-n', 'red', 'This limit is called the <b>xmin horizon</b>. One old snapshot holds it back for the whole database.');
      }, wait: 3800 },
      { line: 10, say: 'Found it: pid 4821, <b>idle in transaction</b> since Monday 09:12. A BI tool opened a transaction, ran one query, and never committed.', run: function (a) {
        vbPaint(a, { strip: 'bloat', card: 'hz' });
        a.flash('dbi-vb-hz', 'shake');
        H.say(a, 'dbi-vb-n', 'amber', 'It holds no locks that block anyone, which is why nobody noticed for three days.');
      }, wait: 3800 },
      { line: [11, 12], say: 'Ask the owner, then end it with <b>pg_terminate_backend(4821)</b>. Now VACUUM can remove all <b>' + comma(VB_DEAD) + '</b> dead rows.', run: function (a) {
        vbPaint(a, { strip: 'free', card: 'hz', dead: '0', last: 'just now · removed ' + comma(VB_DEAD), stTone: 'amber', hzTone: 'green', hz: 'none older than 2 s' });
        H.say(a, 'dbi-vb-n', 'green', 'The pages are now <b>empty and reusable</b> (dashed). New rows will fill them.');
      }, wait: 4000 },
      { line: [13, 14, 15], say: 'But the file is still <b>' + VB_MB + ' MB</b>: plain VACUUM keeps the space for reuse and does not give it back. To shrink it, pick a method.', run: function (a) {
        vbPaint(a, { strip: 'free', card: 'fix', dead: '0', last: 'just now · removed ' + comma(VB_DEAD), stTone: 'amber' });
        H.say(a, 'dbi-vb-n', 'blue', 'VACUUM FULL rewrites the table under an exclusive lock: the queue would stop. pg_repack (an extension) rebuilds it online.');
      }, wait: 4200 },
      { line: 15, say: 'After <b>pg_repack</b> in a quiet hour, the table needs only <b>' + VB_NEED + ' pages</b>, about ' + VB_NEED_MB + ' MB. Disk use drops back to normal.', run: function (a) {
        vbPaint(a, { strip: 'shrunk', card: 'fix', dead: '0', size: VB_NEED_MB + ' MB', last: 'normal', stTone: 'green' });
        H.say(a, 'dbi-vb-n', 'green', comma(VB_LIVE) + ' rows ÷ 78 per page = ' + VB_NEED + ' pages.');
      }, wait: 3800 },
      { line: [16, 17, 18, 19], say: 'Prevention: <b>idle_in_transaction_session_timeout</b> ends such sessions after 10 minutes, and alerts watch the oldest transaction and dead-row ratios.', run: function (a) {
        vbPaint(a, { strip: 'shrunk', card: 'prev', dead: '0', size: VB_NEED_MB + ' MB', last: 'normal', stTone: 'green' });
        H.say(a, 'dbi-vb-n', 'blue', 'Give reporting tools a read-only user with autocommit, or point them at a replica.');
      }, wait: 4000 },
      { line: 19, say: 'Bloat is a symptom. The cause was one transaction left open: <b>find it, end it, and stop it from happening again</b>.', run: function (a) {
        vbPaint(a, { strip: 'shrunk', card: 'prev', dead: '0', size: VB_NEED_MB + ' MB', last: 'normal', stTone: 'green' }, ['dbi-vb-moral']);
        a.hide('dbi-vb-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 15. DR drill: Tokyo to Osaka ======================= */
  var DR_RPO = 60, DR_RTO = 60, DR_LAG = [0.8, 1.2, 0.9, 4.0, 1.1];
  var DR_EV = [['10:00', 'drill starts, clients notified'], ['10:02', 'writes stopped (maintenance page)'], ['10:04', 'Osaka lag = 0 confirmed'],
    ['10:06', 'Osaka replica promoted'], ['10:15', 'DNS switched to Osaka'], ['10:31', 'batch job fails: Tokyo host hard-coded'],
    ['10:36', 'config fixed, batch rerun'], ['10:38', 'smoke tests pass: service back']];
  var drMin = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var DR_WORST = Math.max.apply(null, DR_LAG), DR_RTOM = drMin(DR_EV[7][0]) - drMin(DR_EV[1][0]);
  if (DR_WORST !== 4 || DR_RTOM !== 36 || DR_WORST > DR_RPO || DR_RTOM > DR_RTO) throw new Error('dr-drill: data');
  var dr = H.reg();
  var drRows = range(8).map(function (i) { return 'dbi-dr-e' + i; });
  var drCard = function (id, x, w, title, k1, k2) {
    return dr.I(id, x, 60, '<div class="hd" id="' + id + 'h">' + title + '</div><div class="dbi-kv"><i>' + k1 + '</i><b id="' + id + 'a">–</b></div><div class="dbi-kv"><i>' + k2 + '</i><b id="' + id + 'b">–</b></div>', { w: w, cls: 'card gray' });
  };
  /* st: rows shown, row tones, card texts, targets, findings */
  var drPaint = function (a, st, extra) {
    var on = ['dbi-dr-tk', 'dbi-dr-os', 'dbi-dr-p', 'dbi-dr-s', 'dbi-dr-r', 'dbi-dr-w1', 'dbi-dr-n'];
    if (st.find) on.push('dbi-dr-find'); else on = on.concat(drRows.slice(0, st.n || 0));
    if (st.tg) on.push('dbi-dr-tg');
    dr.paint(a, on.concat(extra || []));
    drRows.forEach(function (id, i) { tone(a, id, i === 5 ? 'red' : i === 7 ? 'green' : 'blue'); a.rm(id, 'glow'); });
    if (st.n && !st.find) a.add(drRows[st.n - 1], 'glow');
    a.text('dbi-dr-pa', st.pa || 'takes writes'); a.text('dbi-dr-pb', 'Tokyo zone a');
    a.text('dbi-dr-sa', 'sync'); a.text('dbi-dr-sb', 'RPO 0 for a zone failure');
    a.text('dbi-dr-rh', st.rh || 'replica · Osaka'); a.text('dbi-dr-ra', st.ra || 'async');
    a.text('dbi-dr-rb', st.rb || 'lag about 1 s');
    tone(a, 'dbi-dr-p', st.pt || 'blue'); tone(a, 'dbi-dr-s', 'green'); tone(a, 'dbi-dr-r', st.rt || 'amber');
    a.text('dbi-dr-tg1', st.lag || 'not measured yet'); a.text('dbi-dr-tg2', st.rto || 'not measured yet');
    tone(a, 'dbi-dr-tg', st.tgt || 'purple');
  };

  S.push({
    level: 'pro', id: 'dr-drill', title: 'DR Drill: Failing Over from Tokyo to Osaka', pillar: 'Resilience', file: 'dr_drill.py',
    tag: 'A fictional payment company runs its database in Tokyo with a replica in Osaka. Once a year it <b>proves</b> it can fail over: measure the <b>RPO</b>, run the <b>runbook</b>, time the <b>RTO</b>, and fix what the drill finds.',
    code: [
      'RPO_S, RTO_MIN = 60, 60    # contract targets',
      'lag_s = [0.8, 1.2, 0.9, 4.0, 1.1]  # seconds',
      'worst = max(lag_s)',
      'print(worst, worst <= RPO_S)       # 4.0 True',
      'drill = [("10:00", "start, notify clients"),',
      '         ("10:02", "stop writes"),',
      '         ("10:04", "Osaka lag = 0"),',
      '         ("10:06", "promote Osaka"),',
      '         ("10:15", "DNS -> Osaka"),',
      '         ("10:31", "batch job fails"),',
      '         ("10:36", "fixed, rerun"),',
      '         ("10:38", "smoke tests pass")]',
      'def minutes(t):',
      '    h, m = map(int, t.split(":"))',
      '    return h * 60 + m',
      'rto = minutes("10:38") - minutes("10:02")',
      'print(rto, rto <= RTO_MIN)         # 36 True'
    ].join('\n'),
    html: svg(dr.W('dbi-dr-w1', 'M 130 172 C 220 196, 520 196, 600 172', { cls: 'dashed' })) +
      dr.I('dbi-dr-tk', 20, 24, '<span class="region-l">Tokyo region</span>', { w: 420, h: 156, cls: 'dbi-reg' }) +
      dr.I('dbi-dr-os', 460, 24, '<span class="region-l">Osaka region</span>', { w: 320, h: 156, cls: 'dbi-reg' }) +
      drCard('dbi-dr-p', 34, 190, 'primary', 'role', 'where') +
      drCard('dbi-dr-s', 236, 190, 'standby', 'mode', 'why') +
      drCard('dbi-dr-r', 474, 292, 'replica · Osaka', 'mode', 'lag') +
      DR_EV.map(function (e, i) { return dr.I('dbi-dr-e' + i, 20, 200 + i * 24, '<b>' + e[0] + '</b><span>' + e[1] + '</span>', { w: 470, h: 21, cls: 'dbi-row blue' }); }).join('') +
      dr.I('dbi-dr-find', 20, 200, '<div class="hd">drill findings → actions</div>' +
        '<div class="dbi-kv"><i>1</i><b>batch host hard-coded → move to config</b></div>' +
        '<div class="dbi-kv"><i>2</i><b>DNS switch by hand (9 min) → script it</b></div>' +
        '<div class="dbi-kv"><i>3</i><b>failback to Tokyo → rehearse next month</b></div>', { w: 470, cls: 'card green' }) +
      dr.I('dbi-dr-tg', 510, 200, '<div class="hd">targets (fictional contract)</div>' +
        '<div class="dbi-kv"><i>RPO ≤ 60 s</i><b id="dbi-dr-tg1">–</b></div>' +
        '<div class="dbi-kv"><i>RTO ≤ 60 min</i><b id="dbi-dr-tg2">–</b></div>', { w: 270, cls: 'card purple' }) +
      dr.note('dbi-dr-n', 510, 316, 270) +
      dr.moral('dbi-dr-moral', 404, 'A failover plan you have not rehearsed is only a hope'),
    steps: [
      { line: 0, say: 'Kumo Pay runs PostgreSQL in <b>Tokyo</b>: a primary, a <b>sync standby</b> in another zone, and an <b>async replica</b> in <b>Osaka</b> for a regional disaster.', run: function (a) {
        drPaint(a, {});
        H.say(a, 'dbi-dr-n', 'blue', 'Zone failure: switch to the standby, nothing lost. Region failure: Osaka, losing at most the replica lag.');
      }, wait: 4000 },
      { line: 0, say: 'The contract sets the targets: lose at most <b>60 seconds</b> of data (RPO) and be back within <b>60 minutes</b> (RTO).', run: function (a) {
        drPaint(a, { tg: true });
        H.say(a, 'dbi-dr-n', 'purple', 'Japanese financial clients often ask for designs that follow the FISC security guidelines and for regular DR tests with a written report. Check the official source for current requirements.');
      }, wait: 4600 },
      { line: [1, 2, 3], say: 'Before the drill, measure the Tokyo → Osaka lag over a busy week. The worst sample is <b>' + DR_WORST.toFixed(1) + ' s</b>, well inside the 60-second RPO.', run: function (a) {
        drPaint(a, { tg: true, lag: 'worst ' + DR_WORST.toFixed(1) + ' s ✓', rb: '0.8–4.0 s' });
        H.say(a, 'dbi-dr-n', 'green', 'Lag is the data an unplanned failover would lose. Measure it at peak, not at night.');
      }, wait: 4000 },
      { line: [4, 5], say: '10:00 the drill starts and clients are told. 10:02 writes are <b>stopped</b> with a maintenance page, so the planned switch loses nothing.', run: function (a) {
        drPaint(a, { n: 2, tg: true, lag: 'worst 4.0 s ✓', rb: 'catching up', pa: 'writes stopped', pt: 'gray' });
        H.say(a, 'dbi-dr-n', 'blue', 'The RTO clock starts when writes stop.');
      }, wait: 3800 },
      { line: [6, 7], say: '10:04 Osaka has replayed everything: <b>lag 0</b>. 10:06 the Osaka replica is <b>promoted</b> and becomes the new primary.', run: function (a) {
        drPaint(a, { n: 4, tg: true, lag: 'worst 4.0 s ✓', pa: 'writes stopped', pt: 'gray', rh: 'NEW PRIMARY · Osaka', ra: 'takes writes', rb: '0', rt: 'green' });
        a.flash('dbi-dr-r');
        H.say(a, 'dbi-dr-n', 'green', 'In PostgreSQL: pg_promote(), or the failover command of your HA tool or cloud service.');
      }, wait: 4000 },
      { line: 8, say: '10:15 <b>DNS</b> is switched, so applications now connect to Osaka. This step was done <b>by hand</b> and took 9 minutes.', run: function (a) {
        drPaint(a, { n: 5, tg: true, lag: 'worst 4.0 s ✓', pa: 'old primary', pt: 'gray', rh: 'NEW PRIMARY · Osaka', ra: 'takes writes', rb: '0', rt: 'green' });
        H.say(a, 'dbi-dr-n', 'amber', 'Keep DNS TTLs short for database endpoints, or connections stay pointed at Tokyo.');
      }, wait: 3800 },
      { line: [9, 10], say: '10:31 a nightly batch job <b>fails</b>: its Tokyo database host was hard-coded. Fixed at 10:36 and rerun. This is exactly what drills are for.', run: function (a) {
        drPaint(a, { n: 7, tg: true, lag: 'worst 4.0 s ✓', pa: 'old primary', pt: 'gray', rh: 'NEW PRIMARY · Osaka', ra: 'takes writes', rb: '0', rt: 'green' });
        H.say(a, 'dbi-dr-n', 'red', 'Finding 1. In a real disaster, this job would have failed silently for days.');
      }, wait: 4000 },
      { line: [11, 12, 13, 14, 15, 16], say: '10:38 smoke tests pass and the service is back. RTO = 10:38 − 10:02 = <b>' + DR_RTOM + ' minutes</b>, inside the 60-minute target.', run: function (a) {
        drPaint(a, { n: 8, tg: true, tgt: 'green', lag: 'worst 4.0 s ✓', rto: DR_RTOM + ' min ✓', pa: 'old primary', pt: 'gray', rh: 'NEW PRIMARY · Osaka', ra: 'takes writes', rb: '0', rt: 'green' });
        H.say(a, 'dbi-dr-n', 'green', 'Both targets met, with evidence: timestamps, lag samples and test results.');
      }, wait: 4000 },
      { line: 16, say: 'The drill report lists findings and actions with owners: config instead of hard-coded hosts, a script for the DNS switch, and a rehearsed <b>failback</b> to Tokyo.', run: function (a) {
        drPaint(a, { find: true, tg: true, tgt: 'green', lag: 'worst 4.0 s ✓', rto: DR_RTOM + ' min ✓', pa: 'old primary', pt: 'gray', rh: 'NEW PRIMARY · Osaka', ra: 'takes writes', rb: '0', rt: 'green' });
        H.say(a, 'dbi-dr-n', 'blue', 'Failback is a second failover. It needs its own plan and its own drill.');
      }, wait: 4200 },
      { line: 0, say: 'Every drill makes the real disaster shorter. Repeat it on a schedule, and after every big architecture change.', run: function (a) {
        drPaint(a, { find: true, tg: true, tgt: 'green', lag: 'worst 4.0 s ✓', rto: DR_RTOM + ' min ✓', pa: 'old primary', pt: 'gray', rh: 'NEW PRIMARY · Osaka', ra: 'takes writes', rb: '0', rt: 'green' }, ['dbi-dr-moral']);
        a.hide('dbi-dr-n');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'slow-query-incident': {
      facts: [['p95 latency', 'The time under which 95% of requests finish; it shows what most unlucky users feel.'],
        ['pg_stat_statements', 'PostgreSQL extension that totals calls and time per normalized query.'],
        ['CREATE INDEX CONCURRENTLY', 'Builds an index without blocking writes; slower, and not allowed inside a transaction block.'],
        ['障害報告書', 'Incident report, commonly expected by Japanese clients: timeline, impact, cause, prevention.']],
      pitfalls: ['Restarting the database first: the evidence disappears and the problem returns.',
        'Adding a plain CREATE INDEX on a busy table during business hours and blocking every write.',
        'Fixing the symptom but skipping the prevention actions in the report.'],
      uses: ['Sale-day or campaign-day incidents in e-commerce.',
        'Reviewing migrations for dropped or renamed indexes before release.'],
      interview: [{ q: 'A query suddenly got slow. Where do you start?', a: 'Confirm with metrics where time goes, find the top query in the query stats, then compare its EXPLAIN ANALYZE plan with what you expect.' },
        { q: 'Why use CREATE INDEX CONCURRENTLY in production?', a: 'It avoids locking out writes during the build, so the application keeps working; you accept a slower build.' }]
    },
    'vacuum-bloat': {
      facts: [['Bloat', 'Space in tables and indexes taken by dead row versions or empty pages.'],
        ['xmin horizon', 'The oldest snapshot still needed; vacuum cannot remove versions newer than it.'],
        ['idle in transaction', 'A session with an open transaction that is doing nothing.'],
        ['pg_repack', 'Extension that rebuilds tables and indexes online, with only short locks.']],
      pitfalls: ['Running VACUUM FULL on a busy table in business hours: it holds an exclusive lock for the whole rewrite.',
        'Turning autovacuum off to “save resources”.',
        'Killing sessions without asking the owner or checking what they do.'],
      uses: ['Queue and status tables with many updates.',
        'Capacity planning: dead-row ratios and oldest-transaction age on the main dashboard.'],
      interview: [{ q: 'Autovacuum runs but dead rows keep growing. Why?', a: 'Something holds back the xmin horizon: a long or idle-in-transaction session, an old replication slot, or a long query on a replica with feedback on.' },
        { q: 'Does VACUUM return disk space to the operating system?', a: 'Usually not; it makes space reusable inside the table. VACUUM FULL or pg_repack rewrites the table to shrink the file.' }]
    },
    'dr-drill': {
      facts: [['DR drill', 'A planned, timed failover test that proves the recovery plan works.'],
        ['RPO / RTO', 'Maximum data loss and maximum downtime agreed with the business or client.'],
        ['Failback', 'Moving service back to the original site after a failover.'],
        ['FISC guidelines', 'Security guidelines widely used by Japanese financial institutions; check the official source for current content.']],
      pitfalls: ['Testing only the database and forgetting jobs, DNS, secrets and connection strings.',
        'Measuring lag at night when it is low and promising an RPO that peak traffic breaks.',
        'Never rehearsing failback, then staying in the DR region for months.'],
      uses: ['Yearly DR tests for banks, payment and insurance systems in Japan.',
        'Tokyo and Osaka cloud regions as primary and DR sites.'],
      interview: [{ q: 'How do you measure the RTO in a drill?', a: 'From the moment service stops (writes stopped or failure declared) until smoke tests pass on the new primary, using recorded timestamps.' },
        { q: 'Why is an async cross-region replica common for DR?', a: 'A sync replica far away would add a long round trip to every commit; async keeps commits fast and accepts losing the small lag in a regional disaster.' }]
    }
  });
})();
