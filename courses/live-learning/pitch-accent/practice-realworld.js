/* Japanese Pronunciation & Pitch Accent track: "Check yourself" quizzes and Try-it tasks for the Real-world lessons.
 * Every example is original; people, companies and phone numbers are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pa-phone-numbers': {
    quiz: [
      { q: 'How is 2 often read in a phone number?', o: ['ふた', 'に, short', 'にい, stretched to two beats', 'つー'], a: 2,
        why: 'に is one mora; stretching it to にい gives every digit two beats, which keeps the rhythm even.' },
      { q: 'Which readings are safest for 4 and 7 on the phone?', o: ['し and しち', 'よん and なな', 'よ and しち', 'し and なな'], a: 1,
        why: 'し and しち are easy to confuse with each other and with いち (1). よん and なな sound distinct.' },
      { q: 'What do speakers say for the hyphen in 03-6812-4579?', o: ['の', 'と', 'から', 'Nothing'], a: 0,
        why: 'Each hyphen is read as の, with a short pause: ゼロさんの、ろくはちいちにいの…' },
      { q: 'You took a callback number from a client. What should you do next?', o: ['Hang up quickly to save time', 'Ask them to email it', 'Thank them only', 'Read it back (復唱) in the same rhythm'], a: 3,
        why: 'Reading it back is normal and polite in Japanese business and catches mistakes at once.' }
    ],
    tryit: {
      task: '<b>Read it aloud.</b> Write the kana reading of the fictional number 045-210-7783, with の at each hyphen and two beats per digit.',
      hint: 'Use ゼロ, にい, ごお, よん and なな.',
      solution: 'ゼロよんごおの、にいいちゼロの、ななななはちさん (zero yon gō no, nii ichi zero no, nana nana hachi san)',
      lang: 'notes'
    }
  },
  'pa-misheard-at-work': {
    quiz: [
      { q: 'What is the difference between 予約 and 要約?', o: ['One beat: よやく (booking) has 3 morae, ようやく (summary) has 4', 'Only the pitch', 'One is polite', 'They are the same word'], a: 0,
        why: 'The long vowel よう is the whole difference. Rushing it turns a summary into a booking.' },
      { q: '書類 and 種類 differ in…', o: ['the number of morae', 'the vowel: sho vs shu', 'the small っ', 'the final ん'], a: 1,
        why: 'Both are 3 morae. しょるい (documents) has o; しゅるい (types) has u.' },
      { q: 'Why do many speakers say ななじ for 7:00?', o: ['It is more formal', 'It is the only correct reading', 'しちじ is easy to confuse with いちじ (1:00)', 'Because of pitch accent'], a: 2,
        why: 'しちじ and いちじ differ by one sound. ななじ, or 19時 in writing, removes the risk.' },
      { q: 'A good way to confirm a kanji word on the phone is…', o: ['spell it in English letters', 'say it louder and slower', 'repeat it three times', 'name its kanji through a common word, e.g. 必要の「要」'], a: 3,
        why: 'Naming the kanji through a well-known word is a common Japanese way to confirm which word you mean.' }
    ],
    tryit: {
      task: '<b>Confirm politely.</b> Your manager asks for the しょるい by Friday, but the line was bad. Write one polite Japanese sentence to confirm you heard “documents”, not “types”.',
      hint: 'Use つまり and a plain reword, or a kanji check, and end with でよろしいでしょうか.',
      solution: 'すみません、「書類」、つまり資料のファイルのことでよろしいでしょうか。 (Sorry, by “shorui” you mean the document files, correct?)',
      lang: 'notes'
    }
  },
  'pa-presentation': {
    quiz: [
      { q: 'What is shadowing?', o: ['Reading silently', 'Speaking along with a model recording, a moment behind', 'Writing a script', 'Translating line by line'], a: 1,
        why: 'Shadowing means copying a native model’s rhythm and melody in real time, a moment behind.' },
      { q: 'Ravi practises 5 days a week: 10, 15, 20 and 20 minutes a day in weeks 1–4. How many minutes in total?', o: ['65', '260', '325', '400'], a: 2,
        why: '(10 + 15 + 20 + 20) × 5 = 65 × 5 = 325 minutes.' },
      { q: 'You cannot find the accent of a katakana product term. What should you do?', o: ['Leave it open and ask a Japanese colleague to say it', 'Use English stress', 'Guess and stay consistent', 'Avoid the word'], a: 0,
        why: 'Do not guess. Some loanwords even have two accepted accents; a colleague’s model is the best reference.' },
      { q: 'With limited time, what should you prepare first?', o: ['Every word equally', 'Only grammar', 'The Q&A answers only', 'Key terms, numbers and the opening'], a: 3,
        why: 'These carry the meaning and the first impression. Polishing everything at once spreads the effort too thin.' }
    ],
    tryit: {
      task: '<b>Mark a line.</b> Mark phrase breaks (|) and whispered vowels in: 本日は弊社のサービスをご紹介します。',
      hint: 'One phrase per word + particle; look at the end of します.',
      solution: '本日は | 弊社の | サービスを | ご紹介しま(す)。 — the final u of します is usually whispered.',
      lang: 'notes'
    }
  }
});
