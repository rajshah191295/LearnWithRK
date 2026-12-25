/* Payments & Cards track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (core.js). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pay-four-party': {
    quiz: [
      { q: 'In the four-party model, who decides whether Aoi’s card payment is approved?', o: ['The merchant’s PSP', 'The card network', 'The issuer, Aoi’s card bank', 'The acquirer'], a: 2,
        why: 'The issuer holds Aoi’s account and the credit risk, so it gives the yes or no. The others pass the question on, and can only block for their own rules.' },
      { q: 'Which party signs the merchant agreement and pays the shop for its card sales?', o: ['The acquirer', 'The issuer', 'The card network', 'The cardholder’s bank branch'], a: 0,
        why: 'The acquirer is on the merchant’s side: it accepts the shop’s card sales and pays the shop, often through a PSP in front of it.' },
      { q: 'What does the card network (scheme) mainly do?', o: ['Lends money to cardholders', 'Sets the rules, routes messages and runs clearing and settlement between banks', 'Sells terminals to shops', 'Decides the shop’s prices'], a: 1,
        why: 'The network connects issuers and acquirers that do not know each other. It does not lend: the issuer gives the credit.' },
      { q: 'What makes a card scheme “three-party”?', o: ['It has three card brands', 'Three banks share each fee', 'It works only in three countries', 'One company issues the cards and acquires the merchants itself'], a: 3,
        why: 'In a three-party scheme the same company is network, issuer and acquirer, so the shop signs a separate contract with it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A café owner says: “The card terminal declined my customer, so the terminal company must have a problem.” Explain in three sentences who really decided, and what the café can do.',
      hint: 'Draw the loop: café → PSP → acquirer → network → issuer. Who holds the customer’s account?',
      solution: 'The decline almost always came from the customer’s issuer, which holds the account and checks the limit and fraud risk; the PSP and terminal only pass the answer back. The café cannot change the issuer’s decision, but it can ask the customer to try another card or method, or to call the bank. If many cards decline at once, the café should then ask its PSP whether there is an outage.',
      lang: 'notes'
    }
  },
  'pay-mdr': {
    quiz: [
      { q: 'On a ¥10,000 sale with a 3.25% MDR, how much does Hinoki Coffee receive?', o: ['¥9,800', '¥9,675', '¥9,985', '¥10,000, the fee is billed later'], a: 1,
        why: '3.25% of ¥10,000 is ¥325, so the shop receives ¥10,000 − ¥325 = ¥9,675.' },
      { q: 'Who receives the interchange fee?', o: ['The issuer', 'The acquirer', 'The card network', 'The merchant'], a: 0,
        why: 'Interchange is paid by the acquirer to the issuer on each sale. It funds points, fraud losses and the free credit period.' },
      { q: 'In the lesson, interchange is ¥200 and scheme fees ¥15 of the ¥325 MDR. What does the acquirer side keep?', o: ['¥125', '¥325', '¥110', '¥215'], a: 2,
        why: '¥325 − ¥200 − ¥15 = ¥110. That pays for terminals, support, merchant risk and profit.' },
      { q: 'Why might a shop with many debit card sales prefer interchange++ pricing?', o: ['It removes the scheme fees', 'It is always a fixed fee per sale', 'It hides the acquirer’s markup', 'Cheap cards cost less, because the real interchange is passed through'], a: 3,
        why: 'Under IC++ each sale pays its real interchange and scheme fee plus a markup, so a low-interchange debit card costs far less than a blended rate.' }
    ],
    tryit: {
      task: '<b>Work it out.</b> A shop sells ¥5,000 by card. MDR 3.0%, interchange 1.8%, scheme fees 0.15%. How much does the shop receive, and how is the fee split?',
      hint: 'Work out the MDR in yen first, then subtract interchange and scheme fees from it.',
      solution: 'MDR: 3.0% × ¥5,000 = ¥150, so the shop receives ¥4,850. Interchange to the issuer: 1.8% = ¥90. Scheme fees: 0.15% = ¥7.5 (about ¥8). The acquirer side keeps the rest: ¥150 − ¥90 − ¥7.5 = ¥52.5.',
      lang: 'notes'
    }
  },
  'pay-auth-clear-settle': {
    quiz: [
      { q: 'Hotel Sora authorises ¥30,000 at check-in. What has happened to the money?', o: ['¥30,000 has moved to the hotel', 'Nothing has moved; the amount is held on Aoi’s credit line', 'The issuer has paid the acquirer', 'Aoi has been billed'], a: 1,
        why: 'Authorisation is a promise with a hold. Money only moves at settlement, after clearing.' },
      { q: 'At check-out the bill is ¥28,000. What should the hotel do?', o: ['Capture ¥30,000 and refund ¥2,000', 'Authorise again for ¥28,000', 'Capture ¥28,000; the other ¥2,000 of the hold is released', 'Do nothing; settlement is automatic'], a: 2,
        why: 'The hotel captures the final amount. The rest of the hold is released, so no refund is needed.' },
      { q: 'What does clearing do?', o: ['Moves the money to the shop', 'Checks the card’s limit in real time', 'Releases the hold', 'Sends the final sale records from acquirer to issuer through the network, usually in batches'], a: 3,
        why: 'Clearing fixes the final amount and posts it to the cardholder’s statement. Settlement then moves the net money.' },
      { q: 'With 2% interchange and a 3.25% MDR on ¥28,000, what does the issuer pay and what does the hotel receive?', o: ['Issuer pays ¥27,440; hotel receives ¥27,090', 'Issuer pays ¥28,000; hotel receives ¥28,000', 'Issuer pays ¥27,090; hotel receives ¥27,440', 'Issuer pays ¥27,440; hotel receives ¥27,440'], a: 0,
        why: 'Issuer: ¥28,000 − ¥560 interchange = ¥27,440. Hotel: ¥28,000 − ¥910 MDR = ¥27,090. The acquirer keeps the difference, minus scheme fees.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An online shop ships goods as soon as “approved” appears, but finance sees that some orders were never paid. Write down the likely cause and two fixes.',
      hint: 'Which stage turns an approval into a sale that will be cleared?',
      solution: 'The orders were authorised but never captured, so the holds expired and nothing was cleared or settled. Fix 1: capture automatically when the parcel ships, and alert on authorisations older than a few days. Fix 2: reconcile daily, matching orders to captured sales in the settlement file, so missing captures show up at once.',
      lang: 'notes'
    }
  }
});
