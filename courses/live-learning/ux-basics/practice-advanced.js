/* UX Design Basics track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ux-accessibility': {
    quiz: [
      { q: 'What minimum contrast ratio does WCAG AA require for normal-size text?', o: ['3:1', '4.5:1', '7:1', '2:1'], a: 1,
        why: '4.5:1 for normal text at level AA; 3:1 is allowed for large text, and 7:1 is the stricter AAA level.' },
      { q: 'Grey text #AAAAAA on white has a contrast of 2.32:1. What is the verdict for normal text?', o: ['Fails: it is below 4.5:1', 'Passes: any grey on white is fine', 'Passes at AA but fails AAA', 'Cannot be judged without a screen reader'], a: 0,
        why: '2.32 is well below 4.5. #767676 (4.54:1) is about the lightest grey that passes on white.' },
      { q: 'A form shows errors only with a red border. Who is most affected?', o: ['Nobody: red is universally understood', 'Only screen reader users', 'People who cannot tell red from other colours, and screen reader users', 'Only people on old phones'], a: 2,
        why: 'Colour alone fails people with colour vision deficiency, and a border means nothing to a screen reader. Add an icon and text that explain the problem.' },
      { q: 'A magnifier icon button is read aloud as just “button”. What fixes it?', o: ['Make the icon bigger', 'Change the icon colour', 'Add a tooltip that appears on mouse hover only', 'Give it an accessible name such as “Search stores”'], a: 3,
        why: 'The screen reader reads the control’s name. A visible label or aria-label gives it one; size, colour and hover tooltips do not help.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Test one page of a site you know with three quick checks: (1) use only the Tab and Enter keys to complete the main task, (2) zoom the browser to 200%, (3) find one text colour and check its contrast with a free contrast checker. Write what failed and one fix for each.',
      hint: 'Watch for a focus ring you cannot see, menus that only open on hover, text that gets cut off at 200%, and pale grey text.',
      solution: 'Example results: (1) Tab skipped the “Add to cart” button because it is a styled div: fix by using a real button element with a visible focus ring. (2) At 200% the header covered half the screen: fix by letting the header scroll away on small viewports. (3) Grey price text #999999 on white is 2.85:1: fix by darkening it to #595959 (7.00:1).',
      lang: 'notes'
    }
  },
  'ux-metrics': {
    quiz: [
      { q: 'Task times were 48, 62, 55, 120 and 51 seconds. Why report the median (55) rather than the mean (67.2)?', o: ['The median is always larger', 'The mean cannot be calculated for five values', 'One slow session pulls the mean up; the median is not distorted by it', 'Managers prefer smaller numbers'], a: 2,
        why: 'Time data is usually skewed by a few slow sessions. The median shows the typical experience.' },
      { q: 'A participant answers 4 on an odd (positive) SUS item. How many points does it add?', o: ['3', '4', '1', '5'], a: 0,
        why: 'Odd items score answer − 1, so 4 − 1 = 3. Even (negative) items score 5 − answer.' },
      { q: 'Odd items gave 17 and even items gave 17. What is the SUS score?', o: ['34', '68', '17', '85'], a: 3,
        why: '(17 + 17) × 2.5 = 85. Multiplying by 2.5 stretches the 0–40 total to a 0–100 scale.' },
      { q: 'A team reports: “SUS rose from 66 to 72 with five users each, so the redesign is proven better.” What is the best reply?', o: ['Correct: any rise is proof', 'It is a promising direction, but five users per version cannot prove it; check what you observed and use larger samples for claims', 'SUS cannot change between versions', 'The score must be over 90 to mean anything'], a: 1,
        why: 'Small samples show direction, not proof. Combine the number with observed problems, or test more people before making strong claims.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Score this SUS response: answers for items 1–10 are 5, 1, 4, 2, 4, 2, 5, 1, 4, 2. Then decide what you would tell the team if this were the only response you had.',
      hint: 'Odd items: answer − 1. Even items: 5 − answer. Add all ten, then × 2.5.',
      solution: 'Odd items (1, 3, 5, 7, 9): 4 + 3 + 3 + 4 + 3 = 17. Even items (2, 4, 6, 8, 10): 4 + 3 + 3 + 4 + 3 = 17. Total 34 × 2.5 = 85. Message: one person rated it well above the common average of about 68, but a single response is an anecdote. Collect SUS from every participant, report the average with the number of people, and pair it with the problems you observed.',
      lang: 'notes'
    }
  },
  'ux-dark-patterns': {
    quiz: [
      { q: 'Joining takes 2 steps but cancelling takes 7, ending in a phone call. What is this pattern?', o: ['Progressive disclosure', 'A hard-to-cancel trap (easy in, hard out)', 'Error prevention', 'Onboarding'], a: 1,
        why: 'Making leaving much harder than joining keeps people subscribed against their wishes. The fair rule: cancel as easily as you joined.' },
      { q: 'The decline button says “No thanks, I like paying more.” What is this called?', o: ['Microcopy testing', 'A/B testing', 'Social proof', 'Confirmshaming'], a: 3,
        why: 'Confirmshaming uses guilt to push people towards “yes”. A neutral “No thanks” respects the choice.' },
      { q: 'An offer shows ¥980 a month, then a ¥330 fee appears at checkout. What is the real monthly price?', o: ['¥1,310', '¥980', '¥650', '¥1,000'], a: 0,
        why: '¥980 + ¥330 = ¥1,310. Showing the full price up front avoids drip pricing.' },
      { q: 'A pre-ticked newsletter box raised sign-ups this month. What is the strongest argument against it?', o: ['Ticked boxes look old-fashioned', 'It is hard to build', 'People did not choose it, so expect unsubscribes, complaints, lost trust and possible legal problems', 'Newsletters never work'], a: 2,
        why: 'The metric looks better but measures accidents, not interest. The long-term costs usually outweigh it; measure engaged subscribers instead.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick a subscription you have (video, music, cloud storage). Count the steps to join and the steps to cancel, note any pre-ticked boxes, guilt wording or late fees, and write a fair version of the cancel flow.',
      hint: 'Count every screen and decision. Look at the wording of the “no” option and at whether the price you first saw matches the price you pay.',
      solution: 'Example: joining took 3 steps; cancelling took 6 (Account → Plan → Cancel → “Are you sure?” → discount offer → survey). The “keep my benefits” button was large and the cancel link small grey text. Fair version: Account → Plan → “Cancel plan” → confirm screen with the end date and an optional reason → done, 3 steps, with equal-sized buttons and a confirmation email.',
      lang: 'notes'
    }
  }
});
