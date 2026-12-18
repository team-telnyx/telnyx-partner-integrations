#!/usr/bin/env node
// Checks for partner entry pull requests. Node 20+, no dependencies.
//
//   node scripts/check-entry.mjs path-guard < changed-files.txt
//   node scripts/check-entry.mjs schema entries/acme.md [...]
//   node scripts/check-entry.mjs lint entries/acme.md [...]
//
// Each check prints one line per problem (as a GitHub annotation when run in
// Actions) and exits 1 if it found any.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const ENTRY_PATH = /^entries\/[a-z0-9-]+\.md$/;
export const FIELDS = ['name', 'category', 'website'];
export const LABELS = ['**Works with:**', '**How it connects:**', '**Setup guide:**', '**Support:**'];

// Words and phrases that suggest pricing or comparisons. Edit freely.
export const BANNED_WORDS = [
  'price', 'prices', 'pricing', 'cheap', 'cheaper', 'cheapest',
  'best', 'vs', 'versus', 'compared to', 'comparison',
];

// An error is { line, message }; line is 1-based, or 0 for the whole file.
const err = (line, message) => ({ line, message });

export function checkPaths(files) {
  const errors = [];
  if (files.length === 0) return [err(0, 'The pull request changes no files.')];
  for (const f of files) {
    if (f === 'entries/.gitkeep') {
      errors.push(err(0, `${f}: do not change or remove this file. Revert it.`));
    } else if (!ENTRY_PATH.test(f)) {
      errors.push(err(0, `${f}: a pull request may only change one file named entries/<slug>.md, ` +
        'where <slug> uses lowercase letters, digits and hyphens. Revert this file or rename it.'));
    }
  }
  if (files.length > 1) {
    errors.push(err(0, `The pull request changes ${files.length} files (${files.join(', ')}). ` +
      'Change exactly one file: your entries/<slug>.md. Move other changes to a separate pull request.'));
  }
  return errors;
}

// Returns { found, fields, bodyStart, errors }. bodyStart is the 0-based index of the
// first line after the closing ---.
export function parseFrontMatter(lines) {
  const errors = [];
  const fields = {};
  if (lines[0]?.trim() !== '---') {
    return { found: false, fields, bodyStart: 0, errors: [err(1, 'The file must start with a --- line, then name, category and website, then another --- line.')] };
  }
  const end = lines.findIndex((l, i) => i > 0 && l.trim() === '---');
  if (end === -1) {
    return { found: false, fields, bodyStart: lines.length, errors: [err(1, 'The header has no closing --- line. Add one after the website line.')] };
  }
  for (let i = 1; i < end; i++) {
    const line = lines[i];
    if (line.trim() === '') continue;
    const m = line.match(/^([A-Za-z_-]+):\s*(.*?)\s*$/);
    if (!m) {
      errors.push(err(i + 1, `Header line "${line}" is not in the form "field: value".`));
      continue;
    }
    const [, key, raw] = m;
    const value = raw.replace(/^(["'])(.*)\1$/, '$2');
    if (!FIELDS.includes(key)) {
      errors.push(err(i + 1, `Unknown header field "${key}". Only ${FIELDS.join(', ')} are allowed; remove it.`));
    } else if (key in fields) {
      errors.push(err(i + 1, `Header field "${key}" appears twice. Keep one.`));
    } else {
      fields[key] = { value, line: i + 1 };
    }
  }
  return { found: true, fields, bodyStart: end + 1, errors };
}

export function checkSchema(text) {
  const lines = text.split(/\r?\n/);
  const { found, fields, errors } = parseFrontMatter(lines);
  if (!found) return errors;
  for (const key of FIELDS) {
    if (!(key in fields)) errors.push(err(1, `The header is missing "${key}:". Add it between the --- lines.`));
    else if (fields[key].value === '') errors.push(err(fields[key].line, `"${key}" is empty. Give it a value.`));
  }
  const { category, website } = fields;
  if (category?.value && !/^[a-z0-9-]+$/.test(category.value)) {
    errors.push(err(category.line, `category "${category.value}" is not a valid key. Use one key from the README's Categories table, for example voice-ai.`));
  }
  if (website?.value && !/^https:\/\/\S+$/.test(website.value)) {
    errors.push(err(website.line, `website "${website.value}" must be a full https:// URL with no spaces.`));
  }
  return errors;
}

export function checkLint(text) {
  const lines = text.split(/\r?\n/);
  const errors = [];
  const { bodyStart } = parseFrontMatter(lines);
  const found = new Set();
  const banned = new RegExp(`\\b(${BANNED_WORDS.map((w) => w.replace(/\s+/g, '\\s+')).join('|')})\\b`, 'gi');
  let fence = null;
  let fenceLine = 0;

  lines.forEach((raw, i) => {
    const n = i + 1;
    const marker = raw.match(/^\s*(```|~~~)/);
    if (marker) {
      if (!fence) { fence = marker[1]; fenceLine = n; } else if (marker[1] === fence) fence = null;
      return;
    }
    if (fence) return; // code blocks are shown as-is, so anything goes

    const line = raw.replace(/`[^`]*`/g, ''); // ignore inline code
    if (i >= bodyStart) {
      for (const label of LABELS) if (line.startsWith(label)) found.add(label);
    }
    if (/^\s*(import|export)\s/.test(line)) {
      errors.push(err(n, 'Lines starting with "import" or "export" are not allowed. Remove the line or reword it.'));
    }
    if (/<[A-Z]/.test(line)) {
      errors.push(err(n, 'Components such as <Name ...> are not allowed. Use plain Markdown.'));
    } else if (/<[a-z!/?]/i.test(line)) {
      errors.push(err(n, 'Raw HTML (or a <https://...> autolink) is not allowed. Use Markdown, for example [text](https://...).'));
    }
    if (/[{}]/.test(line)) {
      errors.push(err(n, 'Curly braces { } are only allowed inside `code` or a code block. Remove them or wrap them in backticks.'));
    }
    if (/!\[/.test(line)) {
      errors.push(err(n, 'Images are not allowed. Remove the image; link to your setup guide instead.'));
    }
    const words = [...line.replace(/(https?:|mailto:)\S+/g, '').matchAll(banned)].map((m) => m[1]);
    if (words.length) {
      errors.push(err(n, `Avoid pricing and comparison wording: "${[...new Set(words)].join('", "')}". Describe what the integration does instead.`));
    }
  });

  if (fence) errors.push(err(fenceLine, `The code block opened here with ${fence} is never closed. Add a closing ${fence} line.`));
  for (const label of LABELS) {
    if (!found.has(label)) errors.push(err(0, `Missing the ${label} line. Add a line that starts with ${label} exactly as written in the README template.`));
  }
  return errors.sort((a, b) => a.line - b.line);
}

const escape = (s) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

function report(file, errors) {
  for (const { line, message } of errors) {
    if (process.env.GITHUB_ACTIONS) {
      const loc = file ? `file=${file}${line ? `,line=${line}` : ''}` : '';
      console.log(`::error ${loc}::${escape(message)}`);
    } else {
      console.log(`${file ? `${file}${line ? `:${line}` : ''}: ` : ''}${message}`);
    }
  }
}

function main([cmd, ...files]) {
  const checks = { schema: checkSchema, lint: checkLint };
  let failed = false;
  if (cmd === 'path-guard') {
    const changed = readFileSync(0, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
    const errors = checkPaths(changed);
    report('', errors);
    failed = errors.length > 0;
  } else if (checks[cmd]) {
    if (files.length === 0) console.log('No entry files to check.');
    for (const file of files) {
      const errors = checks[cmd](readFileSync(file, 'utf8'));
      report(file, errors);
      failed ||= errors.length > 0;
    }
  } else {
    console.error('Usage: check-entry.mjs path-guard|schema|lint [files...]');
    return 2;
  }
  console.log(failed ? `${cmd}: failed. Fix the problems above and push again.` : `${cmd}: passed.`);
  return failed ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
