/* Chemicals & Materials track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons (intermediate.js). People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'chm-isa88-recipes': {
    quiz: [
      { q: 'Which ISA-88 recipe is made for one single batch and carries its batch ID?', o: ['General recipe', 'Site recipe', 'Master recipe', 'Control recipe'], a: 3,
        why: 'The control recipe is the copy of the master recipe for one batch, such as B-24117.' },
      { q: 'What is the right order of the procedural model, from largest to smallest?', o: ['Procedure → unit procedure → operation → phase', 'Phase → operation → unit procedure → procedure', 'Operation → procedure → phase → unit procedure', 'Unit → cell → phase → operation'], a: 0,
        why: 'A procedure breaks into unit procedures, then operations, then phases such as “Heat to 85 °C”.' },
      { q: 'Resin R-9 uses the same reactor as R-7 but different amounts and temperatures. What must change?', o: ['The DCS phase code', 'Only the recipe parameters', 'The SIS logic', 'The physical reactor'], a: 1,
        why: 'Phases are reusable; a new product is a new set of recipe parameters, not new control code.' },
      { q: 'What does the electronic batch record hold?', o: ['Only the sales order', 'The general recipe from R&D', 'Set points, actual values and times for every phase', 'The plant’s safety trip limits'], a: 2,
        why: 'It is the signed record of what really happened in one batch, used for audits and complaints.' }
    ],
    tryit: {
      task: '<b>Break it down.</b> Write the ISA-88 procedural breakdown for making a fictional coating C-3 in mixer M-201: it must charge 800 kg of resin, heat to 60 °C, mix for 2 h and discharge. Name the procedure, the unit procedure, two operations, and the phases with their parameters.',
      hint: 'Procedure = the product; unit procedure = the work in one unit; operations group phases; phases take parameters.',
      solution: 'Procedure: <b>Make coating C-3</b>. Unit procedure: <b>in mixer M-201</b>. Operation “Prepare”: phase Charge (800 kg), phase Heat (60 °C). Operation “Mix and empty”: phase Agitate (2 h), phase Discharge. The phases already exist in the DCS; only the parameters are new.',
      lang: 'notes'
    }
  },
  'chm-dcs-historian': {
    quiz: [
      { q: 'Which system brings the reactor to a safe state at 105 °C even if the DCS has failed?', o: ['The historian', 'The LIMS', 'The SIS', 'The ERP'], a: 2,
        why: 'The safety instrumented system is separate, with its own sensor and logic, so it still acts when the DCS fails.' },
      { q: '600 tags store one value a second. How many raw values is that a day?', o: ['51.8 million', '5.18 million', '36,000', '518 million'], a: 0,
        why: '600 × 86,400 = 51,840,000 values a day.' },
      { q: 'Where should an analytics team read two years of plant data from?', o: ['Directly from the DCS controllers', 'The historian copy in the DMZ', 'Operators’ shift notes only', 'The SIS logic solver'], a: 1,
        why: 'The DMZ copy gives office users the data without any path into the control systems.' },
      { q: 'A viscosity result was sampled at 08:00 and tested at 10:30. Which time do you join to process data?', o: ['10:30, the test time', 'The time the batch was invoiced', '09:15, the average', '08:00, the sample time'], a: 3,
        why: 'The sample shows the material as it was at 08:00; joining at the test time links it to the wrong process minutes.' }
    ],
    tryit: {
      task: '<b>Draw the stack.</b> A client wants a dashboard of reactor temperature, batch quality results and the customer order for each batch. List the systems you need, what each one provides, and how the data reaches the office safely.',
      hint: 'One system per data type: process values, lab results, batches, orders. Then think about the DMZ.',
      solution: '<b>Historian</b> (via its copy in the DMZ): reactor temperature as time series. <b>LIMS</b>: sample results and specs, by sample time. <b>MES / batch system</b>: batch IDs and records, which link the batch to the <b>ERP</b> sales order. The dashboard reads only from the DMZ copy and business systems; nothing writes to the DCS.',
      lang: 'notes'
    }
  },
  'chm-plant-kpis': {
    quiz: [
      { q: 'Conversion is 90% and selectivity is 80%. What is the yield?', o: ['85%', '72%', '80%', '170%'], a: 1,
        why: 'Yield = conversion × selectivity = 0.9 × 0.8 = 72%.' },
      { q: 'Of 16 batches, 14 met spec at the first test. What is first-time-right?', o: ['87.5%', '14%', '88.9%', '12.5%'], a: 0,
        why: '14 ÷ 16 = 0.875 = 87.5%.' },
      { q: 'A line ran 151 of 168 hours. What is its on-stream factor?', o: ['17%', '100%', '89.9%', '95.0%'], a: 2,
        why: '151 ÷ 168 = 0.899, so 89.9%.' },
      { q: 'Why can a plant-wide average KPI mislead?', o: ['Averages are always too low', 'KPIs must be weekly', 'Historians cannot average', 'A change in product mix can move it without any real improvement'], a: 3,
        why: 'Easy products flatter the average; compare the same product over time.' }
    ],
    tryit: {
      task: '<b>Compute the week.</b> A fictional line used 200 t of feed; 180 t reacted and 153 t became product. It ran 160 of 168 hours and used 459 GJ. Work out conversion, selectivity, yield, on-stream factor and energy intensity (per tonne of product).',
      hint: 'Conversion = reacted ÷ feed; selectivity = product ÷ reacted; yield = product ÷ feed.',
      solution: 'Conversion = 180 ÷ 200 = <b>90%</b>. Selectivity = 153 ÷ 180 = <b>85%</b>. Yield = 153 ÷ 200 = <b>76.5%</b> (= 90% × 85%). On-stream = 160 ÷ 168 = <b>95.2%</b>. Energy intensity = 459 ÷ 153 = <b>3.0 GJ/t</b>.',
      lang: 'notes'
    }
  }
});
