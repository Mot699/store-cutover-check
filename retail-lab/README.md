# Can the shop open at these prices?

The approved list, web store and back office each have eight rows. Each column adds up to $63. One wrong price is too high, another too low, and the two systems agree on both. Which labels should the manager check first?

This 15-minute drill uses fictional USD shelf prices for one location at the same time, with no promotions. Keep 001 and 1 separate. All prices have two decimal places.

## Try it in SQLite

1. Unzip the folder. In a terminal here run `python3 lab.py` (on Windows use `py lab.py`). Python 3.8+ is enough. The script builds an in-memory table and prints the three totals.
2. Replace the query in practice.sql. The table `prices(src, sku, cents, line)` has one row per input record. Sources are approved, store and office. Line 1 is the header. Use integer cents and case-sensitive text keys.
3. Return exactly two columns, SKU and status, once per distinct SKU across all three files. Apply the first matching rule below. Run `python3 lab.py check` to test your query. Order is flexible.
4. Write a handoff naming the two SKUs where the systems agree on a price the manager did not approve. Explain why changing every flagged row would be risky.

| When | Status |
| --- | --- |
| A key occurs more than once in any single file | Ambiguous |
| No approved row | Outside plan |
| Store or office row absent | Missing |
| Either price differs from the approved price | Price gap |
| Otherwise | Match |

## Check without installing Python

Use our [free Price Rollcall comparison](https://proofwork-desk.pages.dev/price-rollcall/?ref=demo). Choose approved.csv, store.csv and office.csv in that order. Check the two columns per file, compare and filter to Price gap. Inspect the source record numbers. A spreadsheet also works if you import SKU columns as text and count keys before looking up prices.

The browser tool reads files locally and counts actions by traffic source. We offer optional paid help adapting recurring exports there. The offline exercise makes no network requests. Built with AI assistance. Never share shop exports publicly.

## Debrief

Run `python3 lab.py solution` or see solution.sql. Two of nine keys match. Both systems show $14 for 001 and $10 for 1. Those prices are reversed. Check 004 in the store. The two office records for 005 (4 and 6) hide the missing 006 in the totals. The store has P07 while 007 is missing. Equal prices cannot prove they are the same product. Ask the manager for the source record before making any edits.

For a second round, change just the second office 005 to 006 in a copy. The totals stay flat. The duplicate and one missing record disappear, and 005 now reveals a price gap. Rerun the check. Can your query catch it without hardcoded SKU values?
