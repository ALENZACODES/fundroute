// Test stand in for @forge/bridge: invoke goes to the real handlers with fake storage and Jira.
export const invoke = (name, payload) => globalThis.__forgeInvoke(name, payload);
