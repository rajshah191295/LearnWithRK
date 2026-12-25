/* Hydrogen & Decarbonisation track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (Minato Chemicals, example factors). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hgx-scopes': {
    quiz: [
      { q: 'Minato Chemicals’ company-owned trucks burn diesel. Which scope is that?',
        o: ['Scope 2', 'Scope 3, upstream', 'Scope 1', 'Scope 3, downstream'], a: 2,
        why: 'Fuel burned in vehicles the company owns or controls is a direct emission: Scope 1.' },
      { q: 'What is the difference between location-based and market-based Scope 2?',
        o: ['Location-based uses the grid average; market-based uses the factors of the contracts you bought', 'Location-based covers only Japan', 'Market-based includes Scope 3', 'There is no difference; they are two names'], a: 0,
        why: 'Both start from the same kWh. Location-based multiplies by the grid average, market-based by the factor of your supply contracts and certificates.' },
      { q: 'Freight delivered to the plant by a contractor’s trucks belongs to which scope?',
        o: ['Scope 1', 'Scope 2', 'It is not counted', 'Scope 3, upstream transport (category 4)'], a: 3,
        why: 'The trucks are not yours, so it is not Scope 1. Transport you pay for upstream is Scope 3, category 4.' },
      { q: 'Why can the same tonne appear in several companies’ reports?',
        o: ['It is an error that the standard forbids', 'One company’s Scope 1 is another’s Scope 2 or 3, by design', 'Only Scope 1 is ever shared', 'Because GWP values differ'], a: 1,
        why: 'Scopes show what each company can influence. Your Scope 2 is the power company’s Scope 1, so adding up Scope 3 across firms double-counts on purpose.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these sources for a factory into a scope (and a Scope 3 category where you can): natural gas in boilers, bought electricity, staff flights, refrigerant leaks, raw materials bought, shipping to customers.',
      hint: 'Ask: do we own or control the source? Is it bought energy? Otherwise it is in the value chain.',
      solution: 'Natural gas in boilers: Scope 1. Refrigerant leaks: Scope 1 (fugitive). Bought electricity: Scope 2 (report location- and market-based). Raw materials: Scope 3, category 1. Staff flights: Scope 3, category 6 (business travel). Shipping to customers: Scope 3, category 9 (downstream transport).',
      lang: 'notes'
    }
  },
  'hgx-scope-calc': {
    quiz: [
      { q: 'What is the basic formula for one line of a carbon inventory?',
        o: ['Spend × price', 'Activity data × emission factor', 'Emission factor ÷ activity data', 'Energy × GWP ÷ 1,000'], a: 1,
        why: 'Every row is activity data (m³, L, kWh, ¥, t·km) × an emission factor that turns it into CO2e.' },
      { q: 'The boilers burned 2,000,000 m³ of gas at 2.2 kg CO2e per m³. How many tonnes is that?',
        o: ['440 t', '44,000 t', '4,400 t', '2,200 t'], a: 2,
        why: '2,000,000 × 2.2 = 4,400,000 kg = 4,400 t.' },
      { q: '8,000 of 20,000 MWh had renewable certificates. The rest uses a supplier factor of 0.48 t/MWh. What is market-based Scope 2?',
        o: ['5,760 t', '9,000 t', '9,600 t', '3,840 t'], a: 0,
        why: '12,000 MWh × 0.48 = 5,760 t. The certified 8,000 MWh count at zero in the market-based figure.' },
      { q: 'Why is the spend-based raw-materials row the first to improve?',
        o: ['It is the smallest row', 'Spend data is always wrong', 'It is Scope 1', 'It is the biggest row and uses an average factor, so it is the least precise'], a: 3,
        why: '12,000 t from ¥ × an industry average factor. Replacing it with supplier-specific data gives the biggest gain in accuracy.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next year Minato’s gas use falls to 1,800,000 m³ and diesel stays at 150,000 L. Using the same factors (2.2 kg/m³, 2.6 kg/L), what is the new Scope 1, and by how many tonnes did it fall?',
      hint: 'Recalculate each row, then compare with this year’s 4,790 t.',
      solution: 'Gas: 1,800,000 × 2.2 = 3,960,000 kg = 3,960 t. Diesel: 150,000 × 2.6 = 390 t. Scope 1 = 3,960 + 390 = 4,350 t, down 4,790 − 4,350 = 440 t (about 9%). Keep the factors and method the same so the change reflects real use, not a new factor.',
      lang: 'notes'
    }
  },
  'hgx-mrv': {
    quiz: [
      { q: 'What does MRV stand for?',
        o: ['Measure, report, verify', 'Monitor, reduce, validate', 'Model, record, value', 'Meter, review, vote'], a: 0,
        why: 'Measure the data, report it in the right formats, and have a third party verify it.' },
      { q: '100 sites × 12 months = 1,200 site-months; 1,104 arrived. What is the completeness?',
        o: ['96%', '92%', '90%', '8%'], a: 1,
        why: '1,104 ÷ 1,200 = 92%. The 96 missing site-months are estimated, flagged and replaced later.' },
      { q: 'Why does every factor in the library need a source, year and version?',
        o: ['To make the report longer', 'So the factors can change silently', 'So a past report can be rebuilt exactly and checked', 'Because verifiers only read factors'], a: 2,
        why: 'Versioned factors let you reproduce last year’s numbers and explain any change, which is what auditors test.' },
      { q: 'What does a verifier mainly do?',
        o: ['Writes the inventory for the company', 'Chooses the emission factors', 'Sets the reduction target', 'Samples records and traces them back to meters and invoices'], a: 3,
        why: 'Verification tests that reported tonnes trace back to source data. Limited assurance tests less, reasonable assurance much more.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A site’s electricity meter sent no data for March. The report is due next week. Describe how you handle it in the MRV system.',
      hint: 'Estimate with a method, mark it, and plan the fix.',
      solution: 'Estimate March with a documented method, for example March last year adjusted for this year’s output, or the average of February and April. Flag the row as estimated in the platform with the method and who approved it, so the audit trail shows it. Report on time, and replace the estimate when the meter or the utility invoice gives the real value. Fix the data feed so it does not happen again.',
      lang: 'notes'
    }
  }
});
