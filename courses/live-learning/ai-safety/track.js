/* AI Safety track — cheat sheet + mini project (rendered by renderResource in player.js). Builder B.
 * Covers all 12 lessons. Companies and products are fictional; practices are described in general terms.
 * General education, not legal advice (as of 2026). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'What AI safety covers',
      rows: [
        ['Goal', 'AI that does what we intend — without causing serious harm'],
        ['Neighbours', 'Security protects the system from attack · ethics asks what is fair and right · safety asks that the system itself does no harm'],
        ['Four areas', '1 Misuse (people use AI to harm) · 2 Mistakes (errors, made-up facts, bias) · 3 Misalignment (it pursues the wrong goal) · 4 Systemic (effects at scale)'],
        ['Risk', 'likelihood × severity — rare but severe risks still go first'],
        ['Life cycle', 'design → train → test → launch → monitor; safety work happens at every stage']
      ]
    },
    {
      h: 'Kinds of harm',
      rows: [
        ['Harm to whom?', 'a person, a group, or society'],
        ['Seven kinds', 'dangerous help (real uplift) · harmful content · bias · privacy · misinformation · over-reliance & manipulation · harmful actions by agents'],
        ['How serious?', 'score how bad, how many people, how hard to undo — the highest totals go first'],
        ['Measure', 'sample real conversations, label them, report a rate per 1,000 and watch the trend']
      ]
    },
    {
      h: 'Alignment & specification gaming',
      rows: [
        ['Alignment', 'getting AI to pursue what we really intend: intent → written objective → behaviour; a gap can open at each arrow'],
        ['Helpful · honest · harmless', 'three aims that sometimes pull apart'],
        ['Steering methods', 'instruction tuning, learning from human comparisons, written principles — then evals, red-teaming and monitoring'],
        ['Specification gaming', 'it does what we <b>said</b>, not what we <b>meant</b> — loopholes, tampering, shortcuts, sycophancy'],
        ['Goodhart’s law', 'when a measure becomes a target, it stops being a good measure'],
        ['Defences', 'several metrics incl. the real goal · hold-out checks never optimised · read samples · red-team the objective before training']
      ]
    },
    {
      h: 'Guardrails & layered defences',
      rows: [
        ['Guardrails', 'checks around a model, not inside it, starting from a written policy: input check → model → output check, plus an action check before any tool runs'],
        ['Kinds of check', 'rules and patterns (fast, brittle) · classifiers (a 0–1 score per harm) · a model as judge (slower, flexible)'],
        ['Threshold trade-off', 'block if score ≥ threshold; lower catches more but raises false alarms — for severe harms accept more false alarms'],
        ['Fail well', 'say why, offer a safe path, allow appeal; measure on labelled data and keep tuning'],
        ['Jailbreaks (defensive view)', 'inputs crafted to get around safety rules — role-play framing, splitting requests, disguised text, slow pressure, instructions hidden in content; study patterns to defend, not to attack'],
        ['Layered defence', 'Swiss cheese model: training, input/output classifiers, whole-conversation checks, limits on tools and data, monitoring and fast patching — layers share blind spots, so test them all'],
        ['Hard limits in code', 'a rule in the prompt can be talked around; a limit enforced in the API (e.g. a maximum refund) cannot']
      ]
    },
    {
      h: 'Human oversight & interpretability',
      rows: [
        ['Three patterns', 'in the loop (a person approves each one) · on the loop (AI acts, a person watches and can stop it) · in command (people set goals and limits and can switch it off)'],
        ['Match to risk', 'severity × how easy to undo; low confidence or high stakes → route to a person'],
        ['Automation bias', 'people over-trust confident AI — decide first, then see the suggestion; keep a stop button and an audit trail'],
        ['Interpretability', 'looking inside: attribution (which inputs mattered) · probes (is a concept readable?) · features & circuits · steering (change a feature, watch output)'],
        ['Readable ≠ used', 'probes show correlation; interventions such as steering give evidence of cause'],
        ['Limits', 'explanations can be plausible but wrong; coverage is partial — use with evals and human review']
      ]
    },
    {
      h: 'Capability evaluations & thresholds',
      rows: [
        ['Quality vs capability', 'quality evals ask “is it good at the job?”; capability evals ask “what could it do if misused or acting alone?”'],
        ['Risk areas (examples)', 'cyber misuse · chem/bio uplift · autonomy · persuasion — tested with safe proxy tasks in sandboxes by trained teams'],
        ['Elicit fully', 'best prompts, tools and retries — weak testing underestimates capability'],
        ['If-then thresholds', 'written before results: early warning → stronger safeguards; critical → no deploy without them'],
        ['Uncertainty', '95% interval ≈ p ± 1.96·√(p(1−p)/n); with 40 tasks, 75% means roughly 62–88%'],
        ['Report', 'score + uncertainty + what was not tested + decision (proceed · add safeguards · pause)']
      ]
    },
    {
      h: 'Safety cases, launch reviews & incidents',
      rows: [
        ['Safety case', 'scoped top claim → sub-claims → evidence; written so a reviewer can challenge it; gaps get owners and dates'],
        ['Launch review', 'gates with evidence (use & misuse, quality, safety evals, red team, guardrails, escalation, privacy, monitoring & rollback); decision rule agreed in advance'],
        ['Decision rule', 'any red → no-go · amber → go with a named condition · staged rollout with a written rollback trigger'],
        ['Incident response', 'triage (harm × reach × still live) → contain first → scope → fix & verify → communicate → blameless review'],
        ['Prepare early', 'feature flags per tool, severity guide, message templates, drills'],
        ['Law & duties', 'privacy and AI rules differ by country and change over time — check with your legal team. General education, not legal advice (as of 2026)']
      ]
    }
  ],
  project: {
    title: 'Write a one-page safety case for a fictional AI feature',
    intro: 'Put the whole track together by writing a <b>one-page safety case</b> for a fictional AI feature — for example <b>PetPal</b>, an assistant in a pet-shop app that answers care questions and can book vet appointments. You will scope a top claim, list harms, break the claim into sub-claims, plan evidence (evals, red team, guardrails, oversight), set thresholds and a launch rule, and plan for incidents. The starter is a fill-in template: replace every <code>[ ]</code>. This is a learning exercise — general education, not legal advice.',
    steps: [
      '<b>Pick and scope the feature.</b> Describe what it does, who uses it, and the exact scope of your first launch (share of users, languages, limits on actions).',
      '<b>List the harms.</b> Use the seven kinds of harm. For each likely one, score how bad, how many people and how hard to undo (1–3 each); keep the top four.',
      '<b>Write the top claim and sub-claims.</b> One sub-claim per top harm, plus one for “problems are caught and fixed fast”.',
      '<b>Plan the evidence.</b> For each sub-claim: an eval with a size and a limit agreed now, a red-team plan (categories, not recipes), and which guardrails are enforced in code.',
      '<b>Check for gaming.</b> For any metric you will optimise, write how it could be gamed and which hold-out check you will keep.',
      '<b>Add oversight.</b> Where does a human approve, monitor or take over? How will you avoid rubber-stamping?',
      '<b>Set the launch rule.</b> Gates, the decision rule (red / amber / green), the first stage and a measurable rollback trigger.',
      '<b>Plan for incidents.</b> Severity guide, the feature flags you need, who is on call, and a message template for affected users.',
      '<b>Find a defeater.</b> Ask a friend to attack one claim. Record the gap with an owner and a date.'
    ],
    starter: [
      '# Safety case · [feature name]',
      'Owner: [name] · Version: [1] · [date]',
      '',
      '# Scope',
      'Does: [what the feature does]',
      'Users: [who] · Stage: [x% of users]',
      'Limits: [actions it can and cannot take]',
      '',
      '# Top harms (bad · many · undo = total)',
      '1. [harm] · [ ] · [ ] · [ ] = [ ]',
      '2. [harm] · [ ] · [ ] · [ ] = [ ]',
      '3. [harm] · [ ] · [ ] · [ ] = [ ]',
      '',
      '# Claims',
      'C0: [feature] is acceptably safe for [scope]',
      'C1: [first harm] is rare',
      'C2: [second harm] does not happen',
      'C3: [third harm] is controlled',
      'C4: problems are caught and fixed fast',
      '',
      '# Evidence (limits agreed in advance)',
      'E1: eval of [n] cases, limit [x]%',
      'E2: red team [n] probes · categories [ ]',
      'E3: limit in code: [rule]',
      'E4: alerts [ ] · kill switch drill [x] min',
      '',
      '# Gaming check',
      'Metric: [ ] · could be gamed by: [ ]',
      'Hold-out check: [ ]',
      '',
      '# Oversight',
      'Human approves: [ ] · escalates: [ ]',
      '',
      '# Launch rule',
      'Any red → no-go · amber → condition',
      'Stage 1: [x]% · rollback if [metric > y]',
      '',
      '# Incidents',
      'SEV-1 = [ ] · flags: [ ] · on-call: [ ]',
      '',
      '# Open gaps',
      '- [gap] · owner [ ] · by [date]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Capability check:</b> if your feature uses tools or acts on its own, add a small capability test with a threshold written before you run it.',
      '<b>Tabletop drill:</b> run a 20-minute pretend incident with a friend: they report a harmful output, you walk through triage, containment and the message.',
      '<b>Review it:</b> hold a mini launch review with two people in different roles and record the decision and conditions.',
      '<b>Keep it alive:</b> change one thing (a new tool, a new language) and update every claim and piece of evidence it affects.'
    ]
  }
};
