WITH decisions AS (
  SELECT workspace_id, entered_at, entered_at + 7 * 86400 AS cutoff
  FROM first_eligible_workspace
  WHERE entered_at >= :start_at AND entered_at < :end_at
    AND entered_at + 14 * 86400 <= :complete_until
), states AS (
  SELECT d.workspace_id, d.cutoff,
    CASE
      WHEN COUNT(r.sent_at) = 0 THEN 'none_sent'
      WHEN COUNT(*) FILTER (
        WHERE r.signed_at < d.cutoff
          AND (r.voided_at IS NULL OR r.voided_at >= d.cutoff)
      ) > 0 THEN 'signed'
      WHEN COUNT(*) FILTER (
        WHERE r.voided_at IS NULL OR r.voided_at >= d.cutoff
      ) > 0 THEN 'pending'
      ELSE 'voided_only'
    END AS state
  FROM decisions d
  LEFT JOIN signature_requests r
    ON r.workspace_id = d.workspace_id
   AND r.sent_at >= d.entered_at AND r.sent_at < d.cutoff
  GROUP BY d.workspace_id, d.cutoff
)
SELECT state, COUNT(*) AS workspaces,
  COUNT(*) FILTER (WHERE EXISTS (
    SELECT 1 FROM workspace_visits v
    WHERE v.workspace_id = s.workspace_id
      AND v.visited_at >= s.cutoff AND v.visited_at < s.cutoff + 7 * 86400
  )) AS returned
FROM states s
GROUP BY state
ORDER BY state;
