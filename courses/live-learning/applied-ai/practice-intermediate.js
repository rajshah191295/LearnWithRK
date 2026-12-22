/* Applied AI track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'demand-forecasting': {
    quiz: [
      { q: 'Why does the lesson hide the last 4 weeks before comparing methods?', o: ['To make the chart shorter', 'So each method is scored on weeks it never saw, like a real future', 'Because recent weeks are always wrong', 'MAPE only works on 4 values'], a: 1,
        why: 'Scoring a method on data it was fitted on hides how wrong it will be on the future. A held-out block of the latest weeks is an honest test.' },
      { q: 'A week sold 250 cartons and the forecast was 240. What is that week’s absolute percentage error?', o: ['10%', '2.5%', '4%', '0.4%'], a: 2,
        why: '|250 − 240| ÷ 250 = 0.04 = 4%. MAPE is the mean of these over all test weeks.' },
      { q: 'Why does the moving average forecast do badly here?', o: ['It is flat, so it misses both the upward trend and the payday spike', 'It uses too many weeks', 'It always predicts zero', 'It cannot be computed on 12 weeks'], a: 0,
        why: 'The mean of the last 4 weeks is one number repeated, so it cannot follow growth or the 4-week cycle.' },
      { q: 'The forecast is 305.4, safety stock 11.2 and 40 cartons are on hand. How many should FreshCo order?', o: ['305', '265', '357', '277'], a: 3,
        why: '305.4 + 11.2 − 40 = 276.6, rounded up to 277 so the target is never missed by a fraction.' }
    ],
    tryit: {
      task: 'Write <code>backtest(sales, stock)</code> that returns <code>(short, left_over)</code>: the cartons you could not sell because stock ran out, and the cartons left unsold. Compare the old rule (stock = last week’s sales) with forecast + safety stock on the lesson’s 4 test weeks. You should get <code>(66, 48)</code> and <code>(0, 26)</code>.',
      hint: 'For each week, short is <code>max(0, sold - stock)</code> and left over is <code>max(0, stock - sold)</code>. The old rule’s stock for the test weeks is sales of weeks 12–15 shifted by one: <code>sales[11:15]</code>.',
      solution: [
        'import numpy as np',
        '',
        'def backtest(sold, stock):',
        '    sold, stock = np.array(sold), np.array(stock)',
        '    short = np.maximum(0, sold - stock).sum()',
        '    left = np.maximum(0, stock - sold).sum()',
        '    return int(short), int(left)',
        '',
        'sales = [234, 189, 188, 218, 245, 222, 202, 242,',
        '         276, 231, 223, 265, 287, 259, 239, 283]',
        'test = sales[12:]',
        'old = sales[11:15]                    # last week’s sales',
        'new = [297, 260, 250, 287]            # ceil(pred + 11.2)',
        'print(backtest(test, old))            # (66, 48)',
        'print(backtest(test, new))            # (0, 26)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'document-ai': {
    quiz: [
      { q: 'What does OCR give the pipeline?', o: ['A finished database record', 'The vendor’s bank details', 'Words, their positions on the page and a confidence for each', 'A decision to pay the invoice'], a: 2,
        why: 'OCR turns pixels into text with boxes and confidences. A separate step maps those words to named fields.' },
      { q: 'The total was read with confidence 0.62 and the threshold is 0.90. What happens?', o: ['It goes to a human reviewer', 'It is saved as it is', 'The whole invoice is deleted', 'The threshold is lowered automatically'], a: 0,
        why: 'Fields below the threshold are routed to a person, who sees just that crop and corrects it.' },
      { q: 'Why add the rule “subtotal + tax = total” when the model already gives confidences?', o: ['Rules make OCR faster', 'A model can be confidently wrong, and rules catch numbers that do not fit together', 'Rules replace the need for OCR', 'Confidence scores are always 1.0'], a: 1,
        why: 'Confidence is about one field. Cross-field rules check that the document is consistent, catching misreads (and errors on the paper itself).' },
      { q: 'Which number best shows the business value of this pipeline?', o: ['The size of the scanned image', 'The number of OCR words', 'The model’s parameter count', 'The straight-through rate and the human hours saved'], a: 3,
        why: 'Value is measured in outcomes: share of invoices with no human touch, and hand work going from 120 h to 6 h a month.' }
    ],
    tryit: {
      task: 'Write <code>route(fields, threshold)</code> where <code>fields</code> maps a name to <code>(value, confidence)</code> and also holds <code>"lines"</code> as a list of <code>(qty, price)</code>. Return the list of field names a human must review: low confidence, or failing the rule <code>subtotal + tax == total</code>. Work in <b>cents</b> to avoid float surprises. The lesson’s invoice should return <code>["total"]</code>.',
      hint: 'Convert money with <code>round(x * 100)</code>. Collect names where <code>conf &lt; threshold</code>, then add <code>"total"</code> if the sum rule fails and it is not already in the list.',
      solution: [
        'def cents(x):',
        '    return round(x * 100)',
        '',
        'def route(f, threshold=0.90):',
        '    review = [k for k, (v, c) in f.items() if c < threshold]',
        '    sub, tax, tot = (cents(f[k][0]) for k in ("subtotal", "tax", "total"))',
        '    lines = sum(q * cents(p) for q, p in f["lines"][0])',
        '    if lines != sub and "subtotal" not in review:',
        '        review.append("subtotal")',
        '    if sub + tax != tot and "total" not in review:',
        '        review.append("total")',
        '    return review',
        '',
        'invoice = {',
        '    "vendor": ("Maple Office Co.", 0.98),',
        '    "lines": ([(12, 45.0), (4, 120.0), (3, 45.0)], 0.97),',
        '    "subtotal": (1155.00, 0.95),',
        '    "tax": (115.50, 0.94),',
        '    "total": (1210.50, 0.62),',
        '}',
        'print(route(invoice))        # [\'total\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'support-assistant': {
    quiz: [
      { q: 'Why does the assistant answer <b>only</b> from retrieved help articles?', o: ['It is cheaper to run', 'So every claim is grounded in real policy and can be checked through its citation', 'Because the model cannot write free text', 'To make the reply longer'], a: 1,
        why: 'Without grounding, a model can invent cut-off times, prices or refund rules. Citations let an agent or a check verify each sentence.' },
      { q: 'Intent confidence is 0.96 and the top article scores 0.92. Using <code>min()</code>, what is the confidence?', o: ['0.92', '0.96', '0.94', '1.88'], a: 0,
        why: 'The reply is only as trustworthy as its weakest link, so the lesson takes the minimum: 0.92.' },
      { q: 'A ticket has confidence 0.90 but urgency <b>high</b>. With the lesson’s rule, where does it go?', o: ['Auto-sent, because 0.90 ≥ 0.85', 'It is closed with no reply', 'To an agent, with the draft ready', 'Back to the customer to rewrite'], a: 2,
        why: 'Auto-send needs both enough confidence and urgency that is not high. Urgent cases always get a person.' },
      { q: '5 of 8 tickets were auto-sent, but one customer reopened theirs. What is the deflection rate?', o: ['62.5%', '100%', '37.5%', '50%'], a: 3,
        why: 'Only tickets solved without an agent <b>and</b> not reopened count: 4 / 8 = 50%.' }
    ],
    tryit: {
      task: 'Write <code>route(ticket, threshold=0.85)</code> that returns <code>"auto"</code> or <code>"agent"</code> from a dict with <code>p_intent</code>, <code>top_score</code>, <code>grounded</code> and <code>urgency</code>. Then write <code>deflection(tickets)</code> that counts tickets routed <code>"auto"</code> and not reopened. Test it on a few tickets of your own.',
      hint: 'Confidence is <code>min(p_intent, top_score)</code> when grounded, else 0. Auto-send only when confidence ≥ threshold and urgency is not <code>"high"</code>.',
      solution: [
        'def route(t, threshold=0.85):',
        '    conf = min(t["p_intent"], t["top_score"]) if t["grounded"] else 0.0',
        '    if conf >= threshold and t["urgency"] != "high":',
        '        return "auto"',
        '    return "agent"',
        '',
        'def deflection(tickets):',
        '    solved = [t for t in tickets',
        '              if route(t) == "auto" and not t["reopened"]]',
        '    return len(solved) / len(tickets)',
        '',
        'tickets = [',
        '    dict(p_intent=.96, top_score=.92, grounded=True, urgency="medium", reopened=False),',
        '    dict(p_intent=.95, top_score=.90, grounded=True, urgency="high", reopened=False),',
        '    dict(p_intent=.71, top_score=.80, grounded=True, urgency="low", reopened=False),',
        '    dict(p_intent=.93, top_score=.88, grounded=True, urgency="low", reopened=True),',
        ']',
        'print([route(t) for t in tickets])   # auto, agent, agent, auto',
        'print(deflection(tickets))           # 0.25'
      ].join('\n'),
      lang: 'python'
    }
  }
});
