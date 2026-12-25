/* How to Learn a New Domain Fast track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (intermediate.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'reading-a-process': {
    quiz: [
      {
        q: 'In a swimlane diagram, what does an arrow that <b>crosses from one lane to another</b> show?',
        o: ['A decision', 'A handoff between roles', 'A system error', 'The end of the process'],
        a: 1,
        why: 'Each lane is a role. Crossing lanes means the work passes to someone else: a place where it can wait or data can be lost.'
      },
      {
        q: 'Hoshi Foods retypes each order for 4 minutes and each delivery slip for 2 minutes, at 300 orders a day. How much retyping is that?',
        o: ['6 hours a day', '18 hours a day', '30 hours a day', '60 hours a day'],
        a: 2,
        why: '(4 + 2) min × 300 = 1,800 min = 30 hours a day: about four full-time people doing nothing but typing.'
      },
      {
        q: 'Why draw the <b>as-is</b> process before the to-be?',
        o: [
          'It shows today’s hidden rules and exceptions, and gives a baseline to measure the change',
          'Clients expect a diagram, even if nobody uses it',
          'The to-be is always a copy of the as-is with a new system',
          'So the team can skip interviews with the users'
        ],
        a: 0,
        why: 'The as-is reveals exceptions the new system must still handle, and its numbers (handoffs, minutes) prove the improvement later.'
      },
      {
        q: 'Who should check that the as-is diagram is right?',
        o: ['Only the project manager', 'The vendor’s architect', 'A consultant who has seen similar companies', 'The people who do the work every day'],
        a: 3,
        why: 'Managers and manuals describe the official process. The people doing the work know the real steps, shortcuts and exceptions.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick a process you know (a leave request, an expense claim, a customer return). Draw it as swimlanes: one lane per role, boxes for tasks, diamonds for decisions. Then count the handoffs and the manual retyping steps, and sketch a to-be with fewer of both.',
      hint: 'Start from one real case from last week, not the rule book. Mark every arrow that crosses a lane.',
      solution: 'Example (expense claim): lanes Employee, Manager, Finance. As-is: employee fills an Excel form → prints and signs → manager signs (decision: approve?) → finance retypes into the accounting system → pays. Handoffs 3, retyping 1, plus a paper step. To-be: employee submits in a web form with a photo of the receipt → manager approves on phone → data flows to accounting → pay. Handoffs 2, retyping 0. Exception path: missing receipt goes back to the employee.',
      lang: 'notes'
    }
  },
  'interviewing-users': {
    quiz: [
      {
        q: 'Which question will teach Ken the most about how orders are taken?',
        o: [
          '“Do you use the order system?”',
          '“Is the current process OK?”',
          '“Walk me through yesterday’s first order.”',
          '“Would you like an EDI system?”'
        ],
        a: 2,
        why: 'An open question about a real, recent case brings out the actual steps, tools and exceptions. The others get yes/no or a leading answer.'
      },
      {
        q: 'The manager says most orders come by EDI. The clerk counts 120 EDI, 135 fax and 45 phone orders. What share is <b>not</b> EDI?',
        o: ['40%', '45%', '55%', '60%'],
        a: 3,
        why: '(135 + 45) ÷ 300 = 180 ÷ 300 = 60%. Data from the front line corrects the official view.'
      },
      {
        q: 'Ueno-san phones the warehouse even though there is a stock screen. What is the best next step?',
        o: [
          'Ask why: a workaround usually shows where the system fails',
          'Note that the clerk should be trained to use the screen',
          'Ignore it: it is outside the project scope',
          'Ask the manager whether this is allowed'
        ],
        a: 0,
        why: 'Workarounds are signals. Here the screen is a day behind, which is a real requirement for the new system.'
      },
      {
        q: 'What is the main purpose of a <b>playback</b> at the end of an interview?',
        o: [
          'To show the client that the vendor is busy',
          'To let the person correct your understanding before it becomes a requirement',
          'To record the meeting for legal reasons',
          'To sell the next phase of the project'
        ],
        a: 1,
        why: 'Saying back what you heard catches misunderstandings while the person is still in the room. Then confirm it in writing.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have 45 minutes with a warehouse supervisor at a client you do not know yet. Write your interview plan: the goal, three themes, five open questions, and how you will close the session.',
      hint: 'Ask for real recent examples and for exceptions. Avoid yes/no questions and questions that suggest the answer.',
      solution: 'Goal: understand how goods are received, stored and shipped today. Themes: a normal day, exceptions, tools and data. Questions: 1) “Walk me through this morning from the first truck.” 2) “What did you do when something did not match the delivery note?” 3) “Which screens, sheets or papers did you use, and for what?” 4) “What went wrong last week, and how did you fix it?” 5) “If you could change one thing, what would it be, and why?” Close: play back the 3–5 key points, confirm open questions and who answers them, send a written summary the same day.',
      lang: 'notes'
    }
  },
  'mapping-systems-data': {
    quiz: [
      {
        q: 'Which of these is <b>master data</b>?',
        o: ['Today’s orders', 'The customer list with addresses and payment terms', 'Yesterday’s delivery slips', 'Last month’s invoices'],
        a: 1,
        why: 'Master data changes slowly and is shared by many processes (customers, products, prices). Orders, slips and invoices are transaction data.'
      },
      {
        q: 'The order system has 1,200 customers and accounting has 1,186. What should the team do first?',
        o: [
          'Delete the 14 extra customers from the order system',
          'Copy the order system over accounting every night without checking',
          'Compare the records, find why they differ, and agree which system owns customer data',
          'Leave it: small differences are normal'
        ],
        a: 2,
        why: 'Find the cause of the 14 differences, then name one source of truth. Copying or deleting blindly can break invoices.'
      },
      {
        q: 'On Hoshi Foods’ map, 3 of the 5 data flows are retyped by hand. Why do they matter most?',
        o: [
          'They are where errors, delays and duplicate copies appear',
          'Retyped flows are always illegal',
          'They are the fastest flows in the company',
          'They cost nothing because staff are already paid'
        ],
        a: 0,
        why: 'Manual flows add time and typing errors and create second copies of data that drift apart. They are prime candidates for integration.'
      },
      {
        q: 'Why must the <b>Excel price sheet</b> be on the systems map?',
        o: [
          'It should not: only real systems belong on the map',
          'Because Excel is always the source of truth',
          'Because IT owns every spreadsheet',
          'Because it holds business data and rules that feed a real system'
        ],
        a: 3,
        why: 'Spreadsheets and paper often hold key data and rules. Leave them off and the new system will miss them.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draw a systems map for a small online shop: web store, payment service, warehouse sheet, accounting software and email. Mark each flow as automatic or manual, and name the source of truth for customers, products, stock and prices.',
      hint: 'Follow one order from the click to the money in the bank. Each time data moves, draw an arrow and ask “who or what moves it?”.',
      solution: 'Flows: web store → payment service (payment, automatic); payment → accounting (sales, manual monthly export); web store → email (order confirmation, automatic); web store → warehouse sheet (orders, copied by hand each morning); warehouse sheet → web store (stock, updated by hand). Sources of truth: customers = web store; products and prices = web store; stock = warehouse sheet today (should move to the web store or a stock system). Risks: two manual flows (orders, stock) cause overselling; the monthly export delays accounting.',
      lang: 'notes'
    }
  }
});
