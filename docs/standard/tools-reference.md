# Tools Reference

The standard defines twenty-four tools grouped into action and query categories. The reference MCP server currently exposes twelve of them; `get-order-items`, `get-return-items`, and the ten quote request and quote tools (see [Sourcing Workflow](#sourcing-workflow)) are defined in this spec but not yet implemented there. All tools conform to the `ToolDescription` contract defined in the server source (`server/src/tools`).

## Action Tools

### create-sales-order
Creates a new order in the downstream fulfillment system. Typical usage includes checkout completion, marketplace imports, or manual order entry.

**Input**: `CreateSalesOrderInput`

**Result**: `OrderResult` with the persisted order record.

### cancel-order
Cancels an existing order with optional reasons and customer notification flags.

**Input**: `CancelOrderInput`

**Result**: `OrderResult` reflecting the cancelled order.

### update-order
Applies partial updates to an order (addresses, metadata, line items, etc.).

**Input**: `UpdateOrderInput`

**Result**: `OrderResult` with the updated order document.

### fulfill-order
Marks an order as fulfilled and returns fulfillment details such as tracking numbers and line-item statuses.

**Input**: `FulfillOrderInput`

**Result**: `FulfillmentToolResult<{ fulfillment: Fulfillment }>`.

### create-return
Creates a new return for items from an existing order. Handles customer returns, exchanges, and RMA workflows.

**Input**: `CreateReturnInput`

**Result**: `ReturnResult` with the persisted return record.

### create-quote-request
Creates a request for quotation (RFQ) asking one or more suppliers to price and confirm availability for a set of SKUs. Equivalent to X12 EDI 840. Not yet implemented in the reference MCP server.

**Input**: `CreateQuoteRequestInput`

**Result**: `QuoteRequestResult` with the persisted quote request record.

### update-quote-request
Applies partial updates to a quote request, such as extending the response deadline, inviting more suppliers, or changing line items. Not yet implemented in the reference MCP server.

**Input**: `UpdateQuoteRequestInput`

**Result**: `QuoteRequestResult` with the updated quote request.

### cancel-quote-request
Cancels a quote request, or specific line items on it, with optional reasons and supplier notification flags. Not yet implemented in the reference MCP server.

**Input**: `CancelQuoteRequestInput`

**Result**: `QuoteRequestResult` reflecting the cancelled quote request.

### create-quote
Submits a supplier's response to a quote request, with pricing, availability, lead times, and terms for each line item. Lines can be partial, no-bid, or substitutes. Equivalent to X12 EDI 843. Not yet implemented in the reference MCP server.

**Input**: `CreateQuoteInput`

**Result**: `QuoteResult` with the persisted quote record.

### update-quote
Applies partial updates to a quote, such as revised pricing or quantities. Suppliers withdraw a quote by setting `status` to `"withdrawn"`. Not yet implemented in the reference MCP server.

**Input**: `UpdateQuoteInput`

**Result**: `QuoteResult` with the updated quote.

### award-quote
Awards some or all line items of a quote to its supplier; lines not listed are marked not awarded. To split an award across suppliers, call once per winning quote. Optionally creates a sales order from the awarded lines and links it through the quote's `orderId`. Not yet implemented in the reference MCP server.

**Input**: `AwardQuoteInput`

**Result**: `QuoteResult` reflecting the awarded quantities and, when an order was created, its `orderId`.

## Query Tools

### get-orders
Returns paginated orders with filtering by status, date range, external identifiers, and more.

**Input**: `GetOrdersInput`

**Result**: `FulfillmentToolResult<{ orders: Order[] }>`.

### get-customers
Fetches customer records matching search filters.

**Input**: `GetCustomersInput`

**Result**: `FulfillmentToolResult<{ customers: Customer[] }>`.

### get-products
Retrieves catalog products with optional filtering by SKU, tags, or updated timestamps.

**Input**: `GetProductsInput`

**Result**: `FulfillmentToolResult<{ products: Product[] }>`.

### get-product-variants
Returns variant-level product records for multi-SKU catalog structures.

**Input**: `GetProductVariantsInput`

**Result**: `FulfillmentToolResult<{ productVariants: ProductVariant[] }>`.

### get-inventory
Reports inventory balances for SKUs across locations.

**Input**: `GetInventoryInput`

**Result**: `FulfillmentToolResult<{ inventory: InventoryItem[] }>`.

### get-fulfillments
Lists fulfillment records created for orders, including shipment information.

**Input**: `GetFulfillmentsInput`

**Result**: `FulfillmentToolResult<{ fulfillments: Fulfillment[] }>`.

### get-returns
Retrieves return records with filtering by return attributes and date ranges.

**Input**: `GetReturnsInput`

**Result**: `FulfillmentToolResult<{ returns: Return[] }>`.

### get-order-items
Returns order line items directly, with filtering by parent order, SKU, and date ranges. Not yet implemented in the reference MCP server.

**Input**: `GetOrderItemsInput`

**Result**: `FulfillmentToolResult<{ orderItems: OrderItem[] }>`.

### get-return-items
Returns return line items directly, with filtering by parent return, SKU, and date ranges. Not yet implemented in the reference MCP server.

**Input**: `GetReturnItemsInput`

**Result**: `FulfillmentToolResult<{ returnItems: ReturnItem[] }>`.

### get-quote-requests
Returns paginated quote requests with filtering by status, buyer, invited supplier, response due date, and more. Not yet implemented in the reference MCP server.

**Input**: `GetQuoteRequestsInput`

**Result**: `FulfillmentToolResult<{ quoteRequests: QuoteRequest[] }>`.

### get-quote-request-items
Returns quote request line items directly, with filtering by parent quote request, SKU, and date ranges. Not yet implemented in the reference MCP server.

**Input**: `GetQuoteRequestItemsInput`

**Result**: `FulfillmentToolResult<{ quoteRequestItems: QuoteRequestItem[] }>`.

### get-quotes
Returns paginated quotes with filtering by quote request, supplier, status, and date ranges. Not yet implemented in the reference MCP server.

**Input**: `GetQuotesInput`

**Result**: `FulfillmentToolResult<{ quotes: Quote[] }>`.

### get-quote-items
Returns quote line items directly, with filtering by parent quote, SKU, status, and date ranges. Filter by `quoteRequestLineItemIds` to compare every supplier's bid for the same requested line. Not yet implemented in the reference MCP server.

**Input**: `GetQuoteItemsInput`

**Result**: `FulfillmentToolResult<{ quoteItems: QuoteItem[] }>`.

## Sourcing Workflow

The quote request and quote tools cover B2B sourcing: a buyer asks several suppliers for quotes, compares them, and awards the business.

1. The buyer calls `create-quote-request` with the SKUs, quantities, and invited `suppliers`.
2. Each supplier calls `create-quote`, linking each quoted line to the requested line through `quoteRequestLineItemId`.
3. The buyer compares bids with `get-quote-items`, filtered by `quoteRequestLineItemIds`.
4. The buyer calls `award-quote` for each winning quote. With `createOrder: true`, the awarded lines become a sales order.

| X12 EDI | onX entity | Created by |
|---|---|---|
| 840 Request for Quotation | [`QuoteRequest`](../../schemas/quote-request.json) | `create-quote-request` |
| 843 Response to Request for Quotation | [`Quote`](../../schemas/quote.json) | `create-quote` |

---

All request/response schemas are generated from the TypeScript definitions in `server/src/schemas` and validated at runtime through JSON Schema. Consult those source files for the authoritative schema definitions. JSON Schema copies of every tool input live in [`schemas/tool-inputs/`](../../schemas/tool-inputs/).
