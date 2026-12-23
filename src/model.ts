import { wrapLanguageModel } from 'ai';
import type { LanguageModel } from 'ai';
import { cassetteMiddleware } from '@nkwib/tapedeck';
import type { CassetteMode } from '@nkwib/tapedeck';

/** One named cassette holds every model call the flow makes. */
export const CASSETTE = 'order-lookup.json';
export const CASSETTE_DIR = './cassettes';

type WrappableModel = Parameters<typeof wrapLanguageModel>[0]['model'];

/**
 * Wrap any model with the tapedeck cassette middleware.
 *
 * The default mode is replay: running anything in this repo without
 * CASSETTE_MODE set never touches the network. `withCassette` (used by the
 * test and the record scripts) overrides mode and cassette name for its scope.
 */
export function cassetteModel(model: WrappableModel): LanguageModel {
  const mode = (process.env.CASSETTE_MODE as CassetteMode | undefined) ?? 'replay';
  return wrapLanguageModel({
    model,
    middleware: cassetteMiddleware({
      mode,
      cassetteDir: CASSETTE_DIR,
      // Also redact identifiers if they appear outside response headers.
      redact: [
        'anthropic-organization-id',
        'anthropic-workspace-id',
        /^anthropic-ratelimit-/,
        'request-id',
        'cf-ray',
        'traceresponse',
      ],
    }),
  });
}
