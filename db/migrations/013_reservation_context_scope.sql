BEGIN;
-- Existing contexts lack verified scopes and must not qualify as evidence.
ALTER TABLE gestoque_stock.reservation_authority_contexts
  ADD COLUMN organizational_scope text CHECK (organizational_scope IN ('E0','E1','E2','E3','E4')),
  ADD COLUMN data_scope text CHECK (data_scope IN ('S0','S1','S2','S3','S4')),
  ADD CONSTRAINT reservation_context_scope_pair CHECK (
    (organizational_scope IS NULL) = (data_scope IS NULL)
  );
COMMIT;
