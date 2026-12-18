# Telnyx partner integrations

Partner-submitted integration guides for the Telnyx developer docs. Open a pull request to add or update yours; Telnyx reviews every entry.

## What this repository is for

The Telnyx developer docs list third-party tools that work with Telnyx products, on a partner integrations page for each product area. A listing tells developers everywhere that your integration exists and how to set it up. Each listing is written and maintained by the partner who built the integration.

This repository is where partners submit those listings. You add one Markdown file describing your integration and open a pull request. After Telnyx approves it, your entry is published on the matching partner integrations page of the Telnyx developer docs.

You don't need any access to this repository: fork it, make your change in your fork, and open a pull request.

## Who can be listed

An integration is listed when:

- It works with a Telnyx product today, for example Voice API (Call Control), AI Assistants, TeXML, Telnyx STT and TTS, or Messaging.
- It has a public setup guide that you maintain, with exact steps and an example a reader can run.
- You have tested it end to end against Telnyx within the last 30 days.
- It names a support contact.

Each entry stays factual: what it does, what it works with, and how it connects. Leave out pricing, comparisons with other products, and claims Telnyx can't check.

## How it works

1. You fork this repository and add your entry as `entries/<your-integration>.md`.
2. You open a pull request. Automated checks validate your entry, and reviewers for your category are assigned.
3. A Telnyx reviewer approves the entry, or asks for changes.
4. Telnyx merges the pull request.
5. Your entry is added to the Telnyx developer docs with the next docs release.

Updates and removals follow the same steps.

## Categories

Set `category` in your entry's header to one of these:

| Category | Key |
| --- | --- |
| Agent Cloud | `agent-cloud` |
| AI | `ai` |
| Messaging | `messaging` |
| Numbers | `numbers` |
| Programmable Voice | `programmable-voice` |
| SIP Trunking | `sip-trunking` |
| Virtual Private Cloud | `virtual-private-cloud` |
| Voice | `voice` |
| Voice AI | `voice-ai` |
| WebRTC | `webrtc` |
| Wireless | `wireless` |

Need a category that isn't listed? Open an issue with the **Request a category** template and describe your integration. Don't add a new category in your pull request.

## Add your integration

### 1. Fork the repository

Click **Fork** at the top of this page. Work in a branch in your fork.

### 2. Create your entry

Create one file: `entries/<your-integration>.md`. Use lowercase letters, digits and hyphens in the file name, for example `entries/acme-voice.md`.

Copy this template into it:

````markdown
---
name: <Integration name>
category: <category key, for example voice-ai>
website: <https://your-site.com>
---

[<Integration name>](<https://your-site.com>) <one or two sentences on what it does for Telnyx users>.

**Works with:** <Telnyx products, for example Voice API (Call Control), AI Assistants>.

**How it connects:** <webhook, WebSocket, SDK, or API, and which Telnyx events or settings it uses>.

```text
<the endpoint or the one configuration value a reader sets, if any>
```

**Setup guide:** [<your-docs-domain/telnyx>](<https://your-docs/telnyx>)

**Support:** [<support email or channel>](<mailto:support@your-site.com>)
````

The header at the top (between the `---` lines) has three fields:

| Field | What it is |
| --- | --- |
| `name` | Your integration's name, used as the heading and in the table on the docs page |
| `category` | One key from [Categories](#categories) |
| `website` | Your product's website, linked from the name |

Keep the labels in the body (**Works with:**, **How it connects:**, **Setup guide:**, **Support:**) exactly as written. The docs page is built from them.

### 3. Open a pull request

Open a pull request from your fork to `main` of this repository. Fill in the pull request template, including the confirmation that you tested the integration end to end within the last 30 days.

A pull request may change only your own entry file. Changes to any other file are rejected.

### 4. Pass the checks

On your first pull request, a Telnyx maintainer must approve the checks before they run. After that they run on every push.

| Check | What it verifies |
| --- | --- |
| `path-guard` | The pull request changes exactly one file under `entries/` and nothing else |
| `schema` | The header has `name`, `category` and `website`, and the category is valid |
| `lint` | Plain Markdown only (no MDX, HTML, scripts or images), the required labels are present, and no pricing or comparison claims |
| `links` | Your website, setup guide and support links work, over HTTPS |
| `assign-reviewers` | Reviewers for your category are assigned |

If a check fails, its details say what to fix. Push the fix to the same branch.

### 5. Review

A Telnyx reviewer for your category checks that the entry is accurate and that the setup guide works. They may ask for changes in the pull request. Every new push needs a fresh approval.

After approval, Telnyx merges the pull request. You don't need to do anything else.

## Update or remove your entry

- **Update:** edit your entry file and open a new pull request. It goes through the same checks and review.
- **Remove:** open a pull request that deletes your entry file.

Telnyx checks listed entries regularly. If your links stop working or your entry hasn't been tested in 90 days, Telnyx opens an issue in this repository. Entries that aren't fixed within 30 days are hidden from the docs until they are.

## Writing guidelines

- Write for developers anywhere who build with Telnyx and may not know your tool yet: show that the integration exists, what it does with Telnyx, and how to set it up.
- Keep it short: one or two sentences of description, then the connection details.
- Use the exact Telnyx product names: Voice API (Call Control), AI Assistants, TeXML, Telnyx STT, Telnyx TTS.
- Link to your setup guide for the full steps rather than copying them here.
- No pricing, rankings, comparisons with other products, or marketing claims.

## Get help

- **Questions about your entry or a review:** comment on your pull request.
- **A new category or a problem with this repository:** open an issue.
- **Problems with the integration itself:** contact the partner through the support link in their entry. Telnyx doesn't support third-party integrations.

## License and terms

By opening a pull request, you confirm that you may publish the content you submit and that Telnyx may publish it in its developer docs.
