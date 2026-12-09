BEGIN;
DO $$
BEGIN
  IF has_table_privilege('gestoque_app','gestoque_stock.authority_evidence_definitions','INSERT')
    OR has_table_privilege('gestoque_app','gestoque_stock.reservation_authority_attestations','INSERT')
    OR has_table_privilege('gestoque_app','gestoque_stock.reservation_authority_attestations','SELECT')
    OR has_table_privilege('authenticated','gestoque_stock.reservation_authority_attestations','UPDATE')
  THEN RAISE EXCEPTION 'Untrusted access to authority evidence'; END IF;
END $$;
ROLLBACK;
