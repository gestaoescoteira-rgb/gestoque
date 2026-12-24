/**
 * Provisional platform identity boundary (IMPL-006). No Root issuer, powers
 * or Tenant membership are defined here. Retain the actual actor identifier.
 */
export interface RootIdentity {
  readonly kind: "root";
  readonly realIdentityId: string;
  readonly userId?: never;
}

// Internal discriminator only. JSON, headers and provider metadata cannot
// supply it. Authentication remains the responsibility of the server adapter.
export const ORDINARY_USER = Symbol("ordinary-user");

export interface OrdinaryUserIdentity {
  readonly kind: typeof ORDINARY_USER;
  readonly userId: string;
  readonly realIdentityId?: never;
}

/** Only an authenticated ordinary user may enter the ordinary membership path. */
export function requireOrdinaryUser(
  identity: OrdinaryUserIdentity | RootIdentity,
): OrdinaryUserIdentity {
  if (identity.kind !== ORDINARY_USER || "realIdentityId" in identity) {
    throw new Error("Ordinary user identity required");
  }
  return identity;
}
