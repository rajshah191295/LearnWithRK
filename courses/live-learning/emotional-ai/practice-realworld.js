/* Emotional AI track — practice for the real-world lessons (quiz + try it). */
(function () {
  'use strict';
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'emotion-use-cases': {
      quiz: [
        { q: 'A call-centre model flags a call as “frustrated”. What should happen next?', o: ['The call is ended automatically', 'A supervisor gets a quiet hint and decides whether to join', 'The customer is tagged as “difficult” on their profile', 'The agent’s pay is reduced'], a: 1,
          why: 'The score is only an estimate. A person listens and decides; nothing is done to the customer automatically and nothing is stored about their mood.' },
        { q: 'Raw frustration scores are .25, .85, .30. What is the last-3 mean at the third window?', o: ['0.30', '0.85', '0.47', '0.55'], a: 2,
          why: '(0.25 + 0.85 + 0.30) / 3 = 1.40 / 3 ≈ 0.47. Smoothing turns one loud moment into a modest bump.' },
        { q: 'A review says “Oh great, the app crashed again.” The classifier says <i>positive</i> with 0.52 confidence. What is the best handling?', o: ['Count it as positive', 'Delete it', 'Count it twice to be safe', 'Send it to a human review queue because confidence is low'], a: 3,
          why: 'Low-confidence labels — often sarcasm or mixed feelings — should be read by a person instead of being counted.' },
        { q: 'Which statement about wellbeing chatbots is right?', o: ['They can replace a therapist for mild cases', 'They can offer support, but crisis signs must route to a person and a helpline', 'They should hide that they are bots so users open up', 'They should diagnose conditions to help users'], a: 1,
          why: 'A supportive bot is not therapy. It should say it is a bot, avoid diagnosis, and escalate crisis signs to trained humans and helplines.' }
      ],
      tryit: {
        task: 'Write <code>flag_moments(scores, alert=0.65, k=3)</code> that returns the indices where the mean of the last <code>k</code> scores is at least <code>alert</code>. With <code>CALL = [.25, .85, .30, .60, .80, .75, .45, .30]</code> it should return <code>[5, 6]</code>. Then compare with flagging the <b>raw</b> scores.',
        hint: 'For index <code>i</code>, the window is <code>scores[max(0, i - k + 1):i + 1]</code>. Average it and compare with <code>alert</code>.',
        solution: [
          'def flag_moments(scores, alert=0.65, k=3):',
          '    out = []',
          '    for i in range(len(scores)):',
          '        w = scores[max(0, i - k + 1):i + 1]',
          '        if sum(w) / len(w) >= alert:',
          '            out.append(i)',
          '    return out',
          '',
          'CALL = [.25, .85, .30, .60, .80, .75, .45, .30]',
          'print(flag_moments(CALL))                       # [5, 6]',
          'print([i for i, s in enumerate(CALL) if s >= .65])  # raw: [1, 4, 5]',
          '# raw flags 0:30 — one loud moment, a false alarm'
        ].join('\n'),
        lang: 'python'
      }
    },

    'emotion-ethics': {
      quiz: [
        { q: 'Under the EU AI Act, which use of emotion recognition is prohibited?', o: ['Inferring employees’ emotions at work to rate productivity', 'An opt-in mood journal on a personal phone', 'Counting positive and negative product reviews', 'A spell-checker'], a: 0,
          why: 'The Act prohibits inferring emotions of people in the workplace and in education, except for medical or safety reasons.' },
        { q: 'What are the exceptions to that prohibition?', o: ['Marketing and sales', 'Productivity and engagement', 'Medical or safety reasons', 'Any use with a privacy policy'], a: 2,
          why: 'Only medical or safety purposes are excepted — and such systems still need careful legal review and safeguards.' },
        { q: 'A shop shows a “last chance!” offer when a shopper seems anxious. Which principle does this break?', o: ['Data minimisation', 'Manipulation: using a feeling to push a choice', 'On-device processing', 'Aggregate reporting'], a: 1,
          why: 'It uses a detected emotional state to pressure a purchase — exploiting the person at a weak moment.' },
        { q: 'Why is emotion data treated as sensitive?', o: ['It is always very accurate', 'It is large and expensive to store', 'Laws require it to be public', 'It can hint at health and private states and can be misused'], a: 3,
          why: 'Guesses about feelings can reveal stress, depression or other private traits. Collect the minimum, protect it, delete it soon.' }
      ],
      tryit: {
        task: 'Write <code>review(place, purpose, opt_in, explained, mood_sells)</code> that returns <code>"STOP"</code>, <code>"FIX"</code>, <code>"REVIEW"</code> or <code>"GO"</code> using the lesson’s checks in order. Then add a 7th idea — a school app that detects student stress <i>for safety</i>, with opt-in and a clear notice — and predict its result before you run it.',
        hint: 'Order matters: prohibited place without an exception → STOP; mood used to sell → STOP; no opt-in or no explanation → FIX; still a limited place → REVIEW; otherwise GO.',
        solution: [
          'LIMITED = ("work", "school")',
          'EXCEPT = ("medical", "safety")',
          '',
          'def review(place, purpose, opt_in, explained, mood_sells):',
          '    if place in LIMITED and purpose not in EXCEPT:',
          '        return "STOP"',
          '    if mood_sells:',
          '        return "STOP"',
          '    if not (opt_in and explained):',
          '        return "FIX"',
          '    if place in LIMITED:',
          '        return "REVIEW"   # exception: legal review + safeguards',
          '    return "GO"',
          '',
          'print(review("work", "productivity", 0, 0, 0))  # STOP',
          'print(review("phone", "self-care", 1, 1, 0))    # GO',
          'print(review("school", "safety", 1, 1, 0))      # REVIEW'
        ].join('\n'),
        lang: 'python'
      }
    },

    'responsible-emotional-ai': {
      quiz: [
        { q: 'Which design best follows <b>purpose limitation</b>?', o: ['Collect mood data now and decide uses later', 'Use mood trends for the user and also for ad targeting', 'Use the data only for the user’s own mood trends', 'Sell anonymised moods to partners'], a: 2,
          why: 'One stated purpose, and no other use without new consent.' },
        { q: 'Why process audio <b>on the device</b>?', o: ['Raw recordings never leave the phone, so there is less to leak or misuse', 'It always makes the model more accurate', 'It removes the need for consent', 'It makes reports per person easier'], a: 0,
          why: 'On-device processing keeps the most sensitive data — the raw audio — off servers. Consent is still needed.' },
        { q: 'A design scores 3/14 with four zeros. With the rule “≥ 11 and no zeros”, what is the result?', o: ['Pass', 'Pass if the audit is done', 'Pass with conditions', 'Fail: too low and it has missing items'], a: 3,
          why: 'Both conditions fail: the total is under 11 and four items are missing entirely.' },
        { q: 'What is the best way to show an uncertain mood guess?', o: ['“You are sad.”', '“Sounds a bit low? (not sure) — Yes / Not really”', 'Hide it and act on it silently', '“82% sad” in large red text'], a: 1,
          why: 'Show the guess as a question with its confidence, and let the person correct it — their word wins.' }
      ],
      tryit: {
        task: 'Write <code>team_report(moods, min_group=50)</code> that returns <code>None</code> for groups smaller than <code>min_group</code> and otherwise a <code>Counter</code> of mood labels. Then change <code>score(design)</code> so that the <b>must-have</b> items <code>purpose</code> and <code>opt_in</code> must score 2 to pass. Test it with V1 and V2 from the lesson.',
        hint: 'Add <code>must_ok = all(design[k] == 2 for k in ("purpose", "opt_in"))</code> and include it in the pass condition.',
        solution: [
          'from collections import Counter',
          '',
          'CHECKLIST = ["purpose", "opt_in", "on_device", "aggregate",',
          '             "confidence", "override", "audit"]',
          'MUST = ("purpose", "opt_in")',
          '',
          'def team_report(moods, min_group=50):',
          '    return None if len(moods) < min_group else Counter(moods)',
          '',
          'def score(design):',
          '    total = sum(design[k] for k in CHECKLIST)',
          '    gaps = [k for k in CHECKLIST if design[k] == 0]',
          '    must_ok = all(design[k] == 2 for k in MUST)',
          '    return total, gaps, total >= 11 and not gaps and must_ok',
          '',
          'V1 = dict(purpose=1, opt_in=0, on_device=0, aggregate=0,',
          '          confidence=1, override=0, audit=1)',
          'V2 = dict(purpose=2, opt_in=2, on_device=2, aggregate=2,',
          '          confidence=2, override=2, audit=1)',
          'print(score(V1))                    # (3, [...4 gaps], False)',
          'print(score(V2))                    # (13, [], True)',
          'print(team_report(["low"] * 12))    # None: group too small'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
