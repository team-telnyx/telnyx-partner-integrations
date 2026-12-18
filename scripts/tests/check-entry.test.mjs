import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkPaths, checkSchema, checkLint } from '../check-entry.mjs';

const valid = readFileSync(new URL('./fixtures/valid-entry.md', import.meta.url), 'utf8');
const messages = (errors) => errors.map((e) => e.message).join('\n');
const header = (lines) => `---\n${lines.join('\n')}\n---\n`;
const withBody = (body) => valid.replace(/---\n\n[\s\S]*$/, `---\n\n${body}\n`);

test('path-guard: one entry file passes', () => {
  assert.deepEqual(checkPaths(['entries/acme-voice.md']), []);
});

test('path-guard: rejects other files, .gitkeep, bad names and multiple files', () => {
  assert.match(messages(checkPaths(['README.md'])), /README\.md: a pull request may only change/);
  assert.match(messages(checkPaths(['entries/.gitkeep'])), /do not change or remove/);
  assert.match(messages(checkPaths(['entries/Acme_Voice.md'])), /lowercase/);
  assert.match(messages(checkPaths(['entries/sub/acme.md'])), /may only change/);
  assert.match(messages(checkPaths(['entries/a.md', 'entries/b.md'])), /changes 2 files/);
  assert.match(messages(checkPaths([])), /no files/);
});

test('schema: fixture passes', () => {
  assert.deepEqual(checkSchema(valid), []);
});

test('schema: missing, extra, duplicate and empty fields', () => {
  const out = messages(checkSchema(header(['name: A', 'category: ai', 'logo: x.png', 'name: B', 'website:'])));
  assert.match(out, /Unknown header field "logo"/);
  assert.match(out, /"name" appears twice/);
  assert.match(out, /"website" is empty/);
  assert.match(messages(checkSchema(header(['name: A', 'website: https://a.io']))), /missing "category:"/);
});

test('schema: bad category and website report the line', () => {
  const errors = checkSchema(header(['name: A', 'category: Voice AI', 'website: http://a.io']));
  assert.deepEqual(errors.map((e) => e.line), [3, 4]);
  assert.match(messages(errors), /not a valid key/);
  assert.match(messages(errors), /https:\/\//);
});

test('schema: quoted values are accepted', () => {
  assert.deepEqual(checkSchema(header(['name: "A: B"', "category: 'ai'", 'website: https://a.io'])), []);
});

test('schema: missing or unclosed header', () => {
  assert.match(messages(checkSchema('# Hello\n')), /must start with a ---/);
  assert.match(messages(checkSchema('---\nname: A\n')), /no closing ---/);
});

test('lint: fixture passes (braces inside code blocks and inline code are fine)', () => {
  assert.deepEqual(checkLint(valid), []);
});

test('lint: rejects HTML, autolinks, components, MDX lines, expressions and images', () => {
  const cases = [
    ['Hello <b>there</b>', /Raw HTML/],
    ['<!-- note -->', /Raw HTML/],
    ['See <https://a.io>', /autolink/],
    ['<Callout type="x">Hi</Callout>', /Components/],
    ['import X from "./x"', /import/],
    ['export const a = 1', /export/],
    ['Hello {name}', /Curly braces/],
    ['![logo](https://a.io/logo.png)', /Images/],
  ];
  for (const [line, pattern] of cases) {
    const errors = checkLint(withBody(`${line}\n\n${valid.split('---\n\n')[1]}`));
    assert.match(messages(errors), pattern, line);
    assert.equal(errors[0].line, 7, line);
  }
});

test('lint: flags pricing and comparison words with line numbers, but not inside URLs', () => {
  const body = valid.split('---\n\n')[1];
  const errors = checkLint(withBody(`The best and cheapest option, compared to others.\n\n${body}`));
  assert.equal(errors.length, 1);
  assert.equal(errors[0].line, 7);
  assert.match(errors[0].message, /"best", "cheapest", "compared to"/);
  assert.deepEqual(checkLint(withBody(`See [docs](https://best.example.com/vs/pricing).\n\n${body}`)), []);
});

test('lint: requires the four labels', () => {
  const out = messages(checkLint(withBody('Just a description.')));
  for (const label of ['Works with:', 'How it connects:', 'Setup guide:', 'Support:']) {
    assert.match(out, new RegExp(`Missing the \\*\\*${label}\\*\\*`));
  }
});

test('lint: unclosed code block', () => {
  assert.match(messages(checkLint(withBody('```text\nabc'))), /never closed/);
});
