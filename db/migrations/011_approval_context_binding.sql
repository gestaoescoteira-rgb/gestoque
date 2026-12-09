BEGIN;
-- Explicit binding: historical approvals are not retroactively assigned a context.
ALTER TABLE gestoque_stock.operation_approvals
  ADD COLUMN reservation_context_instance_id uuid,
  ADD CONSTRAINT approval_context_instance_match CHECK (
    reservation_context_instance_id IS NULL OR
    reservation_context_instance_id = operation_instance_id
  ),
  ADD CONSTRAINT approval_reservation_context_fk
    FOREIGN KEY (tenant_id, operation_code, reservation_context_instance_id)
    REFERENCES gestoque_stock.reservation_authority_contexts
      (tenant_id, operation_code, operation_instance_id);
-- Prevent changes to an approved context; a new intent requires a new instance.
CREATE FUNCTION gestoque_stock.prevent_reservation_context_change()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  RAISE EXCEPTION 'Reservation authority context is immutable';
END;
$$;
CREATE TRIGGER reservation_authority_context_immutable
BEFORE UPDATE OR DELETE ON gestoque_stock.reservation_authority_contexts
FOR EACH ROW EXECUTE FUNCTION gestoque_stock.prevent_reservation_context_change();
REVOKE ALL ON FUNCTION gestoque_stock.prevent_reservation_context_change()
  FROM PUBLIC, gestoque_app, anon, authenticated;
COMMIT;
