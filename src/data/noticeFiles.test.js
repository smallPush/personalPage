import { expect, it } from 'vitest';
import { notices } from './notices';

const files = import.meta.glob('/public/notices/*.md');

function missingFiles(entries, paths) {
  return entries.filter(({ filename }) => !paths.includes(`/public/notices/${filename}`));
}

it('requires a base Markdown file for every notice', () => {
  expect(missingFiles(notices, Object.keys(files)),
    'Add the base file or correct filename in notices.js. Convention: AGENTS.md').toEqual([]);
});

it('does not count a translation as a base file', () => {
  const entry = { filename: 'example.md' };
  expect(missingFiles([entry], ['/public/notices/es_example.md'])).toEqual([entry]);
});
