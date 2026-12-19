import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { ESLint } from 'eslint';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const files = git('diff', '--cached', '--name-only', '--diff-filter=ACMRT', '-z')
  .split('\0')
  .filter(path => /\.jsx?$/.test(path));

if (files.length) {
  const eslint = new ESLint();
  const results = [];
  for (const filePath of files) {
    // Read the index so unstaged edits cannot hide or introduce lint errors.
    const source = git('show', `:${filePath}`);
    results.push(...await eslint.lintText(source, { filePath, warnIgnored: false }));
  }

  const formatter = await eslint.loadFormatter();
  const report = await formatter.format(results);
  if (report) console.log(report);
  if (results.some(result => result.errorCount)) process.exitCode = 1;
}
