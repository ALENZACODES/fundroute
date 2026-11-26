// A made up example, clearly labelled as such, used by the "Load example" button and the demo.
// No real funder, program or amount is described here.

export const EXAMPLE_LABEL = 'fundroute-example';

export const EXAMPLE_ISSUES = [
  { ref: 'coordinator', summary: 'Example: hire a program coordinator for the community kitchen' },
  { ref: 'instructor', summary: 'Example: book cooking instructors for the spring sessions' },
  { ref: 'equipment', summary: 'Example: buy kitchen equipment' },
  { ref: 'supplies', summary: 'Example: order food supplies for the sessions' },
  { ref: 'venue', summary: 'Example: rent the hall for the final showcase', dueDate: '2027-06-15' },
  { ref: 'outreach', summary: 'Example: print flyers and run outreach' },
];

export function examplePlan(keyFor = () => '') {
  return {
    costs: [
      { id: 'c1', label: 'Program coordinator wages', issueKey: keyFor('coordinator'), category: 'Staff', date: '2027-03-15', amountCents: 1_200_000 },
      { id: 'c2', label: 'Cooking instructor fees', issueKey: keyFor('instructor'), category: 'Contractors', date: '2027-04-10', amountCents: 400_000 },
      { id: 'c3', label: 'Kitchen equipment', issueKey: keyFor('equipment'), category: 'Equipment', date: '2027-02-01', amountCents: 500_000 },
      { id: 'c4', label: 'Food supplies', issueKey: keyFor('supplies'), category: 'Supplies', date: '2027-05-20', amountCents: 300_000 },
      { id: 'c5', label: 'Hall rental', issueKey: keyFor('venue'), category: 'Rent', date: '2027-05-31', amountCents: 250_000 },
      { id: 'c6', label: 'Flyers and outreach', issueKey: keyFor('outreach'), category: 'Outreach', date: '2027-01-20', amountCents: 100_000 },
    ],
    funds: [
      {
        id: 'f1',
        name: 'Example city grant',
        categories: ['Staff', 'Contractors', 'Supplies'],
        start: '2027-01-01',
        end: '2027-06-30',
        availableCents: 1_000_000,
        note: 'Made up example. Staff, contractors and supplies, January to June 2027.',
      },
      {
        id: 'f2',
        name: 'Example equipment fund',
        categories: ['Equipment', 'Supplies'],
        start: '2027-01-01',
        end: '2027-12-31',
        availableCents: 950_000,
        note: 'Made up example. Equipment and supplies only.',
      },
      {
        id: 'f3',
        name: 'Example foundation grant',
        categories: ['Staff', 'Rent', 'Outreach'],
        start: '2027-01-01',
        end: '2027-05-31',
        availableCents: 800_000,
        note: 'Made up example. Ends May 31, 2027.',
      },
    ],
  };
}
