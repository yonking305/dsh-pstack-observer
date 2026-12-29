// The package test entry (`node --test test.mjs`) loads every synthetic suite.
// Each test file can also be run directly with `node --test test/*.test.mjs`.
import './test/zstd-frames.test.mjs';
import './test/session-insight.test.mjs';
import './test/observer.test.mjs';
import './test/index.test.mjs';
import './test/package.test.mjs';
import './test/flow-templates.test.mjs';
import './test/file-preview.test.mjs';
import './test/acceptance-report.test.mjs';
