BEGIN;
SET LOCAL search_path=pg_catalog,gestoque_stock,pg_temp;
-- A separate institutional publisher, never the Worker. No assignment is seeded.
DO $$ BEGIN
 IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname='gestoque_identity_publisher') THEN
  CREATE ROLE gestoque_identity_publisher NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
 END IF;
END $$;
CREATE TABLE gestoque_stock.identity_publishers (
 principal name NOT NULL, tenant_id text NOT NULL, issuer_id uuid NOT NULL,
 kind text NOT NULL CHECK(kind IN ('act','manifest','attestation','link')),
 basis uuid NOT NULL UNIQUE, valid_from timestamptz NOT NULL DEFAULT clock_timestamp(),
 valid_until timestamptz NOT NULL CHECK(valid_until>valid_from), revoked_at timestamptz,
 PRIMARY KEY(principal,tenant_id,kind,basis)
);
CREATE UNIQUE INDEX one_current_publisher ON identity_publishers(principal,tenant_id,kind) WHERE revoked_at IS NULL;
CREATE TRIGGER immutable_publisher BEFORE UPDATE ON identity_publishers FOR EACH ROW EXECUTE FUNCTION only_identity_revocation();
CREATE TABLE gestoque_stock.identity_publications (
 evidence_id uuid PRIMARY KEY, basis uuid NOT NULL UNIQUE, publisher_basis uuid NOT NULL REFERENCES identity_publishers(basis),
 published_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TRIGGER immutable_publications BEFORE UPDATE OR DELETE OR TRUNCATE ON identity_publications
 FOR EACH STATEMENT EXECUTE FUNCTION prevent_institutional_identity_change();
ALTER TABLE identity_publishers ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity_publications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON identity_publishers,identity_publications FROM PUBLIC,anon,authenticated,gestoque_app,gestoque_identity_backend,gestoque_identity_publisher;

-- The controlled login attests an already verified instrument. It cannot
-- choose another issuer, write a result, or make a change to access itself.
CREATE FUNCTION gestoque_stock.publish_identity_evidence(category text,document jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE pub identity_publishers; ref uuid:=gen_random_uuid(); moment timestamptz;
 tenant text:=document->>'tenant_id'; source_id uuid:=(document->>'basis')::uuid;
 expiry timestamptz:=(document->>'valid_until')::timestamptz;
BEGIN
 SELECT * INTO STRICT pub FROM identity_publishers
 WHERE principal=session_user AND tenant_id=tenant AND kind=category AND revoked_at IS NULL FOR SHARE;
 moment:=clock_timestamp();
 IF moment<pub.valid_from OR moment>=pub.valid_until OR source_id IS NULL OR
    document ?| ARRAY['issuer_id','id','revoked_at','valid_from','result','access_granted'] OR
    (category<>'manifest' AND (expiry IS NULL OR NOT isfinite(expiry) OR expiry<=moment))
 THEN RAISE EXCEPTION 'Invalid publication' USING ERRCODE='42501'; END IF;
 CASE category
 WHEN 'manifest' THEN
  INSERT INTO onboarding_manifests(tenant_id,revision,basis,required_items)
   SELECT tenant,d.revision,source_id,d.required_items FROM jsonb_populate_record(NULL::onboarding_manifests,document) d;
 WHEN 'attestation' THEN
  INSERT INTO onboarding_attestations(id,issuer_id,tenant_id,subject_id,invitation_id,intent_id,basis,revision,confirmed_items,valid_until)
   SELECT ref,pub.issuer_id,tenant,d.subject_id,d.invitation_id,d.intent_id,source_id,d.revision,d.confirmed_items,expiry
   FROM jsonb_populate_record(NULL::onboarding_attestations,document) d;
 WHEN 'act' THEN
  INSERT INTO identity_acts(id,issuer_id,basis,tenant_id,actor_id,subject_id,action,reason,target_kind,profile_id,grant_id,
    invitation_id,intent_id,membership_id,link_from,link_until,previous_id,resolution_id,requirements_id,activation_id,valid_until)
   SELECT ref,pub.issuer_id,source_id,tenant,d.actor_id,d.subject_id,d.action,d.reason,d.target_kind,d.profile_id,d.grant_id,
    d.invitation_id,d.intent_id,d.membership_id,d.link_from,d.link_until,d.previous_id,d.resolution_id,d.requirements_id,d.activation_id,expiry
   FROM jsonb_populate_record(NULL::identity_acts,document) d;
 WHEN 'link' THEN
  INSERT INTO link_decisions(id,issuer_id,basis,tenant_id,actor_id,subject_id,membership_id,activation_id,reactivation_id,grant_id,reason,valid_until)
   SELECT ref,pub.issuer_id,source_id,tenant,d.actor_id,d.subject_id,d.membership_id,d.activation_id,d.reactivation_id,d.grant_id,d.reason,expiry
   FROM jsonb_populate_record(NULL::link_decisions,document) d;
 ELSE RAISE EXCEPTION 'Unsupported publication';
 END CASE;
 INSERT INTO identity_publications(evidence_id,basis,publisher_basis) VALUES(ref,source_id,pub.basis);
 RETURN ref;
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.publish_identity_evidence(text,jsonb) FROM PUBLIC;
GRANT USAGE ON SCHEMA gestoque_stock TO gestoque_identity_publisher;
GRANT EXECUTE ON FUNCTION gestoque_stock.publish_identity_evidence(text,jsonb) TO gestoque_identity_publisher;
COMMIT;
