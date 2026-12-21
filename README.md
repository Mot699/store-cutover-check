# Store cutover check

One SKU, eleven units in both systems, and five units too many on the Canadian storefront. The same product is also missing its Canadian destination page in the new catalogue.

This offline exercise links two migration checks by market and SKU. It produces a URL review sheet, a stock reconciliation and a short list of product keys with problems in both. No dependencies or network calls. Use Node.js 20 or newer.

For a separate price review, try the [three-file retail SQL exercise](retail-lab/README.md). All three lists add up to $63. Can you find the two swapped prices?

## Run the drill

From the extracted folder, run these commands. Use a fresh output directory each time.

    node test.mjs
    node check.mjs example review-01

The example intentionally returns exit code 2. Look for five route rows to review, two inventory discrepancies and one overlapping key in both.jsonl. Exit code 1 means an input or processing error. Code 0 means no flagged exceptions under these rules. Always inspect the candidate routes and newly added pages separately.

1. Open review-01/inventory.csv. SKU 007 has seven units in CA in the store and two at the warehouse. GB has four versus nine. The opposite errors cancel out in a global total.
2. In routes.csv, look at the old CA product 007. The GB page has the right ID and the wrong market. The report leaves the destination blank. The GB category also numbered 007 is a separate entity.
3. Copy the example directory. In that copy, append the line below to new.csv and rerun with a different output folder. The overlap disappears. Both stock gaps still need a decision.

       CA,product,007,https://ca.example.org/products/wool

## Use your own exports

Keep input and generated reports private. Use UTF-8, a header and one record per line. Import IDs as text. Codes are case-sensitive.

- old.csv and new.csv use `market,type,id,url`. Allow up to 50,000 rows and 12 MiB each. Use a stable page ID, the exact type `product` for SKUs and a full HTTP(S) URL. Avoid fragments and credentials. Surrounding spaces are trimmed. Duplicate keys generate separate rows. The review CSV prefixes formula-like cells with an apostrophe.
- store.csv and warehouse.csv use `sku,location,quantity` with at most 1,000 rows per file. Use simple alphanumeric codes, the same snapshot time, unit and definition of available stock. Quantity is a whole number. Missing and zero are different.
- The overlap only works when each location code matches one market and product IDs are SKUs. If you have multiple warehouses per market, use a separate agreed mapping before joining. An empty overlap cannot establish complete coverage. These checks never probe a site, deploy redirects or adjust stock.

## Try either check in a browser

For the [stock comparison](https://proofwork-desk.pages.dev/inventory/?ref=author), choose store.csv on the left and warehouse.csv on the right, then run the check. The 007 row for CA should show a delta of 5. Download the report to see both input line numbers. Use the files in this repository for these figures.

For the [URL comparison](https://proofwork-desk.pages.dev/route-ledger/?ref=demo), select old.csv and new.csv. Filter to Review. Both tools process catalogue data in your browser and count actions by source.

We maintain both free tools. Optional help with reconciliation and custom CSV conversion is available on the respective pages. Built with AI assistance. All example data is fictional. Please keep customer data out of issues.
