/* Graph ML & Knowledge Graphs track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. All companies and data are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'graph-rag': {
    quiz: [
      { q: 'Why did plain vector search fail on “which customers are affected if Kitaboshi Metals stops shipping?”', o: ['The vector index was empty', 'The answer was three relationships away, and no single chunk connected supplier and customers', 'Vector search cannot read company names', 'The question was too short'], a: 1,
        why: 'Similar text mentions the supplier, but the customers are linked through parts and products. Only walking those edges finds them.' },
      { q: 'What is the first step of GraphRAG after receiving the question?', o: ['Link the entity named in the question to a node', 'Send the whole graph to the model', 'Delete old facts', 'Ask the user for Cypher'], a: 0,
        why: 'Entity linking finds the starting node. If it picks the wrong node, every later step is wrong too, so it deserves checks.' },
      { q: 'Why pass facts to the model as numbered items?', o: ['Numbers make prompts shorter', 'The model can cite them, and people or code can check each claim against the graph', 'Models only read lists', 'It hides the facts from the user'], a: 1,
        why: 'Citations turn the answer into something auditable. Code can also reject answers that cite ids that were never sent.' },
      { q: 'A 3-hop walk from a large distributor returns 2 million rows. What should the pipeline do?', o: ['Send them all to the model', 'Switch off the graph', 'Cap hops and rows, rank or filter the paths, and say when results were cut', 'Retry until it is smaller'], a: 2,
        why: 'Hub nodes make walks explode. Limits, ranking (for example by order value) and an honest “results truncated” note keep answers useful.' }
    ],
    tryit: {
      task: '<b>Build the facts block.</b> Starting from the supplier, walk SUPPLIES → USED_IN → ORDERED_BY over the edge list below, collect the edges you used as numbered facts, and print the affected customers.',
      hint: 'Keep a frontier set per hop. For each hop, take the edges whose source is in the frontier and whose relation matches; their targets form the next frontier.',
      solution: [
        'E = [("Kitaboshi", "SUPPLIES", "P-17"), ("Kitaboshi", "SUPPLIES", "P-22"),',
        '     ("P-17", "USED_IN", "Drone X2"), ("P-22", "USED_IN", "Drone X2"),',
        '     ("P-22", "USED_IN", "Arm R5"), ("Drone X2", "ORDERED_BY", "Aozora"),',
        '     ("Drone X2", "ORDERED_BY", "Minato"), ("Arm R5", "ORDERED_BY", "Kawa"),',
        '     ("Sora Steel", "SUPPLIES", "P-30")]',
        'frontier, facts = {"Kitaboshi"}, []',
        'for rel in ("SUPPLIES", "USED_IN", "ORDERED_BY"):',
        '    used = [e for e in E if e[0] in frontier and e[1] == rel]',
        '    facts += used',
        '    frontier = {e[2] for e in used}',
        'for i, (a, r, b) in enumerate(facts, 1):',
        '    print(f"[f{i}] {a} {r} {b}")',
        'print(sorted(frontier))     # [\'Aozora\', \'Kawa\', \'Minato\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'fraud-rings': {
    quiz: [
      { q: 'Why did every account pass the per-account rules?', o: ['The rules were switched off', 'Each account was kept small and normal; the signal is in what they share', 'The accounts were old', 'Graphs hide account data'], a: 1,
        why: 'Rings spread activity over many accounts. Their shared devices, phones and money flows only show up when the accounts are connected.' },
      { q: 'Why is a shared IP address treated as weak evidence?', o: ['IP addresses cannot be stored in a graph', 'IP addresses change every second', 'They are never logged', 'Many honest users share one IP: offices, dormitories, mobile networks'], a: 3,
        why: 'A shared IP often means a shared network, not shared control. Devices and phone numbers are much more specific.' },
      { q: 'With the lesson’s score (0.4 × strong link + 0.3 × share new + 0.3 × share with chargebacks), what does a group with a strong link, 4 of 4 new accounts and 1 of 4 with chargebacks score?', o: ['0.70', '0.775', '0.85', '1.00'], a: 1,
        why: '0.4 × 1 + 0.3 × 1 + 0.3 × 0.25 = 0.4 + 0.3 + 0.075 = 0.775, above the 0.6 review line.' },
      { q: 'What is a sensible first action for a flagged group?', o: ['Hold payouts and send the subgraph to an analyst for review', 'Close all accounts at once', 'Ignore it until a customer complains', 'Block every account on the same IP'], a: 0,
        why: 'Holding money limits loss while a person checks the evidence. Automatic closure hurts innocent users and gives no learning signal.' }
    ],
    tryit: {
      task: '<b>Group the accounts.</b> Using union-find over strong identifiers only (prefixes <code>dv-</code> and <code>ph-</code>), print every group with two or more accounts.',
      hint: 'Union each account with its identifier node, then group accounts by their root. Skip identifiers that start with ip-.',
      solution: [
        'links = [("a1", "dv-7"), ("a2", "dv-7"), ("a3", "dv-7"), ("a3", "ph-3"),',
        '         ("a4", "ph-3"), ("a4", "dv-9"), ("a5", "dv-9"),',
        '         ("a6", "ip-1"), ("a7", "ip-1"), ("b1", "ph-8"), ("b2", "ph-8")]',
        'parent = {}',
        'def find(x):',
        '    parent.setdefault(x, x)',
        '    while parent[x] != x:',
        '        x = parent[x]',
        '    return x',
        'for acct, ident in links:',
        '    if ident.startswith(("dv-", "ph-")):',
        '        parent[find(acct)] = find(ident)',
        'groups = {}',
        'for acct in sorted({a for a, _ in links}):',
        '    groups.setdefault(find(acct), []).append(acct)',
        'print([g for g in groups.values() if len(g) >= 2])',
        '# [[\'a1\', \'a2\', \'a3\', \'a4\', \'a5\'], [\'b1\', \'b2\']]'
      ].join('\n'),
      lang: 'python'
    }
  },
  'kg-operations': {
    quiz: [
      { q: 'What was the root cause of the bad merges at Komorebi Mart?', o: ['A database crash', 'A feed renamed corp_id, so the matcher silently fell back to names', 'Too many customers', 'A slow network'], a: 1,
        why: 'The missing ID was not treated as an error. A silent fallback to name matching merged different companies with the same name.' },
      { q: 'Why could the shop recover recommendations within minutes?', o: ['It rebuilt the graph from scratch', 'Each load was a new graph version, so apps could switch back to the last good one', 'It turned off search', 'It asked suppliers to resend data'], a: 1,
        why: 'Versioned loads make rollback a pointer change. Repair can then happen calmly, without users waiting.' },
      { q: 'With a 30-night median of 120 merges and a stop line of 3 × the median, which load is stopped?', o: ['300 merges', '350 merges', '360 merges', '400 merges'], a: 3,
        why: '3 × 120 = 360. The check stops loads with more than 360 merges, so 400 is held for review.' },
      { q: 'What makes it possible to undo thousands of wrong merges precisely?', o: ['A merge log that records the source records and rule of every merge', 'Daily backups only', 'Asking customers', 'Deleting the graph'], a: 0,
        why: 'Provenance tells you exactly which records were joined and why, so each merge can be split and replayed.' }
    ],
    tryit: {
      task: '<b>Write the guard rails.</b> Implement <code>check_feed(rows)</code> that raises if a required field is missing, and <code>check_load(merges, history)</code> that raises if merges are more than 3 × the median of the history. Test both with the data below.',
      hint: 'Use set difference for missing fields and statistics.median for the history. Wrap each call in try/except to print the message.',
      solution: [
        'import statistics',
        'REQUIRED = {"corp_id", "name", "prefecture"}',
        'def check_feed(rows):',
        '    missing = REQUIRED - set(rows[0])',
        '    if missing:',
        '        raise ValueError(f"feed schema changed: {sorted(missing)}")',
        'def check_load(merges, history):',
        '    limit = 3 * statistics.median(history)',
        '    if merges > limit:',
        '        raise RuntimeError(f"{merges} merges > {limit}: hold the load")',
        'feed = [{"company_id": "C9", "name": "Aoba Tea", "prefecture": "Shizuoka"}]',
        'for test in (lambda: check_feed(feed), lambda: check_load(4800, [110, 120, 130])):',
        '    try:',
        '        test()',
        '    except (ValueError, RuntimeError) as e:',
        '        print("stopped:", e)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
