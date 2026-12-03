// All people, records and figures in this file are fictional.
export const documents = {
  carrier: {
    title: 'Adjuster letter', page: 'p. 1', date: 'April 8, 2025', author: 'Grove Mutual',
    text: 'Six weeks elapsed between the February 6 referral and the first documented PT visit on March 20. Please explain the interval.'
  },
  referral: {
    title: 'Orthopedic note', page: 'p. 3', date: 'February 6, 2025', author: 'Harbor Orthopedics',
    text: 'Mara Vega reports right shoulder pain since the February 4 collision. Referral placed today for outpatient physical therapy. Follow up after the initial course of therapy.'
  },
  evaluation: {
    title: 'PT evaluation', page: 'p. 1', date: 'March 20, 2025', author: 'Harbor Physical Therapy',
    text: 'Initial visit at this clinic for right shoulder pain. Patient reports difficulty reaching overhead at work. Home exercises reviewed today.'
  },
  scheduling: {
    title: 'PT scheduling log', page: 'p. 4', date: 'February 7 and 14, 2025', author: 'Harbor Physical Therapy',
    text: 'Feb 7 — Patient called about referral. First opening offered: March 20. Patient accepted and requested cancellation list.\nFeb 14 — Patient called to check for an earlier visit. No earlier slot available.'
  },
  employer: {
    title: 'Employer letter', page: 'p. 1', date: 'February 21, 2025', author: 'Vale Supply · Payroll office',
    text: 'Mara Vega missed five scheduled eight-hour shifts from February 10 through February 14. Her regular hourly rate was $24.00. This letter confirms scheduled hours and absences.'
  },
  restriction: {
    title: 'Work-status note', page: 'p. 1', date: 'February 7, 2025', author: 'Harbor Orthopedics',
    text: 'Please excuse Mara Vega from work February 10 through February 14. Reassess at the end of that period.'
  },
  payroll: {
    title: 'Payroll register', page: 'p. 2', date: 'Pay period ending February 14, 2025', author: 'Vale Supply · Payroll office',
    text: 'Feb 10–14 absence: 40.0 scheduled hours. Accrued paid leave used: 16.0 hours at $24.00, gross paid $384.00. Unpaid absence: 24.0 hours at $24.00, gross unpaid $576.00.'
  },
  testimony: {
    title: 'Lane deposition', page: '18:7–12', date: 'June 12, 2025', author: 'Deposition of Ellis Lane · Alder Freight driver',
    text: '7   Q. Between leaving the depot and the collision,\n8      did you use the dispatch tablet?\n9   A. No. I didn’t use the tablet on that stretch.\n10  Q. Where was it mounted?\n11  A. To the right of the steering wheel,\n12     in its cradle.'
  },
  collision: {
    title: 'Collision report', page: 'p. 2', date: 'February 4, 2025', author: 'Traffic unit · Incident narrative',
    text: 'At 08:17 dispatch received a call reporting a rear-end collision involving Alder Freight Unit 14 and the vehicle operated by Mara Vega. Exact time of impact unknown.'
  },
  dispatch: {
    title: 'Dispatch audit log', page: 'p. 1', date: 'February 4, 2025', author: 'Alder Freight · Unit 14 terminal export',
    text: '08:16:42 | Unit 14 | Route change acknowledged | Vehicle account.\nThe export identifies the terminal and event time. Operator identity and input method are not captured.'
  }
};

export const issues = {
  treatment: {
    label: 'Treatment gap', question: 'Why did PT start six weeks after referral?',
    base: ['carrier', 'referral', 'evaluation'], supplement: 'scheduling', addLabel: 'Add the clinic’s scheduling log',
    draftLabel: 'Draft response to the adjuster', ask: 'What can we say about the wait for PT?',
    initial: {
      finding: 'The dates are clear. The reason for the delay is open.',
      summary: 'The referral is dated February 6. Harbor PT recorded its first visit on March 20, 42 days later. These two providers’ notes give no reason for the interval.',
      cite: ['referral', 'evaluation'],
      draft: [
        {text: 'Ms. Vega was referred for right shoulder therapy on February 6. Harbor Physical Therapy saw her for an initial evaluation on March 20.', refs: ['referral', 'evaluation']},
        {text: 'We are requesting the clinic’s scheduling history to address the six-week interval identified in your letter.', refs: ['carrier']}
      ],
      next: 'Request the appointment history and ask Ms. Vega whether she sought care elsewhere during the interval.'
    },
    updated: {
      finding: 'Vega called the next day. March 20 was the first opening.',
      summary: 'The clinic logged two calls. On February 7, Vega accepted its first opening and asked for the cancellation list. She called again on February 14.',
      cite: ['scheduling'],
      draft: [
        {text: 'Ms. Vega called Harbor Physical Therapy on February 7, one day after her referral. She accepted the first appointment offered, March 20, and asked to be placed on the cancellation list.', refs: ['referral', 'scheduling']},
        {text: 'When she called again on February 14, the clinic still had no earlier opening. Its evaluation confirms that she attended on March 20.', refs: ['scheduling', 'evaluation']}
      ],
      next: 'The log accounts for the wait at Harbor PT. Confirm with Vega whether she saw another provider in the meantime.'
    }
  },
  wages: {
    label: 'Lost earnings', question: 'How much pay did Vega actually miss?',
    base: ['employer', 'restriction'], supplement: 'payroll', addLabel: 'Add the payroll register',
    draftLabel: 'Earnings note for the demand', ask: 'What amount can I support as unpaid wages?',
    initial: {
      finding: 'Five missed shifts account for $960 in scheduled wages.',
      summary: 'The work excuse covers February 10–14. The employer confirms 40 scheduled hours at $24 an hour. The letter leaves open whether any of those hours were paid.',
      cite: ['restriction', 'employer'],
      draft: [
        {text: 'Vega was excused from work February 10–14 and missed five eight-hour shifts. At her regular rate of $24 per hour, those shifts represent $960 in scheduled gross wages.', refs: ['restriction', 'employer']},
        {text: 'The amount withheld from her pay requires the payroll register.', refs: ['employer']}
      ],
      next: 'Obtain the pay-period register and leave entries before stating an unpaid wage figure.'
    },
    updated: {
      finding: '$576 went unpaid. The other $384 was paid from accrued leave.',
      summary: 'Payroll splits the 40 missed hours into 24 unpaid hours and 16 hours of accrued leave, all at $24 per hour.',
      cite: ['employer', 'payroll'],
      draft: [
        {text: 'Of Vega’s 40 missed hours, payroll recorded 24 unpaid hours at $24 per hour, or $576 in gross unpaid wages.', refs: ['employer', 'payroll']},
        {text: 'She used 16 hours of accrued leave for the balance and received $384 for those hours. The leave used is a separate item for counsel to evaluate.', refs: ['payroll']}
      ],
      next: 'Obtain the employer’s leave policy if the firm intends to pursue the value of the depleted leave separately.'
    }
  },
  deposition: {
    label: 'Deposition prep', question: 'Who acknowledged the route change?',
    base: ['testimony', 'collision'], supplement: 'dispatch', addLabel: 'Add the dispatch audit log',
    draftLabel: 'Questions for the fleet representative', ask: 'Does the evidence establish who touched the tablet?',
    initial: {
      finding: 'Lane denied using the tablet. The report fixes the call time.',
      summary: 'Lane testified that he did not use the dispatch tablet between the depot and the collision. Police dispatch received the collision call at 8:17 a.m. The report leaves the moment of impact open.',
      cite: ['testimony', 'collision'],
      draft: [
        {text: 'Which terminal was assigned to Unit 14 on February 4, and what activity does the system record?', refs: ['testimony', 'collision']},
        {text: 'What dispatch records have you preserved for that unit around the time of the 8:17 a.m. collision call?', refs: ['collision']}
      ],
      next: 'Request the unit’s native dispatch export, field definitions and clock settings.'
    },
    updated: {
      finding: 'The log identifies Unit 14. The operator is still unknown.',
      summary: 'A route change was acknowledged at 8:16:42 a.m. on the vehicle account. That gives counsel a specific event to test against Lane’s testimony. The audit entry records neither an operator nor an input method.',
      cite: ['dispatch', 'testimony'],
      draft: [
        {text: 'What actions can produce a “Route change acknowledged” entry? Can the system acknowledge one automatically?', refs: ['dispatch']},
        {text: 'Who could use the Unit 14 account? What additional fields would identify the person or device behind this entry?', refs: ['dispatch', 'testimony']},
        {text: 'How is the terminal clock synchronized, and what evidence would place that event before or after impact? The police report times the call.', refs: ['dispatch', 'collision']}
      ],
      next: 'Establish how acknowledgments are generated and how the clocks align before using the entry to impeach Lane.'
    }
  }
};

export function recordIds(issueKey, supplemented) {
  const issue = issues[issueKey];
  return supplemented ? [...issue.base, issue.supplement] : [...issue.base];
}
