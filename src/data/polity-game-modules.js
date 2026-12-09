import articles from './polity-game.json'

function questions(groups) {
  return groups.flatMap((group) => group.map(([number, quote, page]) => ({
    number, quote, page, options: group.map(([option]) => option),
  })))
}

export const polityModules = [
  {
    id: 'articles', name: 'Articles', description: 'Identify the article from its exact wording.',
    prompt: 'Which article contains this excerpt?', prefix: 'Article', questions: articles,
  },
  {
    id: 'preamble', name: 'Preamble', description: 'Match each phrase to its constitutional ideal.',
    prompt: 'Which Preamble ideal does this phrase describe?', prefix: '',
    questions: questions([[
      ['Justice', 'social, economic and political;', 32],
      ['Liberty', 'of thought, expression, belief, faith and worship;', 32],
      ['Equality', 'of status and of opportunity;', 32],
      ['Fraternity', 'assuring the dignity of the individual and the unity and integrity of the Nation;', 32],
    ]]),
  },
  {
    id: 'parts', name: 'Parts of the Constitution', description: 'Match the subject heading to its Part number.',
    prompt: 'Which Part has this heading?', prefix: 'Part',
    questions: questions([
      [['III', 'FUNDAMENTAL RIGHTS', 5], ['IV', 'DIRECTIVE PRINCIPLES OF STATE POLICY', 6],
        ['IVA', 'FUNDAMENTAL DUTIES', 7], ['V', 'THE UNION', 7]],
      [['VI', 'THE STATES', 12], ['IX', 'THE PANCHAYATS', 17],
        ['IXA', 'THE MUNICIPALITIES', 18], ['XII', 'FINANCE, PROPERTY, CONTRACTS AND SUITS', 21]],
      [['XV', 'ELECTIONS', 25], ['XVIII', 'EMERGENCY PROVISIONS', 27],
        ['XX', 'AMENDMENT OF THE CONSTITUTION', 28], ['XIV', 'SERVICES UNDER THE UNION AND THE STATES', 23]],
    ]),
  },
  {
    id: 'schedules', name: 'Schedules', description: 'Identify the Schedule from its subject or a named list.',
    prompt: 'Which Schedule contains this heading?', prefix: 'Schedule',
    questions: questions([
      [['1', 'The Union territories.', 30], ['2', 'Provisions as to the President and the Governors of States.', 30],
        ['3', 'Forms of Oaths or Affirmations.', 30], ['4', 'Allocation of seats in the Council of States.', 31]],
      [['5', 'Provisions as to the Administration and Control of Scheduled Areas and Scheduled Tribes', 31],
        ['6', 'Provisions as to the Administration of Tribal Areas in the States of Assam, Meghalaya, Tripura and Mizoram.', 31],
        ['11', 'Powers, authority and responsibilities of Panchayats.', 31],
        ['12', 'Powers, authority and responsibilities of Municipalities, etc.', 31]],
      [['7', 'Concurrent List.', 31], ['8', 'Languages.', 31],
        ['9', 'Validation of certain Acts and Regulations.', 31], ['10', 'Provisions as to disqualification on ground of defection.', 31]],
    ]),
  },
]
