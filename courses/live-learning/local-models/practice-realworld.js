/* Small & Local Models track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All companies, prices and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hybrid-router': {
    quiz: [
      { q: 'Thresholds 0.60, 0.75 and 0.90 score 91.0%, 95.2% and 96.4%. The bar is 95%. Which do you pick?', o: ['0.60: cheapest', '0.75: the cheapest that passes', '0.90: most accurate', 'Send everything to the cloud'], a: 1,
        why: 'Only 0.75 and 0.90 pass; 0.75 sends 18% to the cloud instead of 41%, so it meets the bar at the lowest cost ($258 vs $396).' },
      { q: 'What does “calibrated” confidence mean?', o: ['The score is always above 0.5', 'The score was set by a person', 'Cases scored around 0.8 turn out right about 80% of the time', 'The model never escalates'], a: 2,
        why: 'Routing on confidence only works if the number means what it says. Check it on a labelled test set, not by trust.' },
      { q: 'Why mask names and policy numbers before escalating, and what is masking NOT?', o: ['It is not anonymisation: free text can still identify someone', 'It makes the cloud model more accurate', 'It is required by every cloud provider', 'It replaces the need for a contract'], a: 0,
        why: 'Masking reduces what leaves; it does not make the data anonymous. Contracts, data region, logging and local law still matter.' },
      { q: 'The weekly escalation rate jumps from 18% to 31% after a product launch. What does it most likely mean?', o: ['The cloud model got cheaper', 'The threshold reset itself', 'Staff stopped checking drafts', 'The local model is seeing new kinds of email it is unsure about'], a: 3,
        why: 'New topics lower local confidence. Costs rise and it signals the need for new examples, fine-tuning or a review of the threshold.' }
    ],
    tryit: {
      task: '<b>Pick the threshold.</b> 50,000 emails a month, $120 fixed local cost, an example cloud price of $5 per 1,000. Test results: 0.50 → 3,000 escalated, 88%; 0.70 → 9,000, 93%; 0.80 → 14,000, 95%; 0.95 → 30,000, 97%. The bar is 94%. Find the cheapest passing threshold and compare with all-cloud.',
      hint: 'Keep thresholds with accuracy ≥ 0.94, then take the one with the lowest fixed + escalated ÷ 1000 × price.',
      solution: [
        'GRID = {0.50: (3_000, 0.88), 0.70: (9_000, 0.93),',
        '        0.80: (14_000, 0.95), 0.95: (30_000, 0.97)}',
        '',
        'def monthly(n, fixed=120, price=5):',
        '    return fixed + n / 1000 * price',
        '',
        'ok = [t for t, (n, acc) in GRID.items() if acc >= 0.94]',
        'best = min(ok, key=lambda t: monthly(GRID[t][0]))',
        'print(best, monthly(GRID[best][0]))  # 0.8 190.0',
        'print(50_000 / 1000 * 5)             # all cloud 250.0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'edge-rollout': {
    quiz: [
      { q: 'Version 2 beats version 1 on a general benchmark (84 vs 78). What should decide whether it ships?', o: ['The benchmark alone', 'Its score on your own test set for the task, such as Japanese addresses', 'The size of the file', 'Which version is newer'], a: 1,
        why: 'General benchmarks may not cover your language or task. In the lesson, v2 dropped from 94% to 81% on the one thing the devices had to do.' },
      { q: 'Why could the team roll back in minutes, even on offline devices?', o: ['They re-downloaded v1 overnight', 'The devices had internet all day', 'v1 was still stored on every device, and one config flag switched back', 'v2 deleted itself'], a: 2,
        why: 'Keeping the last good model locally (two 3B int4 files fit easily) makes rollback a switch, not a download.' },
      { q: 'With 300 devices, how many get the model in a 5% first stage?', o: ['15', '30', '60', '75'], a: 0,
        why: '300 × 0.05 = 15 devices for two days, then 25% (75), then all 300, stopping automatically if corrections rise above 8 per 100.' },
      { q: 'What telemetry fits a privacy-first, on-device product?', o: ['Full recordings of every voice note', 'Screenshots of each report', 'Nothing at all', 'Counts and rates, such as corrections per 100 reports, per model version'], a: 3,
        why: 'Counts were enough to raise the alarm in the incident, without collecting user content that going local was meant to protect.' }
    ],
    tryit: {
      task: '<b>Simulate a staged rollout.</b> Write <code>rollout(stages, fixes, max_fix=8)</code> that walks through stages of devices and stops at the first stage whose corrections per 100 pass the limit. Try stages <code>[15, 75, 300]</code> with fixes <code>[5, 11, 0]</code> and <code>[5, 6, 7]</code>.',
      hint: 'Loop over zip(stages, fixes); return a “stopped” message as soon as fixes &gt; max_fix; return "done" after the loop.',
      solution: [
        'def rollout(stages, fixes, max_fix=8):',
        '    for devices, f in zip(stages, fixes):',
        '        if f > max_fix:',
        '            return f"stopped at {devices} devices"',
        '    return "done"',
        '',
        'print(rollout([15, 75, 300], [5, 11, 0]))  # stopped at 75 devices',
        'print(rollout([15, 75, 300], [5, 6, 7]))   # done'
      ].join('\n'),
      lang: 'python'
    }
  },

  'onprem-sizing': {
    quiz: [
      { q: '400 staff, 30% active in the peak hour, 6 questions each. What is the peak request rate?', o: ['0.02 req/s', '0.2 req/s', '2 req/s', '720 req/s'], a: 1,
        why: '400 × 0.30 × 6 = 720 requests an hour ÷ 3,600 s = 0.2 requests per second.' },
      { q: 'Requests arrive at 0.2 per second and each takes 15 s. By Little’s law, how many are in progress on average?', o: ['0.2', '1.3', '3', '15'], a: 2,
        why: 'L = λ × W = 0.2 × 15 = 3. Add headroom for bursts; the lesson planned 8 slots.' },
      { q: 'Option A (8B, 88%) and option B (32B, 93%) both pass the client’s 85% bar. What do you propose?', o: ['B, because it scores higher', 'Both, split by department', 'Neither until one reaches 95%', 'A, the smaller and cheaper option that meets the bar, with B as an upgrade path'], a: 3,
        why: 'The client set the bar. Meet it at the lowest cost and risk, and explain how to upgrade if needs grow.' },
      { q: 'What is most often missing from a first on-prem proposal?', o: ['Who patches, monitors and updates the servers and models', 'The GPU model name', 'A logo', 'The number of staff'], a: 0,
        why: 'Running models in-house moves operations work to the client or to you. Put it in the proposal with an owner and a cost.' }
    ],
    tryit: {
      task: '<b>Size a bigger client.</b> Write <code>size(staff, active, per_hour, busy, headroom=2)</code> that returns the request rate, the slots (rate × busy × headroom, rounded up) and the KV cache at 0.5 GiB per slot. Try 1,200 staff, 25% active, 4 questions an hour, 20 s per answer, and check option A (8 GiB weights + 2 GiB runtime) still fits a 24 GiB GPU.',
      hint: 'rate = staff × active × per_hour ÷ 3600; slots = ceil(rate × busy × headroom); total = 8 + kv + 2.',
      solution: [
        'import math',
        '',
        'def size(staff, active, per_hour, busy, headroom=2, kv_slot=0.5):',
        '    rate = staff * active * per_hour / 3600',
        '    slots = math.ceil(rate * busy * headroom)',
        '    return round(rate, 2), slots, slots * kv_slot',
        '',
        'rate, slots, kv = size(1200, 0.25, 4, 20)',
        'print(rate, slots, kv)        # 0.33 14 7.0',
        'print(8 + kv + 2 <= 24)       # True: 17 GiB'
      ].join('\n'),
      lang: 'python'
    }
  }
});
