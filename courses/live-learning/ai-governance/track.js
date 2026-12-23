/* AI Governance & Regulation track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. General education, not legal advice; laws and standards described as of 2026. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Why govern AI · principles to practice',
      rows: [
        ['Governance', 'Three questions: WHO decides (owners, sign-off) · by WHICH rules (policy, risk levels) · HOW do we know (tests, logs, audits)'],
        ['Proportionate', 'Light checks for low-risk tools, deep reviews for decisions about jobs, money or rights'],
        ['Starter kit', 'An owner · an AI inventory · a risk review · a policy · an incident route'],
        ['OECD AI Principles', 'Adopted 2019, updated 2024: well-being · human rights, fairness, privacy · transparency · robustness, safety · accountability'],
        ['NIST AI RMF 1.0', 'US, 2023, voluntary; four functions used as a loop: GOVERN · MAP · MEASURE · MANAGE'],
        ['Key move', 'Set a risk tolerance before testing, then let measured evidence decide']
      ]
    },
    {
      h: 'Risk-based rules (EU AI Act, as of 2026)',
      rows: [
        ['Idea', 'Rules attach to the USE of AI, and duties grow with possible harm'],
        ['Four levels', 'Prohibited practices · high risk (strict duties) · limited risk (transparency) · minimal risk (no new duties)'],
        ['High-risk examples', 'Hiring and worker management, credit scoring, education, access to essential services'],
        ['High-risk duties', 'Risk management, data quality, documentation, logs, human oversight, accuracy and robustness, checks before launch'],
        ['Roles', 'Provider (builds or places on the market) vs deployer (uses it); general-purpose models have their own duties'],
        ['Timing', 'In force since 2024 and applied in stages — always check the current official dates']
      ]
    },
    {
      h: 'Inventory, risk register & impact assessments',
      rows: [
        ['AI inventory', 'One row per AI USE: name, owner, purpose, vendor/model, data, people affected, status, next review'],
        ['Finding AI', 'Purchases, expense claims, app and plug-in lists, sign-on logs, a short survey'],
        ['Triage', 'Personal data? Jobs/money/rights? Decides? Customer-facing? → low / medium / high review'],
        ['Risk register', 'One row per RISK: likelihood × impact (1–5 each), controls, residual score, owner, date'],
        ['Impact assessment', 'Describe → people → harms → measure → mitigate → decide (go / go with conditions / no-go)'],
        ['Related', 'GDPR DPIA for high privacy risk; EU AI Act FRIA for some deployers of high-risk AI']
      ]
    },
    {
      h: 'Transparency',
      rows: [
        ['Four audiences', 'Users → AI notice · people decided about → reason + appeal · reviewers → model card · auditors → technical file'],
        ['Model card', 'Mitchell et al., 2019: intended and out-of-scope use, data, evaluation BY GROUP, limits, owner, version'],
        ['Datasheets', 'The same idea for datasets (Gebru et al.): why and how it was made, what is in it, its limits'],
        ['Averages hide gaps', 'Report results per group or language; an overall score can hide a weak group'],
        ['Keep it true', 'Update the card with every release — a stale card is worse than none']
      ]
    },
    {
      h: 'Japan & privacy',
      rows: [
        ['Japan (as of 2026)', 'Mainly soft law: AI Guidelines for Business (AI事業者ガイドライン) for developers, providers and business users'],
        ['Basic AI law', 'Promotes AI research and use, creates a government AI strategy body and a national plan; few direct penalties'],
        ['Still applies', 'APPI, copyright, consumer, labour and sector rules — AI is not a way around them'],
        ['Agile governance', 'Assess → design → operate → evaluate, repeated as technology changes'],
        ['GDPR · APPI shared ideas', 'Clear purpose · lawful basis (GDPR) / stated purpose of use (APPI) · minimise · secure · not forever · rights · transfer care'],
        ['AI privacy risks', 'Personal data in training sets · memorisation · inferences are personal data · automated decisions need real human review'],
        ['Transfers', 'EU ⇄ Japan mutual adequacy (since 2019); otherwise consent or safeguards such as contract clauses']
      ]
    },
    {
      h: 'AI management systems & audits',
      rows: [
        ['ISO/IEC 42001', 'Published 2023: an AI management system — policy, roles, risk and impact assessments, controls, audit, improvement'],
        ['PDCA', 'Plan (scope, policy, risks, objectives) → Do (controls, training) → Check (monitor, internal audit, review) → Act (fix causes)'],
        ['Same skeleton', 'Shares its structure with ISO 9001 and ISO/IEC 27001, so they can run together'],
        ['Certification', 'An accredited body certifies the system for a stated scope — not every model'],
        ['Audit readiness', 'Know scope → gather evidence → trace one system → gap analysis → fix plan with owners → audit day → corrective actions'],
        ['Golden rule', 'Show real records; never create or backdate them for an audit']
      ]
    },
    {
      h: 'Policy & vendors',
      rows: [
        ['One-page AI policy', '1 scope · 2 principles · 3 green/amber/red uses · 4 roles · 5 process · 6 incidents & exceptions · 7 training & review'],
        ['Make it lived', 'Real examples, named owners, an easy process, approved tools, yearly review'],
        ['Vendor questions', 'Data use (do they train on ours?) · security · location · transparency · incidents · exit'],
        ['Score, then gate', 'Weighted score compares; a failed must-have rules a vendor out, whatever the total'],
        ['Contract', 'No training on our data · incident notice time · evidence rights · return + deletion on exit · notice of model changes'],
        ['Note', 'General education, not legal advice — have legal review policies and contracts']
      ]
    }
  ],
  project: {
    title: 'Draft an AI inventory and a one-page AI policy',
    intro: 'Put the whole track into practice for a fictional company — for example <b>Brightwell Co.</b>, a 200-person online retailer selling in Japan and the EU. You will find its AI uses, triage them, write a small risk register, and draft a one-page AI policy with green/amber/red examples. The starter below is a fill-in template; replace every <code>[ ]</code>. General education, not legal advice.',
    steps: [
      '<b>Find the AI.</b> List at least 8 AI uses: chat assistants, AI features inside tools you already buy, your own models, vendor services. Use the four sources from the inventory lesson (purchases, expenses, app lists, a survey).',
      '<b>Inventory.</b> For each use fill one row: name, owner, purpose, vendor/model, data used, people affected, status, next review date.',
      '<b>Triage.</b> Ask the four yes/no questions (personal data · jobs/money/rights · decides · customer-facing) and give each use a low / medium / high review level. Note where an EU AI Act tier might apply (as of 2026).',
      '<b>Risk register.</b> For the two highest-risk uses, write 2–3 risks each with likelihood × impact, controls and the residual score.',
      '<b>Privacy and location.</b> For each use with personal data: purpose, minimised fields, retention, rights-request route, and whether data leaves Japan or the EU.',
      '<b>One-page policy.</b> Write the seven sections. Give three real examples each for green, amber and red, taken from your inventory.',
      '<b>Close the loop.</b> Pick one vendor from the inventory and write its must-haves; then list the evidence an auditor would ask for and who owns each record.'
    ],
    starter: [
      '# Brightwell Co. · AI inventory',
      '| use | owner | purpose | data |',
      '|-----|-------|---------|------|',
      '| [support chatbot] | [ ] | [ ] | [ ] |',
      '| [ ] | [ ] | [ ] | [ ] |',
      'Triage per use: P? R? D? C? → [tier]',
      '',
      '# Risk register (top 2 uses)',
      '- [risk]: L[1-5] × I[1-5] = [ ]',
      '  controls: [ ] → residual: [ ]',
      '',
      '# AI policy v1 (one page)',
      '1 Scope: [who, which tools]',
      '2 Principles: [owner per use, ...]',
      '3 Green: [ ] · [ ] · [ ]',
      '  Amber: [ ] · [ ] · [ ]',
      '  Red:   [ ] · [ ] · [ ]',
      '4 Roles: [owner, review group]',
      '5 Process: register → tier → review',
      '6 Incidents: report within [ ]',
      '  Exceptions: written, [end date]',
      '7 Training [ ] · review every [ ]',
      '',
      'General education, not legal advice.'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Impact assessment:</b> run the six-step assessment for your highest-risk use and record a go / go-with-conditions / no-go decision.',
      '<b>Model card:</b> write a one-page model card for one in-house model, with results by group or language.',
      '<b>Japan view:</b> map which of your uses make you an AI developer, provider or business user under Japan’s guidelines.',
      '<b>Mini audit:</b> mark 10 controls evidenced / partial / missing, compute readiness (partial = half), and write a fix plan with owners.'
    ]
  }
};
