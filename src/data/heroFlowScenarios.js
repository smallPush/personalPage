export const FLOW_NODES = [
  { id: 'bizum', label: 'Bizum', group: 'payments', topic: 'payments' },
  { id: 'redsys', label: 'Redsys', group: 'payments', topic: 'payments' },
  { id: 'sepa', label: 'SEPA', group: 'payments', topic: 'payments' },
  { id: 'civicrm', label: 'CiviCRM', group: 'hub', topic: 'payments' },
  { id: 'members', labelKey: 'hero.flow.members', group: 'memberships', topic: 'memberships' },
  { id: 'modelo182', labelKey: 'hero.flow.modelo182', group: 'modelo182', topic: 'modelo182' },
];

export const SCENARIO_BUTTON_IDS = ['sepa-return', 'missing-nif', 'recurring'];

export const FLOW_SCENARIOS = {
  bizum: {
    id: 'bizum',
    sources: ['bizum'],
    targets: ['members', 'modelo182'],
    severity: 'normal',
    topic: 'payments',
    pauseAtHubMs: 0,
  },
  redsys: {
    id: 'redsys',
    sources: ['redsys'],
    targets: ['members', 'modelo182'],
    severity: 'normal',
    topic: 'payments',
    pauseAtHubMs: 0,
  },
  sepa: {
    id: 'sepa',
    sources: ['sepa'],
    targets: ['members', 'modelo182'],
    severity: 'normal',
    topic: 'payments',
    pauseAtHubMs: 0,
  },
  civicrm: {
    id: 'civicrm',
    sources: ['bizum', 'redsys', 'sepa'],
    targets: ['members', 'modelo182'],
    severity: 'normal',
    topic: 'payments',
    pauseAtHubMs: 0,
  },
  members: {
    id: 'members',
    sources: ['sepa'],
    targets: ['members'],
    severity: 'normal',
    topic: 'memberships',
    pauseAtHubMs: 0,
  },
  modelo182: {
    id: 'modelo182',
    sources: ['bizum', 'redsys'],
    targets: ['modelo182'],
    severity: 'normal',
    topic: 'modelo182',
    pauseAtHubMs: 0,
  },
  'sepa-return': {
    id: 'sepa-return',
    sources: ['sepa'],
    targets: ['members'],
    severity: 'warning',
    topic: 'payments',
    pauseAtHubMs: 280,
  },
  'missing-nif': {
    id: 'missing-nif',
    sources: ['bizum'],
    targets: ['modelo182'],
    severity: 'warning',
    topic: 'modelo182',
    pauseAtHubMs: 750,
  },
  recurring: {
    id: 'recurring',
    sources: ['redsys', 'sepa'],
    targets: ['members', 'modelo182'],
    severity: 'normal',
    topic: 'memberships',
    pauseAtHubMs: 0,
    repeating: true,
  },
};

export function getFlowNodeById(nodeId) {
  return FLOW_NODES.find((node) => node.id === nodeId) || null;
}

export function getHighlightedGroups(activeTopic, activeEventId) {
  const groups = new Set();

  if (activeTopic) {
    groups.add(activeTopic);
    groups.add('hub');
    return groups;
  }

  const scenario = activeEventId ? FLOW_SCENARIOS[activeEventId] : null;
  if (!scenario) return groups;

  groups.add('hub');
  if (scenario.sources.some((id) => id === 'bizum' || id === 'redsys' || id === 'sepa')) {
    groups.add('payments');
  }
  if (scenario.targets.includes('members')) {
    groups.add('memberships');
  }
  if (scenario.targets.includes('modelo182')) {
    groups.add('modelo182');
  }
  return groups;
}
