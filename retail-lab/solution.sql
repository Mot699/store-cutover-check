-- Count before comparing. A repeated price is still a repeated record.
WITH by_key AS (
  SELECT sku,
    COUNT(CASE WHEN src='approved' THEN 1 END) AS na,
    COUNT(CASE WHEN src='store' THEN 1 END) AS ns,
    COUNT(CASE WHEN src='office' THEN 1 END) AS noff,
    MAX(CASE WHEN src='approved' THEN cents END) AS a,
    MAX(CASE WHEN src='store' THEN cents END) AS s,
    MAX(CASE WHEN src='office' THEN cents END) AS o
  FROM prices
  GROUP BY sku
)
SELECT sku, CASE
  WHEN na>1 OR ns>1 OR noff>1 THEN 'Ambiguous'
  WHEN na=0 THEN 'Outside plan'
  WHEN ns=0 OR noff=0 THEN 'Missing'
  WHEN a<>s OR a<>o THEN 'Price gap'
  ELSE 'Match'
END AS status
FROM by_key
ORDER BY sku;
