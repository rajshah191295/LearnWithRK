/* Hospitality & Hotels track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' fixed data (fictional hotels and OTAs). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'front-desk-ops': {
    quiz: [
      { q: 'A guest checks out at 11:00. What is the room’s status right after?', o: ['VI (inspected)', 'OC (occupied)', 'VD (vacant dirty)', 'OOO (out of order)'], a: 2,
        why: 'The room is empty but not yet cleaned: vacant dirty. Housekeeping cleans it (VC), then a supervisor inspects it (VI).' },
      { q: 'Which rooms should the front desk give to arriving guests at 15:00?', o: ['Inspected rooms (VI)', 'Any vacant room', 'Rooms due out', 'Out-of-order rooms, if the guest agrees'], a: 0,
        why: 'Only cleaned and inspected rooms are ready to sell. Giving a dirty room is a fast way to a bad review.' },
      { q: '60 departures × 30 min + 40 stayovers × 15 min. Shifts are 7 hours (420 min). How many room attendants are needed?', o: ['4', '5', '7', '6'], a: 3,
        why: '1,800 + 600 = 2,400 minutes = 40 hours. 2,400 ÷ 420 = 5.7, so round up to 6 attendants.' },
      { q: 'A guest’s allergy is stored in their profile. Who should see it?', o: ['Every staff member, always', 'The staff who need it: kitchen and the restaurant team serving that guest', 'Nobody: never store it', 'The OTA that made the booking'], a: 1,
        why: 'Collect data for a purpose and show it only to the staff who need it. Allergy data helps the guest, so it is kept, with care.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tomorrow Hotel Sora Kanda expects 80 departures and 30 stayovers. Cleaning takes 30 minutes per departure and 15 per stayover; a shift is 420 minutes. Three room attendants are off sick. How many attendants do you need, and what would you do if you are short?',
      hint: 'Total the minutes, divide by the shift length and round up. Then think about which rooms matter first.',
      solution: '80 × 30 + 30 × 15 = 2,400 + 450 = 2,850 minutes ÷ 420 = 6.8, so 7 attendants. If short: clean departures first for rooms with early arrivals (check the arrival list), offer stayover guests an eco option (no service today), ask the supervisor to clean too, and call an agency for extra staff. Keep room status in the PMS live so the desk knows which rooms are ready.',
      lang: 'notes'
    }
  },
  'hotel-systems': {
    quiz: [
      { q: 'Which system is the source of truth for rooms, reservations and guest bills?', o: ['The channel manager', 'The booking engine', 'The PMS', 'The OTA extranet'], a: 2,
        why: 'The property management system (PMS) holds inventory, reservations, folios and room status; other systems copy from it or write to it.' },
      { q: 'What does a channel manager push to every sales channel?', o: ['ARI: availability, rates and inventory', 'Guest bills', 'Door key codes', 'Staff schedules'], a: 0,
        why: 'One change in the PMS reaches every channel through the channel manager, and bookings come back the same way.' },
      { q: 'A dinner is charged to room 512. Where does it go?', o: ['Straight to the OTA', 'To the door-lock system', 'Only to the CRM', 'From the restaurant POS to the guest’s folio in the PMS'], a: 3,
        why: 'The POS posts the charge to the room bill (folio) in the PMS; at check-out the folio goes to accounting.' },
      { q: 'Two OTAs sell the last room in the same minute. What is the most likely cause?', o: ['Rate parity', 'Slow or broken sync between channels and the PMS', 'Too many staff at the desk', 'The RMS raised the rate'], a: 1,
        why: 'When ARI updates are slow, channels sell from old availability. Fixes: real-time two-way sync, mismatch alerts, a small buffer on peak nights.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 90-room hotel updates three OTA extranets by hand and its PMS is an old on-premises system. Draw (in words) the systems map you would propose, and say what flows on each link.',
      hint: 'Put the PMS in the middle, one pipe out to the channels, and the hotel’s own systems around it.',
      solution: 'Cloud PMS in the middle (rooms, reservations, folios, room status). Channel manager ↔ PMS: ARI out, bookings in; channel manager ↔ OTAs, GDS and the hotel’s booking engine. RMS → PMS: recommended rates. POS → PMS: charges to folios. PMS → door locks: key cards at check-in. PMS → CRM: guest profiles and stays. PMS → accounting: daily revenue and tax. Card payments through the payment provider’s tokens, never stored card numbers.',
      lang: 'notes'
    }
  },
  'ota-vs-direct': {
    quiz: [
      { q: 'A ¥20,000 room is sold through an OTA at 15% commission. What does the hotel keep?', o: ['¥17,000', '¥18,400', '¥15,000', '¥20,000'], a: 0,
        why: '¥20,000 × (1 − 15%) = ¥17,000. ¥18,400 is the direct booking after about 8% card fees and ads.' },
      { q: 'Moving 10 points of 1,000 monthly bookings from OTA to direct saves how much in the lesson?', o: ['¥2,950,000', '¥14,000', '¥1,400,000', '¥140,000'], a: 3,
        why: '100 bookings × ¥20,000 × (15% − 8%) = ¥140,000 a month.' },
      { q: 'What is rate parity?', o: ['All rooms have the same price', 'The same public price for the same room on every channel', 'OTAs pay the hotel a fixed rate', 'Direct bookings are always cheaper'], a: 1,
        why: 'Guests and OTAs both compare prices. A fair reason to book direct is a member rate behind a login or extra value, not a lower public price.' },
      { q: 'Why do hotels keep using OTAs even though they cost more?', o: ['OTAs pay the hotel’s staff', 'The law requires it', 'OTAs bring reach in many countries, and some guests later book direct', 'Direct bookings cannot be paid by card'], a: 2,
        why: 'OTAs are expensive marketing with huge reach. Manage the mix by net revenue: use OTAs, and give guests reasons to come back direct.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A ryokan sells 600 bookings a month at an average of ¥30,000: 70% through OTAs (15%), 20% direct (8%), 10% through travel agents (25% off). Work out the monthly distribution cost, and propose two ways to grow direct bookings.',
      hint: 'Cost = bookings in each channel × ¥30,000 × that channel’s cost share; then add them up.',
      solution: 'OTA: 420 × ¥30,000 × 15% = ¥1,890,000. Direct: 120 × ¥30,000 × 8% = ¥288,000. Agents: 60 × ¥30,000 × 25% = ¥450,000. Total ¥2,628,000 (14.6% of ¥18M). Ideas: a member rate or free drink for bookings on the inn’s own site; a fast mobile booking engine with the same plans as on OTAs; emails to past guests who agreed to marketing before the next season.',
      lang: 'notes'
    }
  }
});
