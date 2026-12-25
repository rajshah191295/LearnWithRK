/* Freelancing & Consulting track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; tax and law rows are general
 * education, not advice: check the official sources. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Running the business',
      rows: [
        ['The loop', 'Find → win → agree → deliver → get paid → grow (referrals restart it)'],
        ['Three models', 'Freelancer sells a deliverable · contractor sells time · consultant sells advice and outcomes'],
        ['Billable hours', 'Working hours × billable share; often 50–70% (lesson: 1,800 × 60% = 1,080 h)'],
        ['Weekly rhythm', 'Fixed time for sales and admin even in busy weeks; invoices every Friday'],
        ['Client mix', 'Keep any one client under about 40–50% of revenue; stress-test losing the biggest']
      ]
    },
    {
      h: 'Pricing',
      rows: [
        ['Revenue needed', '(income + business costs) ÷ (1 − tax and insurance set-aside %)'],
        ['Floor rate', 'Revenue needed ÷ billable hours; never price below it'],
        ['Day rate', 'Hourly rate × hours in your day (often 8)'],
        ['Hourly', 'Client carries overrun risk; best when scope is unclear or ongoing'],
        ['Fixed', 'You carry the risk and keep the gain; only with a written scope and a buffer'],
        ['Value', 'Share of a measurable client gain; needs a number the client agrees with'],
        ['Effective rate', 'Price ÷ hours actually worked; compare it with your floor']
      ]
    },
    {
      h: 'Winning work',
      rows: [
        ['Pipeline', 'Lead → call → proposal → won; track every lead in one list'],
        ['Warm leads', 'Referrals and your network win far more often than cold outreach'],
        ['Proposal order', 'Their problem → outcome and measure → scope in/out → three options → timeline → next step'],
        ['Three options', 'The question becomes “which one?”; many clients pick the middle'],
        ['Follow-up', 'Send within 2 days of the call; check in around day 5 and day 9']
      ]
    },
    {
      h: 'Contracts and scope',
      rows: [
        ['Master agreement + SOW', 'Legal terms once; a one-page statement of work per project'],
        ['Key clauses', 'Scope, acceptance, payment, change requests, IP, confidentiality, liability cap, termination'],
        ['Change request', 'Log → estimate → price → approve in writing → schedule'],
        ['Goodwill', 'Small free extras, named out loud so they do not become the norm'],
        ['Note', 'General education, not legal advice: have a lawyer review your template']
      ]
    },
    {
      h: 'Cash and getting paid',
      rows: [
        ['Profit ≠ cash', 'Timing decides whether you can pay costs while a project runs'],
        ['Deposit + milestones', 'For example 30% on signing, then payments as milestones are accepted'],
        ['Invoice promptly', 'Send on the day work is accepted; remind the day after the due date'],
        ['Runway', 'Keep 3–6 months of costs as a buffer'],
        ['Retainer', 'Monthly fee for set hours or availability; steady income']
      ]
    },
    {
      h: 'Japan: key terms (as of 2026, check official sources)',
      rows: [
        ['請求書 · invoice', 'Who, what, how much, tax, due date'],
        ['適格請求書 · qualified invoice', 'Shows a registration number, T + 13 digits (system since Oct 2023)'],
        ['源泉徴収 · withholding', 'Some fees (design, writing, lectures): 10.21% up to ¥1M per payment, 20.42% above'],
        ['月末締め翌月末払い', 'Closed at month end, paid at the end of the next month'],
        ['フリーランス法 · Freelance Act', 'From Nov 2024: written terms, payment within 60 days of receiving the work'],
        ['確定申告 · final tax return', 'Usually mid-February to 15 March; withheld tax is credited'],
        ['紹介 · 根回し', 'Introductions open doors; meet each stakeholder before the decision meeting']
      ]
    }
  ],
  project: {
    title: 'Your Freelance Launch Kit',
    intro: 'Build the five documents you need before your first client: a rate sheet, an offer, a proposal, a contract checklist and an invoice. You finish with a kit you can reuse for every new project.',
    steps: [
      '<b>Count your hours.</b> Weeks off, weekly hours and non-billable share → your billable hours for a year.',
      '<b>Set your floor.</b> Income target + business costs + tax set-aside → revenue needed → floor rate and day rate.',
      '<b>Write a one-line offer.</b> “I help [who] get [result] by [how].” Choose freelancer, contractor or consultant.',
      '<b>List 20 warm leads.</b> Past colleagues, managers and clients; write one next action for each.',
      '<b>Draft a proposal template.</b> The six parts, with three options priced from your floor up.',
      '<b>Make a contract checklist.</b> Scope, acceptance, payment, changes, IP, liability, termination; note who reviews it.',
      '<b>Design an invoice.</b> Your details, item lines, tax line, due date, and (in Japan) registration number and withholding line if they apply.',
      '<b>Plan your cash.</b> Monthly costs, savings, runway and a payment schedule for your first project.'
    ],
    starter: 'Your kit as notes or a short document:\n1. Hours: weeks off __ · hours/week __ · billable share __% → billable hours __\n2. Floor: income ¥__ + costs ¥__ ÷ (1 − __%) = revenue ¥__ → floor ¥__/h · day ¥__\n3. Offer: I help __ get __ by __\n4. Leads: 20 names + next action\n5. Proposal: problem · outcome · scope in/out · 3 options · timeline · next step\n6. Contract checklist: 8 clauses + reviewer\n7. Invoice template\n8. Cash plan: costs ¥__/month · savings ¥__ · runway __ months',
    done: [
      'Billable hours and floor rate are calculated, with the steps shown',
      'The three proposal options are all above the floor rate',
      'The proposal has a scope-out list and a valid-until date',
      'The contract checklist covers scope, acceptance, payment, changes, IP, liability and termination',
      'The invoice shows a due date and a separate tax line',
      'The cash plan shows no month below zero for the first project'
    ],
    stretch: [
      'Add a change-request email template and a payment reminder template.',
      'Model two scenarios for next year: 50% and 70% billable, and what each means for your rate.',
      'Write a one-page case study from a past project (with permission) to use in proposals.'
    ]
  }
};
