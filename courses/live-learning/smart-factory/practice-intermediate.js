/* Industrial IoT & Smart Factory track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'smf-protocols': {
    quiz: [
      { q: 'A Modbus register 40001 returns 725. The register map says “temperature × 10”. What is the temperature?', o: ['725 °C', '7.25 °C', '72.5 °C', '0.725 °C'], a: 2,
        why: '725 ÷ 10 = 72.5 °C. Without the register map, 725 means nothing.' },
      { q: 'What does OPC UA add over classic Modbus?', o: ['An information model with units, quality and timestamps, plus built-in security', 'Higher electrical voltage', 'Only faster polling', 'A cheaper cable'], a: 0,
        why: 'OPC UA sends named, typed values in a browsable model, and has certificates, signing and encryption built in.' },
      { q: 'In MQTT, a sensor publishes once. Three apps are subscribed to the topic. How many copies does the broker send out?', o: ['None; the apps must poll the sensor', 'One, to the first app', 'Three, one to each subscriber', 'Six, two per app'], a: 2,
        why: 'Publish–subscribe: the broker forwards each message to every subscriber of the topic.' },
      { q: 'Polling 100 tags every second makes 100 reads. If only 12% change each second and you send on change, how many messages is that?', o: ['88', '12', '100', '1'], a: 1,
        why: '100 × 12% = 12 messages a second instead of 100 reads.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A plant has 30 old temperature controllers that speak only Modbus RTU, and a new cloud dashboard. Sketch the path from controller to dashboard and name the protocol on each hop.',
      hint: 'Use the lesson’s pattern: something near the machines translates, something in between gives meaning, something carries messages to many consumers.',
      solution: 'Controllers → (Modbus RTU over serial) → edge gateway, which reads registers with a register map and scales the values → (OPC UA model or local tags) → (MQTT over TLS, outbound only) → cloud broker → dashboard and historian. Agree a topic and payload format first, for example plant/line/device/tag with value, unit, quality and time.',
      lang: 'notes'
    }
  },
  'smf-edge-cloud': {
    quiz: [
      { q: '1,200 tags are read 10 times a second. How many values a second is that?', o: ['1,200', '120', '120,000', '12,000'], a: 3,
        why: '1,200 × 10 = 12,000 values a second.' },
      { q: 'The edge sends one 1-minute average per tag instead of all raw values. How much less data is that?', o: ['600 times less', '10 times less', '60 times less', '12,000 times less'], a: 0,
        why: 'Raw: 12,000 × 60 = 720,000 values a minute. Sent: 1,200. 720,000 ÷ 1,200 = 600.' },
      { q: 'The internet link to the cloud goes down. What should happen in a good design?', o: ['The line stops until the link is back', 'The edge keeps control running and buffers data to send later', 'The PLCs switch to the cloud backup', 'The data is lost and nobody notices'], a: 1,
        why: 'Control stays local; the edge stores and forwards data when the link returns.' },
      { q: 'Why do MES and dashboards read the site historian rather than the PLCs?', o: ['PLCs store more history', 'Historians are always in the cloud', 'PLCs cannot be read at all', 'So heavy reports never slow down machine control'], a: 3,
        why: 'Reading the historian keeps report load away from the control systems.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A team wants to run an AI model in the cloud that stops a press when it predicts a crack. Explain the risk and propose a better split between edge and cloud.',
      hint: 'Think about what happens to a cloud decision when the network is slow or down, and where training needs scale.',
      solution: 'Risk: a stop decision that depends on the internet fails when the link is slow or down, and a press needs a reaction in milliseconds. Better: train the model in the cloud on months of data from many presses, deploy it to the edge gateway, and let the edge (or the PLC through a safe interface) act locally. The cloud monitors model accuracy and sends updated models.',
      lang: 'notes'
    }
  },
  'smf-historian': {
    quiz: [
      { q: 'Which four parts make up one historian record?', o: ['Tag, timestamp, value, quality', 'Tag, user, password, value', 'Machine, shift, operator, count', 'Topic, broker, payload, client'], a: 0,
        why: 'Every record has the tag name, the time, the value and a quality code.' },
      { q: 'One tag is read every second. How many readings does it make in a day?', o: ['3,600', '1,440', '86,400', '864,000'], a: 2,
        why: '24 × 60 × 60 = 86,400 seconds, one reading each.' },
      { q: 'A deadband of 0.5 °C keeps 2,160 of 86,400 readings on a quiet day. How much storage is saved?', o: ['50%', '97.5%', '2.5%', '90%'], a: 1,
        why: '1 − 2,160 ÷ 86,400 = 1 − 0.025 = 97.5% saved.' },
      { q: 'A broken sensor sent 0.0 with quality Bad. What should a report do with it?', o: ['Count it like any other value', 'Replace it with 100', 'Average it twice', 'Leave it out of averages and flag it'], a: 3,
        why: 'Counting the Bad value dragged the average from 62.2 to 61.2 °C. Filter by quality first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A pressure sensor reads 0–10 bar with an accuracy of ±0.05 bar. Its historian deadband is set to 1 bar. What is wrong, and what would you choose instead?',
      hint: 'Compare the deadband with the sensor’s accuracy and with the changes engineers care about.',
      solution: 'A 1 bar deadband throws away real changes: a jump from 4.2 to 5.1 bar would never be stored. Set it near the sensor’s accuracy, for example 0.05–0.1 bar, then check with the process engineers that the stored trend still shows every change they care about.',
      lang: 'notes'
    }
  },
  'smf-oee-signals': {
    quiz: [
      { q: 'Planned time is 450 min and downtime is 50 min. What is availability?', o: ['90.0%', '88.9%', '50.0%', '11.1%'], a: 1,
        why: 'Run time 400 ÷ planned 450 = 88.9%.' },
      { q: 'The ideal cycle is 0.5 min, 720 parts were made, and run time was 400 min. What is performance?', o: ['90%', '80%', '100%', '72%'], a: 0,
        why: '0.5 × 720 = 360 min of ideal work ÷ 400 min of run time = 90%.' },
      { q: 'Availability 88.9%, performance 90%, quality 97.5%. What is OEE?', o: ['86.7%', '92.1%', '78%', '97.5%'], a: 2,
        why: '88.9% × 90% × 97.5% = 78%. Check: 702 good × 0.5 min ÷ 450 min = 78%.' },
      { q: 'Why did the paper log show 86.7% instead of 78%?', o: ['It counted rejects twice', 'It used a different shift length', 'It included the planned breaks', 'It missed the 80 minor stops of 30 s'], a: 3,
        why: 'Nobody writes down 30-second stops. The paper log treated performance as perfect, hiding a 40-minute loss.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A shift has 480 planned minutes, 60 minutes of downtime, an ideal cycle of 0.6 min, 600 parts made and 15 rejects. Compute availability, performance, quality and OEE, and check OEE a second way.',
      hint: 'Run time = planned − down. Performance = ideal cycle × count ÷ run time. Quality = good ÷ count.',
      solution: 'Run time 420 min. Availability 420 ÷ 480 = 87.5%. Performance 0.6 × 600 = 360 ÷ 420 = 85.7%. Quality 585 ÷ 600 = 97.5%. OEE = 87.5% × 85.7% × 97.5% = 73.1%.\nCheck: 585 good × 0.6 min = 351 ÷ 480 = 73.1%.',
      lang: 'notes'
    }
  }
});
