# Versioning

The onX specification is versioned by **release date**. This page covers how versions are named, what a release contains, what counts as a breaking change, and how releases are made.

## Version identifiers

- A release is identified by the date it was cut, in UTC, formatted `YYYY-MM-DD` (for example, `2026-08-06`).
- There is at most one release per day. Releases happen when there is something worth releasing, not on a fixed schedule.
- `draft` is the next, unreleased version. It changes whenever a pull request is merged.

The spec version is separate from any implementation's own version. A server may use semantic versioning for its software. That number says nothing about which onX release it implements.

## What a release contains

Each release is a frozen snapshot of the normative parts of this repository:

| Path | Contents |
|------|----------|
| `schemas/<version>/` | JSON Schemas for entities (`*.json`) and tool inputs (`tool-inputs/*.json`) |
| `docs/<version>/standard/` | Architecture overview, tools reference, error model |
| `docs/<version>/specification/` | MCP server specification |

Background material in `docs/introduction/` and `docs/resources/` is not versioned.

Each release also has a git tag and a GitHub Release with the same name (`2026-08-06`). Its notes come from [CHANGELOG.md](CHANGELOG.md).

Every schema has an `$id` naming its version and path:

```
https://ordernetworkexchange.io/schemas/<version>/<path>.json
```

Serving these URLs from ordernetworkexchange.io is still being set up. Until then, use the files in this repository at the release tag.

## Choosing a version

- **Production implementations** should pin a dated release.
- **Early adopters** can track `draft` to pick up changes as they merge. `draft` can change, including in breaking ways, at any time.

## Released versions are frozen

Once a release is published, its folders are never changed. CI rejects pull requests that modify a released folder. Fixes go into `draft` and ship in the next release. Since a release can be cut on any day, a fix is never more than a day away.

> **Note on `2026-08-06`:** this first release was published before the versioned layout existed. Its folders were backfilled from the `2026-08-06` tag, then `$id`s were added and broken links fixed (including links to files that live in the reference server repository). They are otherwise identical to the tag. Its documents still describe the semantic versioning scheme that was used before this policy.

## Compatibility

### Breaking changes

A change is breaking if a client or server that worked with the previous release could fail with the new one. This includes:

- Removing or renaming a tool, schema, or property
- Adding a required property or tool input
- Changing a property's type
- Narrowing what is allowed: removing enum values, tightening a `pattern`, `format`, length, or numeric limit, or disallowing additional properties
- Changing the meaning of an existing property or tool

Adding a new enum value to an *entity* (something servers return) is not breaking for the schema. It can still surprise clients that handle every value, so call it out in the changelog.

### Non-breaking changes

- Adding a tool or schema
- Adding an optional property or tool input
- Loosening a constraint on a tool input
- Clarifying descriptions and documentation without changing meaning

### Deprecation

Breaking changes should be preceded by a deprecation:

1. In one release, mark the item as deprecated. Start its `description` with `Deprecated:`, say what replaces it, and add a **Deprecated** entry to the changelog.
2. Remove it no earlier than a later release, with a **Breaking** entry in the changelog.

Exception: when a schema is plainly wrong (for example, a tool input copied from another tool by mistake), the fix may ship without a deprecation period. It must still be marked **Breaking** in the changelog.

## Changelog

Every pull request that changes `draft` adds a line under `## Unreleased` in [CHANGELOG.md](CHANGELOG.md). Prefix breaking changes with **Breaking:**. When a release is cut, the `Unreleased` entries move under the release's date.

## Making a release

Releases are made by the release managers:

- Mark Dickson (@ideaoforder)
- Ben Marks (@benmarks)
- Josh Fischer (@joshfischer)
- Ajith (@AJITHMELVIN)

A release pull request needs **two approvals** from this group.

1. From an up-to-date `main`, create a branch named `release/YYYY-MM-DD` and run:

   ```bash
   npm ci
   npm run cut-release          # defaults to today's date (UTC)
   npm run validate
   ```

   `cut-release` copies `draft` into dated folders, rewrites `$id`s and links, and moves the `Unreleased` changelog entries under the new date.
2. Review the `CHANGELOG.md` section. It becomes the release notes.
3. Open a pull request titled `Release YYYY-MM-DD` and get two approvals from release managers.
4. After merging, tag the merge commit and publish a GitHub Release:

   ```bash
   git tag YYYY-MM-DD <merge-commit-sha>
   git push origin YYYY-MM-DD
   ```

   Use the release's `CHANGELOG.md` section as the release notes.

If a release pull request isn't merged on the day it was cut, the version keeps its original date. A later release cannot use an earlier date than an existing release.
