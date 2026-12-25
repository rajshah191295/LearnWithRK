/* Psychology Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People and companies are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'motivation': {
    quiz: [
      { q: 'Which three needs does <b>self-determination theory</b> name?',
        o: ['Money, status and security', 'Autonomy, competence and relatedness', 'Goals, rewards and deadlines', 'Food, safety and belonging'], a: 1,
        why: 'Deci and Ryan’s theory says lasting motivation grows when people have some choice, feel able and growing, and feel connected.' },
      { q: 'In the lesson the team’s scores were 2.1, 2.6 and 3.0 before the changes. What was the average?',
        o: ['2.4', '3.0', '2.6', '3.9'], a: 2,
        why: '(2.1 + 2.6 + 3.0) ÷ 3 = 7.7 ÷ 3 ≈ 2.6. After the changes it was (3.9 + 3.8 + 4.1) ÷ 3 ≈ 3.9.' },
      { q: 'A manager starts paying staff for every idea they post in a forum they used to enjoy. What risk does research suggest?',
        o: ['Interest in posting for its own sake may drop', 'Ideas will become more creative', 'Nothing changes, money is neutral', 'People will stop needing feedback'], a: 0,
        why: 'The overjustification effect: an expected reward for an already enjoyable task can shift people from “I like this” to “I do this for pay”.' },
      { q: 'A team faces a complex, new design task under heavy deadline pressure. What does the inverted-U pattern suggest?',
        o: ['More pressure will always speed them up', 'Pressure has no effect on complex work', 'Remove all goals and deadlines', 'Reduce pressure to a moderate level; complex tasks suffer most from high pressure'], a: 3,
        why: 'Performance peaks at moderate arousal, and the best level is lower for complex tasks. Some structure helps; panic does not.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sora runs a 6-person support team. Exit interviews say “I had no say”, “I stopped learning” and “I barely knew my teammates”. Suggest one concrete change for each of the three needs.',
      hint: 'Map each quote to one need, then pick a small, weekly practice for it.',
      solution: 'Autonomy (“no say”): let agents choose how to split their queue and propose process changes each month. Competence (“stopped learning”): one skill goal per quarter, with short weekly feedback on real tickets. Relatedness (“barely knew teammates”): a weekly 20-minute case review where the team solves a hard ticket together, plus pairing for new joiners.',
      lang: 'notes'
    }
  },
  'habits': {
    quiz: [
      { q: 'A phone chime that always comes with a friend’s message starts to lift your mood on its own. What is this?',
        o: ['Operant conditioning', 'Classical conditioning', 'Extinction', 'Habituation'], a: 1,
        why: 'A neutral cue (the chime) was paired with something meaningful (the message) until the cue alone brought the response.' },
      { q: 'In the illustrative curve, link strength was 40% after one pairing. What was it after six?',
        o: ['60%', '87%', '100%', '95%'], a: 3,
        why: 'Strength = 1 − 0.6ⁿ. After 6 pairings: 1 − 0.6⁶ ≈ 0.95, so 95%. The curve rises fast, then levels off.' },
      { q: 'Which reward schedule builds the habit that is hardest to stop?',
        o: ['A reward every single time', 'Rewards at unpredictable moments', 'A reward only on the first try', 'No rewards at all'], a: 1,
        why: 'Unpredictable (variable) rewards keep people trying, because the next attempt might pay off. This is why feeds and slot machines are so sticky.' },
      { q: 'You want to stop scrolling your phone after lunch. Which plan fits the habit loop best?',
        o: ['Keep the cue and reward, swap the routine for a short walk', 'Delete every app and rely on willpower', 'Scroll longer so you get bored', 'Change the reward to a punishment'], a: 0,
        why: 'Cues are hard to remove. Keeping the cue (after lunch) and the reward (a break) while changing the routine makes the new habit easier to keep.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team often forgets to update the ticket board after finishing work. Design a habit loop that makes updating it automatic, and say how you would reinforce it.',
      hint: 'Pick a cue that already happens every time work finishes, keep the routine tiny, and add a quick reward.',
      solution: 'Cue: merging a pull request (it happens every time work ends). Routine: a merge bot posts a one-click “move ticket to Done?” link, so the step takes seconds. Reward: the board shows the team’s weekly “done” count, and the lead thanks people at stand-up for a clean board. Reinforce soon after the behaviour, then fade the thanks to occasional once it is automatic.',
      lang: 'notes'
    }
  },
  'emotion-stress': {
    quiz: [
      { q: 'Two people get the same message, “Can we talk at 5 pm?”. One feels anxious, one feels curious. What explains the difference?',
        o: ['Their heart rates were different before', 'Their appraisal, how each reads what the event means', 'The message was different', 'One has better memory'], a: 1,
        why: 'Emotion follows appraisal. Read as a threat, the event brings anxiety; read as a challenge, it brings alert interest.' },
      { q: 'What does the short-term stress response do?',
        o: ['Slows the heart to save energy', 'Shuts down attention', 'Prepares the body to act: faster heart and breathing, stress hormones rise', 'Only affects mood, not the body'], a: 2,
        why: 'The sympathetic nervous system and hormones such as adrenaline and cortisol prepare the body for action.' },
      { q: 'In the illustrative chart, a short burst returns to 70 beats per minute. Why is constant stress, staying near 88, a concern?',
        o: ['A body that rarely recovers is linked to health problems over time', 'It means fitness is improving', 'It only matters for athletes', 'High heart rate always means danger right now'], a: 0,
        why: 'Short stress is useful; the problem is the lack of recovery. Long-term activation is linked to health problems. (General education, not medical advice.)' },
      { q: 'Before a big presentation, which strategy is <b>reappraisal</b>?',
        o: ['Hiding all signs of nerves behind a smile', 'Avoiding thinking about it until the last minute', 'Asking a colleague to present instead', 'Telling yourself the racing heart is energy that will help you perform'], a: 3,
        why: 'Reappraisal changes the meaning of the situation or the feeling. Hiding the feeling is suppression, which tends to leave the body tense.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a team and need to book a short talk with Daichi about a missed deadline. You know he worries easily. Write the meeting invite and say how it uses the lesson.',
      hint: 'An invite with no context invites a threat appraisal. What would make it read as manageable?',
      solution: 'Invite: “Quick 15-min chat tomorrow 10:00 about the API deadline. Not a big problem: I want to understand what blocked you and plan the next step together.” It gives context and a clear purpose, which reduces ambiguity, so Daichi is less likely to read it as a threat. It also signals support (“together”), which helps him prepare instead of worry.',
      lang: 'notes'
    }
  }
});
