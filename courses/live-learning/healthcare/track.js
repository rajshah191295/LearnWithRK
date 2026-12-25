/* Healthcare & Hospitals track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. Rules described as of 2025. General education, not medical or legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Outpatient / inpatient', '外来 / 入院 · same-day care / care with an overnight stay in a bed'],
        ['Emergency department (ER)', '救急外来 · unplanned care, day and night; starts with triage'],
        ['Triage (JTAS)', 'トリアージ · sorting by urgency, 5 levels in Japan'],
        ['Clinical department', '診療科 · doctors grouped by specialty'],
        ['Medical affairs', '医事課 · registration, billing and insurance claims'],
        ['Electronic medical record', '電子カルテ · the hospital’s patient record system'],
        ['Order entry (CPOE)', 'オーダリング · doctors’ orders entered and checked in the system'],
        ['Fee schedule', '診療報酬 · national prices in points, 1 point = ¥10'],
        ['Monthly claim', 'レセプト · the claim a provider sends each month'],
        ['Reduction / return', '査定 / 返戻 · an item not paid / a claim sent back to fix'],
        ['Universal coverage', '国民皆保険 · everyone has public insurance (since 1961)'],
        ['High-cost benefit', '高額療養費 · a monthly cap on what a patient pays']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Bed occupancy (病床稼働率)', 'occupied bed-days ÷ (beds × days) · often aimed at roughly 85–90%; near 100% means no room'],
        ['Average length of stay (平均在院日数)', 'inpatient days ÷ discharges · lower for the same case mix; check the formula used'],
        ['ER door-to-doctor', 'arrival → first doctor, median and 90th percentile · within the triage level’s target'],
        ['ER length of stay', 'arrival → leaving the ER, by stage · watch admitted patients waiting for beds'],
        ['Outpatient waiting time', 'check-in → consult, median · fewer long waits, staggered bookings'],
        ['Lab turnaround time (TAT)', 'order or collection → result, by step · stable and fast for urgent tests'],
        ['Claim return / reduction rate', 'returned or reduced claims ÷ claims · low and falling, tracked by cause'],
        ['30-day readmission rate', 'readmissions within 30 days ÷ discharges · lower, with balancing checks']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['EHR / EMR (電子カルテ)', 'the patient record · problems, allergies, medicines, notes, orders, results'],
        ['ADT / registration', 'admit, discharge, transfer · patient ID (MRN), location, visit'],
        ['LIS', 'laboratory system · orders, specimens, analyser results'],
        ['RIS / PACS', 'radiology orders and scheduling / image storage and viewing'],
        ['Pharmacy system', 'drug orders, checks, dispensing, stock'],
        ['Claims system (レセコン)', 'turns coded care into monthly claims'],
        ['Interface engine', 'routes and maps HL7 messages between systems'],
        ['Data warehouse', 'joins ADT, timestamps and claims nightly for KPIs and research']
      ]
    },
    {
      h: 'HL7 v2 and FHIR',
      rows: [
        ['MSH / PID / PV1', 'message header / patient / visit segments'],
        ['OBR / OBX', 'order details / one observation (result value)'],
        ['ADT^A01 · A02 · A03', 'admit · transfer · discharge events'],
        ['ORU^R01', 'observation result message (e.g. lab results)'],
        ['FHIR resources', 'Patient, Encounter, Observation, ServiceRequest, MedicationRequest …'],
        ['FHIR API', 'REST over HTTPS with JSON, e.g. GET /Patient/{id}'],
        ['Japan', 'SS-MIX2 (HL7 v2.5-based store), JP Core (FHIR profiles), national sharing on FHIR']
      ]
    },
    {
      h: 'Japan context (as of 2025)',
      rows: [
        ['Copay', 'most working-age adults 30%; children and older people usually less, by income'],
        ['Payment', 'national fee schedule, usually revised every two years; DPC per-day payment in many acute hospitals'],
        ['Electronic records', '2020 survey: about 57% of general hospitals, about half of clinics; goal of almost all by 2030'],
        ['Medical DX', 'online insurance checks and e-prescriptions (2023), My Number card as insurance card (Dec 2024)'],
        ['Privacy and security', 'APPI (要配慮個人情報), MHLW security guideline for medical information systems'],
        ['Work style', 'overtime caps for doctors from April 2024 push time-saving tools']
      ]
    }
  ],
  project: {
    title: 'A Patient-Flow and KPI Plan for a Hospital',
    intro: 'You are advising a fictional 250-bed hospital, Sakura City Hospital, whose ER is crowded and whose board wants “one page of KPIs”. You will compute the key flow KPIs from a small data set, find the bottleneck, map the data sources and systems, and propose two changes with their balancing measures.',
    steps: [
      '<b>Compute the bed KPIs.</b> From the starter data, compute bed occupancy and ALOS for the month, the average number of patients in beds, and the beds needed at 90% occupancy.',
      '<b>Read the ER stages.</b> Using the median hours by stage, find the stage that adds the most time for admitted patients and say why.',
      '<b>Check discharge timing.</b> Compare when discharges happen with when ER admissions arrive. Is there a mismatch?',
      '<b>Map the data.</b> For each KPI, name the system and the events or timestamps it comes from (ADT, ER system, LIS, data warehouse) and one data-quality risk.',
      '<b>Propose two changes.</b> One on the wards and one in the ER or lab. For each, give the expected effect on a KPI, a balancing measure, and the owner.',
      '<b>Write the one-page KPI pack.</b> Five KPIs with formula, current value, target and owner, plus one sentence on Japan-specific constraints (fee schedule, DPC, privacy rules).'
    ],
    starter: [
      '# Sakura City Hospital (fictional) · one 30-day month',
      'Beds: 250 · Occupied bed-days: 6,600 · Discharges: 550',
      '',
      '# ER · median hours by stage',
      'Admitted:  triage 0.2 · to doctor 0.7 · work-up 2.6 · wait for bed 4.8',
      'Sent home: triage 0.2 · to doctor 0.7 · work-up 1.9 · leave 0.3',
      '',
      '# Ward discharges by time of day (share)',
      'before noon 15% · noon–3 p.m. 30% · after 3 p.m. 55%',
      '# ER admissions to wards by time of arrival (share)',
      'before noon 40% · noon–6 p.m. 45% · after 6 p.m. 15%',
      '',
      '# 1. Bed KPIs',
      'Occupancy = [ ] ÷ ([ ] × [ ]) = [ ]%',
      'ALOS = [ ] ÷ [ ] = [ ] days',
      'Patients in beds on an average day = [ ]',
      'Beds needed at 90% = [ ]',
      '',
      '# 2–3. Bottleneck',
      'Biggest stage for admitted patients: [ ] because [ ]',
      'Discharge vs admission timing: [ ]',
      '',
      '# 4. Data map',
      'KPI → system → events / timestamps → data-quality risk',
      '[ ]',
      '',
      '# 5. Two changes',
      '1. [change] → KPI [ ] · balancing measure [ ] · owner [ ]',
      '2. [change] → KPI [ ] · balancing measure [ ] · owner [ ]',
      '',
      '# 6. One-page KPI pack',
      'KPI | formula | now | target | owner',
      '[ ]'
    ].join('\n'),
    lang: 'notes',
    done: [
      'Occupancy is 88.0% (6,600 ÷ 7,500) and ALOS is 12.0 days (6,600 ÷ 550).',
      'Average patients in beds is 220 (6,600 ÷ 30), and beds needed at 90% is about 244.',
      'You named “wait for bed” (4.8 h) as the largest stage for admitted patients and linked it to late discharges.',
      'Every KPI has a source system, the events behind it, and one data-quality risk.',
      'Each of your two changes has an expected effect, a balancing measure and an owner.',
      'The KPI pack fits on one page and mentions at least one Japan-specific constraint.'
    ],
    stretch: [
      '<b>Little’s law what-if:</b> how many beds are freed if ALOS falls by half a day with the same discharges?',
      '<b>Interface list:</b> list the HL7 v2 messages (e.g. ADT^A01/A03) and any FHIR APIs your KPIs depend on.',
      '<b>Privacy check:</b> who may see the patient-level dashboard, and what goes in the audit log?',
      '<b>Japanese version:</b> write the KPI pack in Japanese with 病床稼働率 and 平均在院日数, and explain which ALOS formula you used.'
    ]
  }
};
