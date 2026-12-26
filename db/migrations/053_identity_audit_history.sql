BEGIN;
SET LOCAL search_path=pg_catalog,gestoque_stock,pg_temp;

-- Correlate only the admission made in this exact transaction. Existing
-- history stays untouched. Never guess a match by actor or wall-clock time.
CREATE FUNCTION gestoque_stock.attach_identity_admission() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
BEGIN
 NEW.admission_id := (SELECT id FROM identity_attempts
  WHERE tx=pg_current_xact_id() AND result='admitted');
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION gestoque_stock.attach_identity_admission() FROM PUBLIC;
DO $$
DECLARE src text;
BEGIN
 FOREACH src IN ARRAY ARRAY['institutional_identity_events','institutional_invitation_events',
  'invited_membership_events','invited_activation_events','identity_lifecycle_events'] LOOP
  EXECUTE format('ALTER TABLE gestoque_stock.%I ADD COLUMN admission_id uuid REFERENCES gestoque_stock.identity_attempts(id)',src);
  EXECUTE format('CREATE TRIGGER attach_admission BEFORE INSERT ON gestoque_stock.%I FOR EACH ROW EXECUTE FUNCTION gestoque_stock.attach_identity_admission()',src);
 END LOOP;
END $$;

-- Do not persist arbitrary text as an action, even from a direct backend call.
ALTER TABLE gestoque_stock.access_history ADD CONSTRAINT known_access_action
 CHECK(action IN ('revoke','M1-012','M1-013','M1-014','M1-015','M1-016','M1-017','M1-018','M1-019')) NOT VALID;

-- Read-only extension of audit_events. (source,event_id) identifies the
-- original fact. No duplicate storage, privileged reader or raw payload.
CREATE VIEW gestoque_stock.audit_history WITH (security_invoker=true,security_barrier=true) AS
WITH domain_events(source,event_id,occurred_at,actor_identity_id,tenant_id,entity_type,entity_id,action,result,admission_id) AS (
 SELECT 'institutional_identity_events',id,occurred_at,actor_identity_id,tenant_id,
  'identity',target_identity_id,operation,result,admission_id FROM institutional_identity_events
 UNION ALL
 SELECT 'institutional_invitation_events',id,occurred_at,actor_id,tenant_id,
  'invitation',invitation_id,operation,result,admission_id FROM institutional_invitation_events
 UNION ALL
 SELECT 'invited_membership_events',id,occurred_at,actor_id,tenant_id,
  'tenant_membership',membership_id,operation,result,admission_id FROM invited_membership_events
 UNION ALL
 SELECT 'invited_activation_events',id,occurred_at,actor_id,tenant_id,
  'identity',subject_id,operation,result,admission_id FROM invited_activation_events
 UNION ALL
 SELECT 'identity_lifecycle_events',id,occurred_at,actor_id,tenant_id,
  'identity',subject_id,action,result,admission_id FROM identity_lifecycle_events
)
SELECT 'audit_events'::text AS source,id AS event_id,occurred_at,actor_identity_id,tenant_id,
 entity_type,entity_id,action,result,NULL::uuid AS reference_id FROM audit_events
UNION ALL
SELECT e.source,e.event_id,e.occurred_at,e.actor_identity_id,e.tenant_id,e.entity_type,e.entity_id,
 e.action,e.result,h.reference_id
 FROM domain_events e LEFT JOIN identity_attempts h ON h.id=e.admission_id
UNION ALL
-- A refusal before domain processing has no domain event. Delivery is a
-- separate external outcome. Admission and completion are not extra actions.
SELECT 'identity_attempts',h.id,h.occurred_at,h.actor_id,a.tenant_id,
 CASE WHEN h.result='denied' THEN 'identity_decision' ELSE 'invitation_delivery' END,
 a.id,coalesce(a.action,'identity_request'),h.result,h.reference_id
 FROM identity_attempts h
 LEFT JOIN identity_acts a ON a.id=h.reference_id AND a.actor_id=h.actor_id
 WHERE h.result IN ('delivery_confirmed','delivery_unconfirmed')
 OR (h.result='denied' AND NOT EXISTS(
   SELECT FROM identity_attempts admission JOIN domain_events e ON e.admission_id=admission.id
    WHERE admission.tx=h.tx AND admission.result='admitted' AND admission.act_id=h.act_id))
UNION ALL
SELECT 'link_events',e.id,e.occurred_at,e.actor_id,d.tenant_id,'tenant_membership',e.membership_id,
 'M1-009',e.result,e.reference_id FROM link_events e
 LEFT JOIN link_decisions d ON d.id=e.reference_id AND d.actor_id=e.actor_id
UNION ALL
-- A recovery request or failed authentication identifies at most an account,
-- never its owner as the caller. These flows have no authenticated Tenant.
SELECT 'credential_events',id,occurred_at,
 CASE WHEN operation<>'M1-026' AND outcome<>'denied' THEN identity_id END,
 NULL,'credential',identity_id,operation,outcome,parent_id FROM credential_events
UNION ALL
SELECT 'session_login_events',id,occurred_at,actor_id,NULL,'session',actor_id,operation,result,parent_id
 FROM session_login_events
UNION ALL
-- Published evidence records the institutional issuer. Execution retains
-- the actual authenticated actor, not the issuer or the recipient.
SELECT 'identity_publications',p.evidence_id,p.published_at,i.issuer_id,i.tenant_id,
 i.kind,p.evidence_id,'publish','recorded',p.basis
 FROM identity_publications p JOIN identity_publishers i ON i.basis=p.publisher_basis
 WHERE NOT EXISTS(SELECT FROM access_history h WHERE h.reference_id=p.evidence_id AND h.action='revoke' AND h.success)
UNION ALL
SELECT 'access_history',h.id,h.occurred_at,h.actor_id,d.tenant_id,
 CASE WHEN h.action='revoke' THEN d.kind WHEN h.action IN ('M1-012','M1-013','M1-014','M1-015')
 THEN 'membership_profile' ELSE 'operation_scope' END,
 CASE WHEN h.action='revoke' THEN d.id ELSE coalesce(h.grant_id,h.profile_id,d.grant_id,d.target_profile,d.target) END,
 h.action,CASE WHEN h.success THEN 'success' ELSE 'denied' END,h.reference_id
 FROM access_history h LEFT JOIN access_instruments d ON
 (CASE WHEN h.action='revoke' AND h.success THEN h.proofs[1] ELSE h.reference_id END)=d.id
 AND ((h.action='revoke' AND h.success) OR (d.kind='management' AND d.actor_id=h.actor_id))
 WHERE h.action IN ('revoke','M1-012','M1-013','M1-014','M1-015','M1-016','M1-017','M1-018','M1-019');
REVOKE ALL ON gestoque_stock.audit_history FROM PUBLIC,anon,authenticated,gestoque_app,
 gestoque_audit_writer,gestoque_identity_backend,gestoque_identity_publisher,gestoque_credentials;
COMMIT;
