/* Shipping & Ports track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sp-box-journey': {
    quiz: [
      { q: 'An import box has been discharged in Tokyo. Which two releases must it have before a truck may take it out?', o: ['Booking and gate-in', 'Customs release and a delivery order from the line', 'The bay plan and the loading list', 'Port dues and a lease'], a: 1,
        why: 'Customs must clear the goods, and the line must release the box (usually once freight is paid). Without both, the gate will refuse the truck.' },
      { q: 'Box KMLU 482931 was discharged on day 18 at 06:40 and left the gate on day 21 at 09:40. What was its import dwell time?', o: ['3 hours', '51 hours', '75 hours', '72 hours'], a: 2,
        why: 'From day 18 06:40 to day 21 06:40 is 72 hours, plus 3 more hours to 09:40: 75 hours.' },
      { q: 'Which event does the terminal operating system record first for an export box?', o: ['Gate-in of the full box', 'Customs release at the import port', 'Empty return to the depot', 'Delivery order'], a: 0,
        why: 'The export terminal first sees the box when the truck brings it through the gate. Booking happens earlier, in the line\'s own system.' },
      { q: 'When does the journey of a box really end for the shipping line?', o: ['When the ship arrives', 'When customs releases the goods', 'When the box is discharged', 'When the empty box is back at a depot'], a: 3,
        why: 'The line owns or leases the box and needs it back. Until the empty returns, it cannot be used again, and late return can cost the consignee detention charges.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A buyer calls: “My box was discharged two days ago and is still in the terminal.” The event list shows: discharged, customs release done, no delivery order. Write the steps you would take and what you would tell the buyer.',
      hint: 'Find the missing event in the nine milestones and ask who issues it and what it needs.',
      solution: 'The missing event is the delivery order, which the line issues once freight and charges are paid and the original B/L (if any) is handed in.\nSteps: check with the line whether freight is unpaid or the B/L has not been surrendered; ask the buyer to settle it; once the D/O is issued, book a truck.\nTell the buyer: customs is done; the line is waiting for payment or the B/L; storage charges start after the free days, so act today.',
      lang: 'notes'
    }
  },
  'sp-port-systems': {
    quiz: [
      { q: 'Which system plans berths, yard slots and crane work in a container terminal?', o: ['The customs system', 'The port community system', 'The terminal operating system (TOS)', 'The line\'s booking system'], a: 2,
        why: 'The TOS is the terminal\'s core system. The others feed it or read from it.' },
      { q: 'Which message tells the terminal which box sits in which slot on an arriving ship?', o: ['BAPLIE', 'CODECO', 'COARRI', 'An invoice'], a: 0,
        why: 'BAPLIE is the bay plan. COARRI reports what was loaded and discharged; CODECO reports gate moves.' },
      { q: 'Six parties link to each other point to point. How many links are needed, and how many through one hub?', o: ['6 and 15', '15 and 6', '36 and 6', '12 and 1'], a: 1,
        why: 'Point to point: 6 × 5 ÷ 2 = 15 links. With a hub, each party connects once: 6 links.' },
      { q: 'Why copy TOS events to a separate data platform for KPIs?', o: ['The TOS cannot store events', 'Customs requires it', 'It makes the cranes faster', 'Heavy reports should not slow the live system that runs the terminal'], a: 3,
        why: 'The TOS must answer crane and gate requests in real time. Analytics and AI run better on a copy.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Minato Container Terminal wants to show truckers live “box ready” status on their phones: a box is ready when it is discharged, released by customs and has a delivery order. Sketch which systems and messages your app needs.',
      hint: 'List the three conditions, then name the system that records each one and how the data reaches you.',
      solution: 'Discharged: TOS (from the crane confirmation; also in COARRI to the line).\nCustoms release: customs system → port community system → TOS.\nDelivery order: line documentation system → port community system or TOS.\nDesign: read all three from the TOS or the PCS through an API or event feed, not from each party separately; compute “ready” on your side; push a phone notice when all three are true. Do not query the live TOS for every phone refresh: keep a copy.',
      lang: 'notes'
    }
  },
  'sp-terminal-kpis': {
    quiz: [
      { q: 'A call had 2,400 moves with 3 cranes working 25 hours each. What is crane productivity?', o: ['80 moves an hour', '32 moves an hour', '96 moves an hour', '25 moves an hour'], a: 1,
        why: '2,400 ÷ (3 × 25) = 2,400 ÷ 75 = 32 moves per crane-hour.' },
      { q: 'The same ship stayed 30 hours at the berth. What is berth productivity?', o: ['32 moves an hour', '75 moves an hour', '100 moves an hour', '80 moves an hour'], a: 3,
        why: '2,400 ÷ 30 = 80 moves per hour at berth. It counts all cranes together and the whole stay.' },
      { q: 'Two berths were occupied 252 hours in a 168-hour week. What is berth occupancy?', o: ['75%', '150%', '50%', '85%'], a: 0,
        why: 'Available hours: 2 × 168 = 336. 252 ÷ 336 = 75%.' },
      { q: 'Cranes are fast but truck turn time is 52 minutes against a 45-minute target. Where do you look first?', o: ['Buying more quay cranes', 'Slowing the ships', 'The yard and the gate: utilisation, rehandles and truck arrivals', 'Port dues'], a: 2,
        why: 'Truckers feel the yard and gate, not the quay. A full yard means rehandles; bunched arrivals mean queues.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next week Minato expects 9 calls of 30 hours on 2 berths, and yard utilisation is forecast at 85%. Work out berth occupancy, say whether each KPI is in trouble, and suggest one action for each.',
      hint: 'Occupancy = hours used ÷ (berths × 168). Compare with the 75% targets from the scorecard.',
      solution: 'Occupancy: 9 × 30 = 270 hours ÷ 336 = about 80%. Above the 75% target: ships will start to wait.\nAction: agree berth windows early with the lines, and add cranes per ship to shorten calls.\nYard at 85%: well above 75%, so expect rehandles and slow trucks.\nAction: push importers to collect early (shorter free time or reminders), and move empties out to depots.',
      lang: 'notes'
    }
  }
});
