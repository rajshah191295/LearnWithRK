/* Multimodal AI track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mm-receipts': {
    quiz: [
      { q: 'OCR gives 5 name lines (one is a wrapped “(egg)”) and 4 prices. v1 zips them in order. What goes wrong?', o: ['Nothing', 'Only the total is wrong', 'The tax rate changes', 'Every price after the wrapped line is paired with the wrong name'], a: 3,
        why: 'The extra name line shifts the pairing: “(egg)” gets the notebook’s price, the notebook gets the pen’s, and the pen gets none.' },
      { q: 'Food items total ¥1,680 at 8% and other items ¥450 at 10%, both rounded down. What is the total with tax?', o: ['¥2,130', '¥2,300', '¥2,309', '¥2,343'], a: 2,
        why: '1,680 × 0.08 = 134.4 → 134; 450 × 0.10 = 45. 1,680 + 450 + 134 + 45 = 2,309.' },
      { q: 'Why is a passing sum check not enough?', o: ['Swapped prices between items still add up to the same total', 'Sums are always wrong', 'Tax is not included', 'It is too slow'], a: 0,
        why: 'Arithmetic checks catch missing or misread numbers, but not which name owns which price. Only item-level labels catch that.' },
      { q: 'v1 gets 9 of 20 receipts’ line items right and v2 gets 17. What should the report show?', o: ['Only the overall accuracy', 'Per-field accuracy: 45% vs 85% for line items, next to merchant, date, tax and total', 'Only the total field', 'Nothing until 100 receipts'], a: 1,
        why: 'Per-field scores show exactly where the gain is; an overall number would hide that line items were the weak field.' }
    ],
    tryit: {
      task: 'Write <code>rows(words, tol=8)</code> and <code>items(rws)</code> as in the lesson, run them on the receipt words below, and print the items and the total with tax. The items should be 4, with <code>"Sandwich * (egg)"</code> at ¥480, and the total 2309.',
      hint: 'Sort by y; start a new row when the y gap is larger than <code>tol</code>. In items, a row without a right-hand amount extends the previous name. Item rows are <code>rows(...)[2:-3]</code>.',
      solution: [
        'W = [("KISSA MORI", 62, 14),',
        '     ("2026-11-14", 52, 34),',
        '     ("Coffee beans", 12, 66),',
        '     ("*", 112, 66),',
        '     ("1,200", 186, 66),',
        '     ("Sandwich", 12, 88), ("*", 112, 88),',
        '     ("480", 186, 88), ("(egg)", 24, 106),',
        '     ("Notebook", 12, 130),',
        '     ("300", 186, 130),',
        '     ("Pen", 12, 152), ("150", 186, 152),',
        '     ("8% tax", 12, 186), ("134", 186, 186),',
        '     ("10% tax", 12, 206), ("45", 186, 206),',
        '     ("TOTAL", 12, 236),',
        '     ("2,309", 186, 236)]',
        '',
        'Y = lambda w: w[2]',
        'def rows(words, tol=8):',
        '    out, last = [], -99',
        '    for w in sorted(words, key=Y):',
        '        if w[2] - last > tol:',
        '            out.append([])',
        '        out[-1].append(w)',
        '        last = w[2]',
        '    return out',
        '',
        'def items(rws):',
        '    got = []',
        '    for r in rws:',
        '        L = [t for t, x, _ in r if x < 150]',
        '        R = [t for t, x, _ in r if x >= 150]',
        '        if R:',
        '            p = int(R[0].replace(",", ""))',
        '            got.append([" ".join(L), p])',
        '        elif got:',
        '            got[-1][0] += " " + " ".join(L)',
        '    return got',
        '',
        'its = items(rows(W)[2:-3])',
        'food = sum(p for n, p in its if "*" in n)',
        'rest = sum(p for n, p in its) - food',
        't8, t10 = int(food * .08), int(rest * .10)',
        'print(its)',
        'print(food + rest + t8 + t10)   # 2309'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mm-photo-search': {
    quiz: [
      { q: 'The top 3 photos are: oak chair (front), oak chair (side), oak stool. After keeping one photo per product, what is the top 2?', o: ['oak chair, oak chair', 'oak stool, black chair', 'oak chair, black chair', 'oak chair, oak stool'], a: 3,
        why: 'The side photo is the same product as the front photo, so it is dropped; the stool moves up to second place.' },
      { q: '5 test photos; the right product is in the top 3 for 4 of them. What is recall@3?', o: ['0.4', '0.6', '0.8', '1.0'], a: 2,
        why: 'recall@3 = queries with a hit in the top 3 ÷ all queries = 4 / 5 = 0.8.' },
      { q: 'Which test set is best for a “search by photo” feature?', o: ['Catalogue photos used as queries', 'Real shopper-style photos with labels, including dark and blurry ones', 'Random photos from the web', 'Only the 10 best-selling products'], a: 1,
        why: 'Queries in production look nothing like studio catalogue shots. Test on what users will really send, and keep hard slices.' },
      { q: 'Why embed catalogue photos offline?', o: ['So each search only embeds the one query photo and compares vectors', 'To make them smaller on screen', 'Because the encoder cannot run at search time', 'To remove duplicates'], a: 0,
        why: 'Catalogue vectors do not change per search. Compute them once and store them in an index; a search then costs one encoder call plus a vector lookup.' }
    ],
    tryit: {
      task: 'Using the five test cases from the lesson (top-5 photo indexes and the correct product), write <code>recall_at(k, tests, dedupe)</code> and print recall@1 and recall@3 with and without collapsing to one photo per product. You should get 0.4 / 0.4 without and 0.4 / 0.8 with.',
      hint: 'Map photo indexes to product ids with <code>PID</code>. To collapse, walk the list and keep a product only the first time you see it.',
      solution: [
        'PID = ["P1", "P1", "P2", "P3",',
        '       "P4", "P4", "P5", "P6"]',
        'TESTS = [([0, 1, 3, 2, 5], "P1"),',
        '         ([3, 0, 1, 4, 5], "P4"),',
        '         ([6, 5, 4, 2, 7], "P5"),',
        '         ([0, 1, 3, 2, 7], "P2"),',
        '         ([6, 2, 5, 3, 4], "P6")]',
        '',
        'def products(got, dedupe):',
        '    out = []',
        '    for i in got:',
        '        p = PID[i]',
        '        if not dedupe or p not in out:',
        '            out.append(p)',
        '    return out',
        '',
        'def recall_at(k, tests, dedupe):',
        '    hit = [gold in products(g, dedupe)[:k]',
        '           for g, gold in tests]',
        '    return sum(hit) / len(hit)',
        '',
        'for d in (False, True):',
        '    print(d, recall_at(1, TESTS, d),',
        '          recall_at(3, TESTS, d))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mm-eval': {
    quiz: [
      { q: 'v1 passes 28 of 40 photos and v2 passes 33. What are the overall pass rates?', o: ['70% and 82.5%', '28% and 33%', '70% and 80%', '75% and 82.5%'], a: 0,
        why: '28 / 40 = 70%; 33 / 40 = 82.5%.' },
      { q: 'Low light falls from 6/10 to 4/10. The gate allows a drop of at most 10 points per slice. Does v2 pass?', o: ['Yes, the average went up', 'No — low light dropped 20 points', 'Yes, 4/10 is above zero', 'Only if text on image improved'], a: 1,
        why: '60% → 40% is a 20-point drop, more than the 10 allowed. The gate fails whatever the average does.' },
      { q: 'What is a good per-item check for alt text?', o: ['It is longer than 200 characters', 'It uses the word “image”', 'It names the product, invents nothing, and is short enough', 'A person liked it once'], a: 2,
        why: 'Clear, testable rules make a pass rate meaningful. Invented objects are the multimodal hallucinations from the advanced lessons.' },
      { q: 'With only 10 photos per slice, why be careful?', o: ['Small slices are always wrong', 'The gate cannot run', 'Slices must be equal to 40', 'Each photo is 10 points, so small differences may be chance'], a: 3,
        why: 'One photo changes a 10-item slice by 10 points. Grow the slices that drive release decisions.' }
    ],
    tryit: {
      task: 'Write <code>gate(new, old, floor=.75, drop=.10)</code> over per-slice pass rates. Check v2 against v1 (should fail), then build a <code>routed</code> result that uses v1’s score for <code>low_light</code> and v2 elsewhere, and check it (should pass). Print the failing slices too.',
      hint: 'The average is <code>sum(new.values()) / len(new)</code> (slices are the same size). A slice is worse when <code>old[s] - new[s] &gt; drop</code>; add a tiny tolerance for floats.',
      solution: [
        'V1 = {"studio": .9, "phone": .8,',
        '      "low_light": .6, "text": .5}',
        'V2 = {"studio": 1.0, "phone": 1.0,',
        '      "low_light": .4, "text": .9}',
        '',
        'def worse(new, old, drop=.10):',
        '    return [s for s in new',
        '            if old[s] - new[s]',
        '            > drop + 1e-9]',
        '',
        'def gate(new, old, floor=.75, drop=.10):',
        '    avg = sum(new.values()) / len(new)',
        '    return avg >= floor and not worse(',
        '        new, old, drop)',
        '',
        'routed = dict(V2, low_light=V1["low_light"])',
        'print(gate(V2, V1), worse(V2, V1))',
        '# False [\'low_light\']',
        'print(gate(routed, V1))   # True (0.875)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
