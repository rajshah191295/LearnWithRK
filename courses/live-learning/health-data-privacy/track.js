/* Healthcare Data & Privacy track: cheat sheet + mini project (rendered by renderResource in player.js).
 * General education, not legal advice; facts as of 2026. People and companies in examples are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Special care-required personal information', '要配慮個人情報 · health facts and other sensitive data; collecting it needs prior consent'],
        ['Purpose of use', '利用目的 · what data is used for; specified and notified or published'],
        ['Entrustment', '委託 · a vendor works for your purpose; you must supervise it'],
        ['Third-party provision', '第三者提供 · another party uses data for its own purpose; for health data, consent or an exception'],
        ['Joint use', '共同利用 · sharing with partners announced in advance, within the announced scope'],
        ['Pseudonymised information', '仮名加工情報 · in-house analysis, new purposes allowed, no giving it away in principle'],
        ['Anonymised information', '匿名加工情報 · cannot identify or be restored; can be shared with items published'],
        ['Electronic health record', '電子カルテ · notes, orders, results and prescriptions'],
        ['Claims', 'レセプト · monthly bills to public insurers; they carry diagnoses']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Consent coverage', 'patients who agreed ÷ patients asked · track per study and form version'],
        ['Withdrawal time', 'days from request to stop of use · as short as possible, a few days at most'],
        ['Datasets pseudonymised', 'pseudonymised ÷ shared datasets · 100% for anything leaving the raw zone'],
        ['Access reviews on time', 'reviews done on time ÷ due · 95% or more'],
        ['Unusual-access alerts checked', 'checked within 24 h ÷ alerts · 100%'],
        ['Disclosure requests', 'median days to answer · without delay, as the APPI requires'],
        ['Restore test', 'full restores tested per year · at least once, with a time to recover']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['EHR (電子カルテ)', 'the clinical record · identity, diagnoses, orders, notes'],
        ['Lab and imaging systems', 'tests and scans · results, images with possible faces or IDs in metadata'],
        ['Claims system', 'billing to insurers · diagnoses, procedures, dates'],
        ['Data warehouse', 'joined copies for reports and research · keep raw, pseudonymised and de-identified zones apart'],
        ['Key vault', 'token-to-person mapping · run by a separate team'],
        ['Secure workspace', 'analysis next to the data · only checked results leave'],
        ['Audit log', 'who looked at which record, when · reviewed, with alerts']
      ]
    },
    {
      h: 'Routes for sharing health data in Japan',
      rows: [
        ['Consent', 'clear and strong · slow, and reaches only the patients you can ask'],
        ['Exceptions', 'required by law, protecting life, public health, academic research under conditions'],
        ['Anonymised information', 'shareable · less detail, strict processing rules'],
        ['Next-Generation Medical Infrastructure Act', 'certified producers · patients told first and can refuse'],
        ['Opt-out route', 'not allowed for 要配慮個人情報']
      ]
    },
    {
      h: 'De-identification and AI toolkit',
      rows: [
        ['Remove direct identifiers', 'name, insurance number, My Number, phone, face photo'],
        ['Generalise', 'birth date → year or band, postcode → area, date → month'],
        ['Suppress', 'remove or mask rows that still stand alone'],
        ['k-anonymity', 'smallest group size; risk of picking the right person ≤ 1 / k'],
        ['l-diversity', 'at least l different sensitive values per group'],
        ['Federated learning · differential privacy · synthetic data', 'move the model, add noise, or use made-up records']
      ]
    },
    {
      h: 'Breach response',
      rows: [
        ['Hour 0', 'contain, keep evidence, switch to downtime procedures'],
        ['Promptly', 'preliminary report to the PPC (roughly 3–5 days in PPC guidelines)'],
        ['Within 30 days', 'final report (60 days if caused by a wrongful act); tell the patients'],
        ['Prevent', 'patch remote access, MFA, offline backups, drills']
      ]
    }
  ],
  project: {
    title: 'Run a Privacy Impact Assessment for a Clinic Feature',
    intro: 'Pick one feature a clinic or health app might launch, such as online booking, a patient chat, an AI scribe or a research export, and write a short PIA for it. You practise every level of this track: data mapping, identifiers, legal routes, controls and sign-off.',
    steps: [
      '<b>Describe the feature.</b> One paragraph: who uses it, what it does, which organisations are involved.',
      '<b>Map the data.</b> List every flow: what data, from where, to whom, how often, and how long it is kept.',
      '<b>Classify the fields.</b> Mark each as direct identifier, quasi-identifier or sensitive attribute.',
      '<b>Check the legal basis.</b> For each flow, name the route: care under the notice, entrustment, consent, joint use or another route.',
      '<b>List and score risks.</b> At least five risks, each scored likelihood × impact on a 1–3 scale.',
      '<b>Add controls.</b> One control per risk, with an owner, then score again.',
      '<b>Sign off.</b> Name who accepts the residual risk, and write the review triggers.'
    ],
    starter: '# PIA: <feature name>\n\n## Feature\n<one paragraph>\n\n## Data flows\n| Data | From | To | How often | Kept for |\n|---|---|---|---|---|\n\n## Fields\n| Field | Direct / quasi / sensitive |\n|---|---|\n\n## Legal basis per flow\n- <flow>: <route>\n\n## Risks\n| # | Risk | L | I | Score | Control | Owner | L2 | I2 | After |\n|---|---|---|---|---|---|---|---|---|---|\n\n## Sign-off\n- Residual risk accepted by: <role>\n- Review when: <triggers>',
    done: [
      'Every data flow has a source, a receiver, a frequency and a retention period.',
      'Every field is classified as direct, quasi or sensitive.',
      'Every flow names a legal route, and none uses the opt-out route for health data.',
      'At least five risks are scored, each with a control and an owner.',
      'The total score after controls is lower, and no high risk (6 or more) is left without a written acceptance.',
      'Review triggers are listed.'
    ],
    stretch: [
      'Add a measured k for any dataset the feature exports, and suppress rows until it meets your target.',
      'Write a one-page incident plan for the feature: who does what in the first hour and the first 30 days.',
      'Translate the user-facing summary into plain Japanese and test it on someone outside IT.'
    ]
  }
};
