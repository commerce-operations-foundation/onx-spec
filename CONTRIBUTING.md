# Contributing

Welcome! Thank you for your interest in contributing to the Commerce Operations Foundation onX Specification.

This project is open-source because we believe collaboration drives better software. We welcome contributions of all types — code, documentation, testing, and feedback.

## Code of Conduct

Please review our [Code of Conduct](CODE_OF_CONDUCT.md) before contributing. We're committed to a respectful, inclusive community.

## Getting Started

### 1. Fork and Clone

First, fork the repository on GitHub by clicking the "Fork" button at the top of the [repository page](https://github.com/commerce-operations-foundation/onx-spec).

Then clone your fork:

```bash
# Clone your fork (replace YOUR-USERNAME with your GitHub username)
git clone https://github.com/YOUR-USERNAME/onx-spec.git
cd onx-spec

# Add the upstream remote to sync with the main repository
git remote add upstream https://github.com/commerce-operations-foundation/onx-spec.git
```

### 2. Pick an Issue

Check [open issues](https://github.com/commerce-operations-foundation/onx-spec/issues) and look for labels like:
- `good first issue`
- `help wanted`

Or open a new issue if you've found a bug or have a feature idea.

## Contributing Code

### 1. Create a Branch

```bash
git checkout -b feat/short-description
```

Use branch prefixes:
- `feat/` for new features
- `fix/` for bug fixes
- `docs/` for documentation
- `refactor/` for code improvements


### 2. Make Your Change

- Edit the spec only in the `draft` folders: `schemas/draft/` and `docs/draft/`. Dated folders such as `schemas/2026-08-06/` are released versions and are never changed; CI rejects pull requests that modify them. See [VERSIONING.md](VERSIONING.md).
- Every schema's `$id` must match its path, e.g. `https://ordernetworkexchange.io/schemas/draft/tool-inputs/get-orders.json`.
- Relative links in Markdown files must point at files that exist; link to other repositories with full GitHub URLs.
- If you add or remove a tool, update `docs/draft/standard/tools-reference.md` to match `schemas/draft/tool-inputs/`.
- Add a line under `## Unreleased` in [CHANGELOG.md](CHANGELOG.md). Prefix breaking changes with **Breaking:** (see [VERSIONING.md](VERSIONING.md#breaking-changes) for what counts).
- Run the checks locally:
  ```bash
  npm ci
  npm run validate
  ```

### 3. Submit a Pull Request

- Push your branch to your fork:
  ```bash
  git push origin feat/short-description
  ```
- Open a PR from your fork against the `main` branch of the main repository
- Link related issues in the PR description (Fixes #123)
- Include a brief summary of what, why, and how you changed it
- Keep PRs focused and small where possible

## Code Review Process

- All PRs require at least one reviewer approval
- Be responsive to feedback — it's a collaboration, not a gatekeeping step

## Releases

Releases are cut from `draft` by the release managers and need two approvals from them. The process is described in [VERSIONING.md](VERSIONING.md#making-a-release).

## Documentation

- Update relevant markdown files or API references
- If you add a major feature, include an example or tutorial section
- Documentation lives in the `/docs` directory; the normative spec documents are in `docs/draft/`

## Project Structure

```
/docs/draft        # Spec documents for the next release (edit these)
/docs/YYYY-MM-DD   # Released spec documents (frozen)
/docs/introduction # Background material (not versioned)
/docs/resources    # FAQ (not versioned)
/schemas/draft     # JSON Schemas for the next release (edit these)
/schemas/YYYY-MM-DD # Released JSON Schemas (frozen)
/scripts           # Validation and release tooling
```

## Commit Messages

Follow conventional commits:
- `feat:` for new features
- `fix:` for bug fixes
- `docs:` for documentation
- `refactor:` for code improvements
- `test:` for test changes
- `chore:` for maintenance tasks

## Communication

- For bug reports and feature requests, use [GitHub Issues](https://github.com/commerce-operations-foundation/onx-spec/issues)
- For design proposals and discussions, use [GitHub Discussions](https://github.com/commerce-operations-foundation/onx-spec/discussions)

## Licensing

By contributing, you agree that your contributions will be licensed under the MIT License.

## Acknowledgments

Thanks to all contributors — your work makes this project better for everyone.

