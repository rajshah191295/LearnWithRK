/* Marketing Basics & Digital Marketing track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'owned-earned-paid': {
    quiz: [
      {
        q: 'Which of these is <b>owned</b> media?',
        o: ['A press article about you', 'A search ad', 'Your email list', 'A customer\u2019s review'],
        a: 2,
        why: 'You control your email list and can reuse it at almost no cost. A press article and reviews are earned; a search ad is paid.'
      },
      {
        q: 'What is the main weakness of paid media?',
        o: ['It stops bringing visitors when you stop paying', 'It is never trusted', 'It is always slow', 'You cannot measure it'],
        a: 0,
        why: 'Paid is fast and scalable, but the reach is rented: when the budget stops, the visitors stop.'
      },
      {
        q: 'Why is earned media usually the most trusted?',
        o: [
          'Because it is the most expensive',
          'Because the brand writes it',
          'Because it appears at the top of search ads',
          'Because other people chose to say it without being paid'
        ],
        a: 3,
        why: 'People trust what others say freely more than what a brand says about itself. The trade-off: you cannot control it.'
      },
      {
        q: 'Hanabi spends ¥500,000 a month with 60% on paid. How much is that?',
        o: ['¥30,000', '¥150,000', '¥300,000', '¥600,000'],
        a: 2,
        why: '¥500,000 × 60% = <b>¥300,000</b>. Owned gets 30% (¥150,000) and earned 10% (¥50,000).'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new ramen shop has ¥200,000 a month for marketing and no channels yet. Sort five ideas into owned, earned and paid, and say how they work together.',
      hint: 'Think: what do you control, what do others say, what do you rent? Then: how does a paid visitor become an owned contact?',
      solution: 'Owned: Google Business Profile, a LINE official account (stamp card), the shop\u2019s Instagram.\n' +
        'Earned: food reviews and posts by happy customers; a local news feature.\n' +
        'Paid: map and social ads within 2 km, around lunch time.\n' +
        'Together: paid ads bring first visits → a LINE stamp card turns them into owned contacts → good bowls and a polite ask create reviews (earned) → reviews bring new people.',
      lang: 'notes'
    }
  },
  'content-marketing': {
    quiz: [
      {
        q: 'Where should content ideas come from first?',
        o: ['What the CEO wants to say', 'Random trending topics', 'Whatever rivals posted last week', 'Real customer questions from chats, comments and searches'],
        a: 3,
        why: 'Content that answers real questions finds the right people and builds trust. Each question becomes one piece.'
      },
      {
        q: '6,000 article views and 3% sign up for the free guide. How many sign-ups?',
        o: ['18', '180', '200', '1,800'],
        a: 1,
        why: '6,000 × 3% = <b>180</b> sign-ups. Then 20% try a class (36) and 25% of those join (9).'
      },
      {
        q: 'What is a <b>lead magnet</b>?',
        o: [
          'A free, useful item offered in exchange for an email address',
          'A paid ad that follows people around the web',
          'A discount code for existing customers',
          'A tool that buys email lists'
        ],
        a: 0,
        why: 'The 7-day starter plan is a lead magnet: it turns a reader into an owned contact you can nurture.'
      },
      {
        q: 'Which plan is the best use of one pillar article?',
        o: [
          'Publish it once and move on',
          'Rewrite it from scratch for every channel',
          'Cut it into short clips and an email, and publish on a steady rhythm',
          'Keep it until you have ten more'
        ],
        a: 2,
        why: 'Repurposing one deep piece into smaller formats saves effort and reaches people where they already look.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small accounting office wants new freelance clients. Plan one month of content: the questions, the formats and the next step.',
      hint: 'Start from three real questions freelancers ask. Pick a format per channel and one free item that asks for an email.',
      solution: 'Questions: “Which expenses can I claim?”, “When is the tax return due?”, “Do I need an accountant in year one?”.\n' +
        'Formats: one pillar article per question for search; 3 short videos cut from each for social; a weekly email.\n' +
        'Lead magnet: a free “expenses checklist” for an email address.\n' +
        'Nurture: tip emails → a client story → a free 15-minute call offer.\n' +
        'Rhythm: 1 article every 2 weeks, 3 clips a week, 1 email a week. (General information; tax rules: check the official source.)',
      lang: 'notes'
    }
  },
  'seo-basics': {
    quiz: [
      {
        q: 'What are the three steps a search engine follows?',
        o: ['Crawl → index → rank', 'Rank → crawl → index', 'Index → buy → rank', 'Write → post → share'],
        a: 0,
        why: 'Bots <b>crawl</b> links and sitemaps to find pages, <b>index</b> them by topic, then <b>rank</b> them for each search.'
      },
      {
        q: 'The cart page shows up in search results. What would keep it out?',
        o: ['More keywords on the page', 'Buying a search ad', 'A longer title', 'A noindex tag'],
        a: 3,
        why: 'A <b>noindex</b> tag tells search engines not to show the page in results. (Blocking crawling in robots.txt alone does not reliably remove a page.)'
      },
      {
        q: 'Someone searches “yoga stretch for desk back”. What is the intent?',
        o: ['Navigational: go to one site', 'Transactional: buy now', 'Informational: learn how', 'Local: find a shop'],
        a: 2,
        why: 'They want to <b>learn how</b>. The best page answers the question clearly, not a page that pushes a class sign-up first.'
      },
      {
        q: '8,000 people saw the result. The click rate rose from 1.5% to 9%. How many clicks now?',
        o: ['120', '600', '720', '900'],
        a: 2,
        why: '8,000 × 9% = <b>720</b> clicks, up from 8,000 × 1.5% = 120: six times as many.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A bike repair shop\u2019s page “Our Services” gets almost no search visits. Suggest five changes to help people who search “flat tyre repair near me”.',
      hint: 'Think about intent (they need help now, nearby), the title and headings, helpful content, speed on phones, and links.',
      solution: '1. A page just for flat tyre repair, titled “Flat Tyre Repair in [Town], Ready in 30 Minutes”.\n' +
        '2. Answer first: price range, time, opening hours, address and map at the top.\n' +
        '3. Helpful content: what to do before you arrive, photos of the shop, real FAQs.\n' +
        '4. Fast on phones; a tap-to-call button.\n' +
        '5. Link to it from the home page and keep the business profile (map listing) up to date.\n' +
        'Then watch impressions, clicks and calls in Search Console for a few weeks.',
      lang: 'notes'
    }
  }
});
