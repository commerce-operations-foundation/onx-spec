# Changelog

All notable changes to the onX specification. Versions are release dates (`YYYY-MM-DD`); see [VERSIONING.md](VERSIONING.md).

## Unreleased

### Added

- Versioned layout: schemas now live in `schemas/draft/` and dated `schemas/<version>/` folders, and the normative docs in `docs/draft/` and `docs/<version>/`. Every schema has an `$id` naming its version.
- `locationIdentifier` on every address (e.g. a store number printed on UCC-128 labels). ([#11](https://github.com/commerce-operations-foundation/onx-spec/pull/11))
- `markforAddress` on `order`, `fulfillment`, `create-sales-order`, `update-order`, and `fulfill-order`. ([#11](https://github.com/commerce-operations-foundation/onx-spec/pull/11))
- JSON Schemas for the `create-return`, `get-returns`, and `get-product-variants` tool inputs, which were documented but had no schema. ([#19](https://github.com/commerce-operations-foundation/onx-spec/pull/19))
- `get-order-items` and `get-return-items` in the tools reference. ([#19](https://github.com/commerce-operations-foundation/onx-spec/pull/19))

### Changed

- The spec is now versioned by release date instead of semantic versioning. The version numbers in the docs (`1.0.0`) have been removed.

### Fixed

- **Breaking:** the `get-order-items` input schema was a copy of `get-orders`. It now filters by `ids`, `externalIds`, `orderIds`, `skus`, and created/updated date ranges; `statuses`, `names`, and `includeLineItems` were removed. ([#19](https://github.com/commerce-operations-foundation/onx-spec/pull/19))

## 2026-08-06

Initial release.

### Added

- Entity schemas: `order`, `order-item`, `customer`, `product`, `product-variant`, `inventory`, `fulfillment`, `return`, `return-item`.
- Tool input schemas: `create-sales-order`, `update-order`, `cancel-order`, `fulfill-order`, `get-orders`, `get-order-items`, `get-customers`, `get-products`, `get-inventory`, `get-fulfillments`, `get-return-items`.
- `sort` input on `get-orders`, `get-customers`, `get-products`, `get-inventory`, and `get-fulfillments`. ([#4](https://github.com/commerce-operations-foundation/onx-spec/pull/4))
- `externalIds` input on `get-customers`, `get-products`, `get-inventory`, and `get-fulfillments`. ([#6](https://github.com/commerce-operations-foundation/onx-spec/pull/6))
- `order-item` resource. ([#9](https://github.com/commerce-operations-foundation/onx-spec/pull/9))
- `return-item` resource. ([#10](https://github.com/commerce-operations-foundation/onx-spec/pull/10))
