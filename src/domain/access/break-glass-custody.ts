/** Public credentials and provider payloads have no place in this contract.
 * The UUID is a non-bearer correlation/idempotency key generated locally.
 * A closed key must fence even delayed prepare/release requests. */
export interface CustodyOrder {
  readonly id: string;
  readonly intentEvidenceId: string;
  readonly firstEvidenceId: string;
  readonly secondEvidenceId: string;
  readonly custodianId: string;
  readonly executorId: string;
  readonly context: "platform" | "tenant";
  readonly tenantId: string | null;
  readonly operation: string;
  readonly resource: string;
  readonly scope: string;
  readonly deadline: number;
}

export interface BreakGlassCustodyProvider {
  readonly mode: "simulation";
  prepareCustody(order: CustodyOrder): Promise<CustodyReceipt>;
  releaseCustody(order: CustodyOrder): Promise<CustodyReceipt>;
  closeCustody(id: string): Promise<void>;
  revokeCustody(id: string): Promise<void>;
  readCustodyStatus(id: string): Promise<CustodyReceipt>;
  verifyClosure(id: string): Promise<boolean>;
}

export interface CustodyReceipt {
  readonly id: string;
  readonly status: "PREPARED" | "SIMULATED_RELEASE" | "CLOSED" | "UNKNOWN";
  readonly deadline: number;
}

export function matchesCustody(
  order: CustodyOrder,
  receipt: CustodyReceipt,
  stage: "PREPARED" | "SIMULATED_RELEASE",
) {
  return receipt.id === order.id && receipt.status === stage && receipt.deadline === order.deadline;
}
