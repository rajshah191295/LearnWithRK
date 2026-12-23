/* Cloud Cost & FinOps track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js, builder A).
 * All prices are fictional example prices. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rightsizing': {
    quiz: [
      { q: 'A worker averages 15% CPU but its p95 is 60%. Should you shrink it to a quarter of the size?', o: ['Yes — 15% is low', 'No — at p95 it would need far more than a quarter of the size', 'Yes, but only at night', 'It does not matter'], a: 1,
        why: 'Size for the busy hour. 60% on 8 vCPU is 4.8 vCPU of real work; with 30% headroom it needs about 6.9 vCPU, so it keeps 8.' },
      { q: 'A cache uses 10% CPU and 65% memory. What limits its size?', o: ['CPU', 'Memory', 'Disk', 'Nothing — shrink it'], a: 1,
        why: 'Check every dimension. The tightest one (memory here) decides the size.' },
      { q: 'With a 70% target, a 16 vCPU VM at p95 18% CPU needs how many vCPU?', o: ['About 2.9', 'About 4.1', 'About 11.2', '16'], a: 1,
        why: '16 × 0.18 = 2.88 vCPU of work; ÷ 0.70 = 4.1 vCPU. The cheapest size with at least that (and enough memory) wins.' },
      { q: 'What is the safest way to roll out rightsizing?', o: ['Change everything on Friday evening', 'One resource at a time, watch p95 latency, keep a rollback', 'Only change production', 'Wait until the commitment ends, then delete everything'], a: 1,
        why: 'Small, observed changes make it easy to see and undo a mistake.' }
    ],
    tryit: {
      task: 'Write <code>fit(vcpu, gb, p95_cpu, p95_mem)</code> that returns the cheapest size from the example ladder whose CPU <b>and</b> memory are at least the need at a 70% target. Test it on three VMs.',
      hint: 'need_c = vcpu × p95_cpu ÷ 0.7 and need_g = gb × p95_mem ÷ 0.7. Walk the ladder from cheapest to dearest and return the first that fits both.',
      solution: [
        'LADDER = [("s", 2, 4, 0.05),',
        '          ("m", 4, 8, 0.10),',
        '          ("l", 8, 16, 0.20),',
        '          ("xl", 16, 32, 0.40)]',
        'def fit(vcpu, gb, p95_cpu, p95_mem):',
        '    need_c = vcpu * p95_cpu / 0.7',
        '    need_g = gb * p95_mem / 0.7',
        '    for name, c, g, price in LADDER:',
        '        if c >= need_c and g >= need_g:',
        '            return name, price',
        '    return None',
        '',
        'print(fit(16, 32, .18, .30))  # l',
        'print(fit(8, 16, .10, .65))   # l',
        'print(fit(4, 8, .05, .10))    # s'
      ].join('\n'),
      lang: 'python'
    }
  },

  'commitments-spot': {
    quiz: [
      { q: 'A commitment gives 40% off. Above what share of busy time does a committed unit pay off?', o: ['40%', '50%', '60%', '100%'], a: 2,
        why: 'A committed unit costs 60% of on-demand every hour. It pays off if it would otherwise be busy (and paid on demand) more than 60% of the time.' },
      { q: 'Usage runs from 6 instances at night to 14 at midday. Which commitment level is usually best?', o: ['14, the peak', 'Just above the floor, where units are busy > 60% of the time', '0 — never commit', 'The daily average, always'], a: 1,
        why: 'In the lesson the cheapest level was 7: the 7th unit was busy 75% of the time, the 8th only 58%.' },
      { q: 'Utilisation is 96% and coverage is 73%. What does coverage tell you?', o: ['How much of the commitment you use', 'How much of your usage gets the discount', 'The spot interruption rate', 'The discount percentage'], a: 1,
        why: 'Coverage = discounted usage ÷ all usage. Utilisation = used commitment ÷ bought commitment.' },
      { q: 'Which workload suits spot capacity best?', o: ['The only database server', 'A checkout service', 'A nightly batch job that can restart from checkpoints', 'A single-node payment queue'], a: 2,
        why: 'Spot can be taken back at short notice. Work that can stop and resume safely is a good fit.' }
    ],
    tryit: {
      task: 'For the hourly usage below (one value per hour of a day, example prices: on-demand $0.10/h, committed $0.06/h), find the commitment level with the lowest daily cost and print its utilisation.',
      hint: 'cost(c) = 24 × c × 0.06 + Σ max(0, u − c) × 0.10. Try every c from 0 to the peak with <code>min(range(...), key=cost)</code>.',
      solution: [
        'USE = [4]*6 + [6, 8, 10, 12, 12, 12,',
        '       12, 11, 10, 9, 8, 7,',
        '       6, 6, 6, 6] + [4]*2   # 24 h',
        'OD, CM = 0.10, 0.06     # 40% off',
        'def cost(c):',
        '    over = sum(max(0, u - c) for u in USE)',
        '    return 24 * c * CM + over * OD',
        'best = min(range(13), key=cost)',
        'print(best, round(cost(best), 2))  # 6 13.14',
        'print(round(cost(0), 2))    # 17.3 none',
        'used = sum(min(u, best) for u in USE)',
        'print(round(used / (24 * best), 2))  # .89'
      ].join('\n'),
      lang: 'python'
    }
  },

  'storage-tiers': {
    quiz: [
      { q: 'Example prices: hot $0.020, archive $0.002 per GB-month; archive reads cost $0.10 per GB. Below what monthly read share does archive pay?', o: ['2%', '18%', '50%', '100%'], a: 1,
        why: 'Saving per GB = $0.018. Read cost per GB stored = share × $0.10. Archive wins while share < 0.018 ÷ 0.10 = 18%.' },
      { q: 'New data (1,000 GB) is read 2,000 GB a month. What happens if you archive it?', o: ['It gets 10× cheaper', 'Read fees make it about 10× dearer', 'Nothing changes', 'It is deleted'], a: 1,
        why: '$2 storage + $200 of reads = $202, against $20 in the hot tier.' },
      { q: 'Why is a minimum storage duration important?', o: ['It speeds up reads', 'Moving or deleting data early still bills the minimum days', 'It only applies to the hot tier', 'It removes retrieval fees'], a: 1,
        why: 'Data archived for 30 days in a 180-day-minimum tier is charged as if it stayed 180 days.' },
      { q: 'What does a lifecycle rule do?', o: ['Encrypts objects', 'Moves objects between tiers or deletes them by age, automatically', 'Copies data to another provider', 'Raises the storage price'], a: 1,
        why: 'e.g. after 30 days → cool, after 90 days → archive, after the retention limit → delete. No manual work.' }
    ],
    tryit: {
      task: 'For each example dataset <code>(name, GB, GB read per month)</code>, print the cheapest tier and its monthly cost, using the tiers from the lesson. Then print the total against keeping everything hot.',
      hint: 'cost = GB × store price + GB read × read price. Use <code>min(TIERS, key=...)</code> per dataset and sum the winners.',
      solution: [
        'TIERS = {"hot": (0.020, 0.00),',
        '         "cool": (0.010, 0.01),',
        '         "archive": (0.002, 0.10)}',
        'DATA = [("uploads", 500, 900),',
        '        ("logs", 3000, 150),',
        '        ("backups", 8000, 0)]',
        'def cost(t, gb, rd):',
        '    s, r = TIERS[t]',
        '    return gb * s + rd * r',
        'total = 0',
        'for name, gb, rd in DATA:',
        '    t = min(TIERS, key=lambda x:',
        '            cost(x, gb, rd))',
        '    total += cost(t, gb, rd)',
        '    print(name, t, cost(t, gb, rd))',
        '# uploads hot 10 · logs archive 21',
        '# backups archive 16',
        'hot = sum(g for _, g, _ in DATA) * 0.02',
        'print(round(total, 2), hot)  # 47.0 230.0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
