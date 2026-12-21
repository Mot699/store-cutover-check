-- Replace this one query with your review. The table is prices(src, sku, cents, line).
-- Return two columns, sku and status. Keep the SKU as text.
SELECT src, COUNT(*) AS rows, SUM(cents) AS cents
FROM prices
GROUP BY src;
