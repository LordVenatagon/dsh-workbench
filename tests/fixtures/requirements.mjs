// Public M1 inputs. The test assertions keep their expected results separately.
const records = new Map([
  ['R-101', {
    id: 'R-101',
    title: 'Release preparation',
    plannedDate: '2026-12-18',
    internalNote: 'fixture-only field'
  }],
  ['R-102', {
    id: 'R-102',
    title: 'Intake review',
    plannedDate: '2026-12-21',
    internalNote: 'fixture-only field'
  }]
]);

const grants = new Map([
  ['A', 'R-101'],
  ['B', 'R-102']
]);

export function publicFixture(coverage = 'complete') {
  return {
    access: { mayRead: (subject, id) => grants.get(subject) === id },
    source: {
      listIds: () => ({ ids: [...records.keys()], coverage }),
      find: id => records.get(id)
    }
  };
}
