import ResolverModule from '@forge/resolver';
import { kvs } from '@forge/kvs';
import { jira } from './jira.js';
import { makeHandlers, safe } from './handlers.js';

// @forge/resolver is CommonJS; this works whether the bundler hands back the class or the module.
const Resolver = ResolverModule.default || ResolverModule;
const handlers = makeHandlers({ store: {
    get: (k) => kvs.get(k),
    set: (k, v) => kvs.set(k, v),
    delete: (k) => kvs.delete(k),
    // Create only if the key is absent. Resolves false when another request already wrote it.
    create: async (k, v) => {
      try {
        await kvs.set(k, v, { keyPolicy: 'FAIL_IF_EXISTS' });
        return true;
      } catch (e) {
        if (e?.code === 'KEY_CONFLICT' || e?.responseDetails?.status === 409) return false;
        throw e;
      }
    },
  }, jira });
const resolver = new Resolver();
for (const [name, fn] of Object.entries(handlers)) resolver.define(name, safe(fn));

export const handler = resolver.getDefinitions();
