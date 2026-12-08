/** Ordinary institutional profiles approved by DEC-F1-004.
 * Catalog membership alone never grants an operational permission.
 */
export const ORDINARY_PROFILES = Object.freeze({
  solicitante: "Solicitante",
  chefe_secao: "Chefe de Seção",
  responsavel_estoque: "Responsável pelo Estoque",
  responsavel_financeiro: "Responsável Financeiro",
  administracao_grupo: "Administração do Grupo",
  administrador_tenant: "Administrador do Tenant",
} as const);

export type OrdinaryProfile = keyof typeof ORDINARY_PROFILES;

export function isOrdinaryProfile(value: unknown): value is OrdinaryProfile {
  return (
    typeof value === "string" && Object.prototype.hasOwnProperty.call(ORDINARY_PROFILES, value)
  );
}
