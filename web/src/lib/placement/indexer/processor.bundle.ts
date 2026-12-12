/**
 * THE ENTRY THE PROCESSOR BUNDLE IS BUILT FROM, for `etherfold run` in the
 * notifier's stack (`with/services`: `web/notifier/build.mjs`, which reads it
 * from `web/notifier/subject.mjs`): one self-contained file exporting
 * `createProcessor`, the shape `etherfold run -p` takes (its bytes are the
 * processor's identity, etherfold ADR-0086). The tab does not run it: its
 * worker folds `./processor` directly.
 *
 * It hands back the AUTHORING object and names no store and no contract: what
 * to index is the source, given to `etherfold run` as `INDEXING_SOURCE`.
 */
import {placementProcessor} from './processor';

export const createProcessor = () => placementProcessor;
