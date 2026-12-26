-- Disposable CI database only. Never replace an existing Auth schema.
BEGIN;
 DO $$ BEGIN
   IF current_database()<>'gestoque_ci' OR session_user<>'ci_user' THEN
     RAISE EXCEPTION 'Disposable CI database required';
   END IF;
 END $$;
 CREATE SCHEMA auth;
 CREATE TABLE auth.sessions(id uuid PRIMARY KEY,user_id uuid,created_at timestamptz DEFAULT clock_timestamp(),not_after timestamptz);
 CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,email_confirmed_at timestamptz,deleted_at timestamptz,is_anonymous boolean DEFAULT false);
 COMMIT;
