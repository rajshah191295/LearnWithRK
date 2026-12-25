/* Hospitality & Hotels track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' fixed data (fictional companies). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ryokan-pms-project': {
    quiz: [
      { q: 'Which need makes a ryokan PMS different from a typical business hotel PMS?', o: ['Room numbers', 'Card payments', 'Plans priced per person with dinner and breakfast, and meal lists for the kitchen', 'Wi-Fi passwords'], a: 2,
        why: 'Ryokan sell per person with meals; the kitchen needs dinner times, menus and allergies for each room every day.' },
      { q: 'Of 14 needs, 11 fit, 2 fit with setup and 1 is a gap. What is usually the best way to close the gap?', o: ['A small linked tool or a process change, rather than custom code in the PMS', 'Rewrite the PMS', 'Drop the project', 'Ask staff to remember it'], a: 0,
        why: 'Custom code must be kept working at every upgrade. A small linked tool (here, private bath booking) keeps the core product standard.' },
      { q: 'At cutover, how was the room-type mapping error found?', o: ['A guest complained', 'The OTA called', 'It was never found', 'Booking counts per night were compared between the old ledger and the new PMS'], a: 3,
        why: 'Reconciliation night by night showed 2 missing OTA bookings; they were fixed before sales reopened and before guests arrived.' },
      { q: 'Why did the team go live in a quiet week?', o: ['Software is cheaper then', 'So there was room to fix problems without hurting many guests', 'OTAs require it', 'Staff are on holiday'], a: 1,
        why: 'A go-live on a peak weekend leaves no slack: every problem hits full rooms and busy staff.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead the cutover for a 40-room inn moving from a paper ledger to a cloud PMS. Write the cutover plan for the night: times, steps, checks and what makes you roll back.',
      hint: 'Freeze → final load → reconcile → reopen, with a clear go / no-go check before reopening sales.',
      solution: '22:30 last check with the night manager; 23:00 close sales on every OTA and the old booking page; 23:15 enter the last bookings from the ledger and load them; 23:45 reconcile: bookings per night and room type for the next 90 nights, ledger vs PMS, plus every arrival for tomorrow by name; 00:30 go / no-go: all counts match and tomorrow’s arrivals and meal list print correctly; 00:45 connect the channel manager and reopen sales; 01:00 test booking on one OTA. Roll back (reopen the old way) if counts do not match by 02:00. Morning: a team member at the front desk for the first check-ins.',
      lang: 'notes'
    }
  },
  'japan-market': {
    quiz: [
      { q: 'In 2024, who made most guest-nights in Japanese lodging?', o: ['Foreign visitors', 'Business travellers from overseas', 'Residents of Japan', 'Cruise passengers'], a: 2,
        why: 'Residents of Japan still made about 3 in 4 guest-nights; foreign guests about 1 in 4, even in a record year for visitors.' },
      { q: 'Hotel Kamo Kyoto: January 58% × ¥13,000; November 92% × ¥32,000. What are the two RevPARs?', o: ['¥7,540 and ¥29,440', '¥13,000 and ¥32,000', '¥5,800 and ¥9,200', '¥7,540 and ¥32,000'], a: 0,
        why: 'RevPAR = occupancy × ADR: 0.58 × ¥13,000 = ¥7,540 and 0.92 × ¥32,000 = ¥29,440, about 4 times as much.' },
      { q: 'Two guests stay at a ryokan at ¥28,000 per person with dinner and breakfast (meals worth ¥10,000 per person). What room revenue goes into ADR?', o: ['¥56,000', '¥28,000', '¥46,000', '¥36,000'], a: 3,
        why: '¥56,000 − 2 × ¥10,000 meals = ¥36,000. Taxes such as the bath tax are collected for the city and are not revenue.' },
      { q: 'Why are systems that save staff time an easy sale in Japan’s hotel market?', o: ['Staff are paid by the hour only in Japan', 'Many hotels are short of staff', 'The law requires kiosks', 'Guests dislike talking to staff'], a: 1,
        why: 'With fewer hands, self check-in, messaging and live room status free staff for the guest moments that matter.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas hotel chain asks why a ryokan in Hakone reports a much higher ADR than its own hotel nearby. Write a short explanation for them, with an example.',
      hint: 'Per-person pricing, meals included, taxes collected for the city, and the number of guests per room.',
      solution: 'A ryokan prices per person and usually includes dinner and breakfast. Example: 2 guests × ¥28,000 = ¥56,000 for the room, plus the hot spring bath tax (usually ¥150 per person per night) collected for the city. The meals (say 2 × ¥10,000) are food revenue, so room revenue is ¥36,000. A third guest would add another per-person price. Compare room revenue (without meals and taxes), and look at RevPAR and season, before deciding who does better.',
      lang: 'notes'
    }
  },
  'channel-outage': {
    quiz: [
      { q: 'An oversell is happening right now. What comes first?', o: ['Find the root cause', 'Write the postmortem', 'Stop sales on all channels', 'Email the OTA account manager'], a: 2,
        why: 'Stop the bleeding first, so no new bookings arrive for rooms that do not exist. Then restore and investigate.' },
      { q: '9 extra bookings; 2 likely no-shows and 1 repaired room give 3 rooms. Walks cost ¥32,000 each. What is the cost?', o: ['¥288,000', '¥192,000', '¥96,000', '¥64,000'], a: 1,
        why: '9 − 3 = 6 guests walked × ¥32,000 = ¥192,000.' },
      { q: 'What was the root cause in the lesson?', o: ['A front desk mistake', 'Too many OTAs', 'A guest booking twice', 'An access key expired with no one tracking it, and no alert on the sync'], a: 3,
        why: 'The failure was silent. Fixes: a heartbeat alert after 5 minutes without sync and key expiry dates on a shared calendar.' },
      { q: 'What makes a postmortem “blameless”?', o: ['It looks for causes in systems and processes and ends with owned, dated actions', 'Nobody writes anything down', 'It is held only if no guest complained', 'The manager decides who is at fault'], a: 0,
        why: 'Blame makes people hide mistakes; system fixes stop the same failure happening again.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the one-page runbook “Channel sync failure on a sold-out night” for a hotel’s duty manager: who to call, what to do in the first 15 minutes, and how to treat guests who must be walked.',
      hint: 'Roles, stop-sell steps with every extranet in one place, restore and reconcile, then guest care.',
      solution: 'Roles: duty manager leads; systems on-call restores the link; revenue manager closes channels. First 15 minutes: 1) declare the incident in the group chat and start a timeline; 2) stop sales for tonight on every OTA (list of extranets and logins attached); 3) systems checks the channel manager status and access keys; 4) export tonight’s bookings from the channel manager and PMS and compare. Then: find rooms (no-shows, out-of-order rooms that can be fixed); choose guests to walk (one-night stays, not loyal members or late arrivals); call them before travel; book partner hotels, pay the night and taxi, offer a credit. After: postmortem within a week.',
      lang: 'notes'
    }
  }
});
