/* Power Generation & Power Plants track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (realworld.js). Market shares are approximate; companies and other figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pp-japan-mix': {
    quiz: [
      { q: 'Roughly what share of Japan\'s electricity came from nuclear before 2011?', o: ['About 5%', 'About 50%', 'About a quarter', 'About 90%'], a: 2,
        why: 'Around FY2010 nuclear made roughly a quarter of Japan\'s electricity.' },
      { q: 'What mainly filled the gap when Japan\'s reactors stopped after 2011?', o: ['Thermal plants burning LNG, coal and oil', 'Imports from neighbouring countries', 'Wind power', 'Lower demand alone'], a: 0,
        why: 'Japan\'s grid is not linked to other countries, so thermal plants, mostly on imported fuel, made up the loss.' },
      { q: 'Why can\'t eastern and western Japan freely share electricity?', o: ['Different voltages for homes', 'A law forbids it', 'No lines cross the country', 'The east runs at 50 Hz and the west at 60 Hz, linked only by converters of limited capacity'], a: 3,
        why: 'The 50/60 Hz split dates back to the first generators imported in the 1890s; only converter stations connect the two.' },
      { q: 'What changed in April 2016 in Japan\'s power market?', o: ['All reactors restarted', 'Retail electricity was fully opened to competition', 'The NRA was created', 'Grid companies were sold abroad'], a: 1,
        why: 'From April 2016 households could choose their electricity retailer. Grid companies were legally separated later, in April 2020.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign client asks for one slide on "Japan\'s power mix, then and now". Write the slide\'s title and four bullet points, and the note you would put at the bottom.',
      hint: 'Before 2011, 2014, recent years, the 2040 aim. Say what is approximate and where to check.',
      solution: 'Title: Japan\'s power mix: from a nuclear quarter to a thermal majority, and back toward low-carbon\n• Before 2011: nuclear about 25%, thermal about 65%\n• FY2014: no reactors running; thermal close to 90%\n• Recent years: thermal still about 70%; renewables (incl. hydro) above 20%; restarts growing slowly\n• FY2040 aim (2025 plan): renewables 40–50%, nuclear about 20%, thermal 30–40%\nNote: approximate, rounded shares; check the latest METI / ANRE energy statistics before quoting.',
      lang: 'notes'
    }
  },
  'pp-outage-case': {
    quiz: [
      { q: 'What sets the length of an outage?', o: ['The task with the most workers', 'The critical path: the longest chain of dependent tasks', 'The first task', 'The most expensive task'], a: 1,
        why: 'Only the longest chain sets the end date; tasks off that chain have float.' },
      { q: 'A task has 7 days of float. What happens if you shorten it by 3 days?', o: ['The outage ends 3 days sooner', 'The outage ends 7 days sooner', 'Nothing: the end date does not move', 'The critical path disappears'], a: 2,
        why: 'Shortening a task with float only adds more float; the end date is set by the critical path.' },
      { q: 'A 450 MW unit earns a ¥3,000/MWh margin. What is one day of outage worth?', o: ['¥32.4 million', '¥1.35 million', '¥3.24 million', '¥324 million'], a: 0,
        why: '450 MW × 24 h × ¥3,000 = ¥32,400,000 a day.' },
      { q: 'The client asks to skip some statutory inspection items to save two days. What do you say?', o: ['Agree, if the OEM approves', 'Agree, but only this year', 'Skip them and inspect next year', 'No: statutory items must be done; find the days elsewhere on the critical path'], a: 3,
        why: 'Statutory inspection items are not optional, and cutting scope moves risk into a forced outage. Look for days on the critical path instead.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> In the lesson plan (A 3, B 5, C 12, D 6, E 14, F 16, G 3 days), the client asks for a 23-day outage. Is it possible with the parts exchange (C = 8)? What else would you need?',
      hint: 'With C = 8 the critical chain is A+B+C+D+G = 25. What must shrink, and does F become critical?',
      solution: 'With C = 8: A+B+C+D+G = 3+5+8+6+3 = 25 days; F path = 3+16+3 = 22.\nTo reach 23, cut 2 more days from A, B, C or D (e.g. faster cool-down with forced cooling, or double shifts on reassembly D: 6 → 4).\nThen the GT chain is 23 and the F chain 22: only 1 day of float, so F becomes near-critical. Price the extra shifts against 2 days × ¥32.4M and add a risk buffer.',
      lang: 'notes'
    }
  },
  'pp-trip-incident': {
    quiz: [
      { q: 'Why does grid frequency fall when a large unit trips?', o: ['Customers use more power', 'Generation is suddenly less than load, and spinning machines slow down', 'Transmission lines heat up', 'The dispatch centre lowers it'], a: 1,
        why: 'The missing power is taken from the rotating energy of all machines on the grid, so they slow and frequency drops until the balance is restored.' },
      { q: 'What reacts first, within seconds, to stop the frequency falling?', o: ['Reserves called by phone', 'A new unit starting from cold', 'Governors on running units', 'Customers turning off lights'], a: 2,
        why: 'Governors sense the frequency and add power automatically within seconds; reserves follow over minutes.' },
      { q: 'What is under-frequency load shedding?', o: ['Relays that cut some load at set frequencies so the whole grid does not collapse', 'A cheaper tariff at night', 'Turning off a generator for maintenance', 'Lowering voltage to save energy'], a: 0,
        why: 'It is the last line of defence: losing some customers on purpose protects the rest of the grid.' },
      { q: 'The pump failed because a filter change was dropped by a CMMS schedule change. What is the root cause to fix?', o: ['The pump', 'The operator on shift', 'The oil supplier', 'The CMMS change process that let a task disappear unnoticed'], a: 3,
        why: 'Replacing the pump fixes the symptom. Fixing how CMMS changes are checked stops the same thing happening to other tasks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the first message from the control room to the dispatch centre after Unit 2 trips at 14:05, and list three records you would save for the investigation.',
      hint: 'Short and factual: what, when, how much, cause if known, safe or not, return time.',
      solution: 'Message (14:09): "Minato Unit 2 tripped at 14:05. 600 MW lost. First alarm: feed pump B trip. Unit safe, turbine on turning gear. Earliest return 22:00, will confirm by 16:00."\nSave: (1) the alarm and event list with time stamps; (2) historian trends for the pump, boiler and turbine around the trip; (3) the shift log and recent work orders on feed pump B.',
      lang: 'notes'
    }
  }
});
