/**
 * F1 authorization boundary. Institutional operation policies must be explicitly
 * approved before registration. No profile, including Tenant administrator,
 * is an implicit grant. PEN-010 / PEN-011.
 */
export class OperationAuthorizationDenied extends Error {
  constructor() {
    super("Operation authorization denied");
    this.name = "OperationAuthorizationDenied";
  }
}

/**
 * No operational policy has been activated at this stage.
 * Keep this boundary closed until trusted grants, scope, state, alçada,
 * segregation and audit checks can be evaluated together.
 *
 * Never use client-supplied evidence or a profile as an authorization decision.
 */
export function requireOperationAuthorization(_operation: unknown): never {
  throw new OperationAuthorizationDenied();
}
