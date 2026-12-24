import { expect, it } from "vitest";
import { designationWindow, type DesignationAct } from "./break-glass-designation";

const owner: DesignationAct = {
  kind: "association",
  id: "association",
  instrumentId: "original-1",
  actorId: "owner",
  issuerId: "origin",
  associationId: null,
  mandateId: null,
  capacity: null,
  intentEvidenceId: null,
  power: null,
  issuedAt: 1,
  validFrom: 10,
  validUntil: null,
};
const mandate: DesignationAct = {
  ...owner,
  kind: "mandate",
  id: "mandate",
  instrumentId: "original-2",
  associationId: owner.id,
  actorId: "designator",
  issuerId: owner.actorId,
  intentEvidenceId: "revision-a",
  power: "designate",
  capacity: "independent-approver",
  issuedAt: 10,
  validFrom: 20,
  validUntil: 50,
};
const designation: DesignationAct = {
  ...mandate,
  kind: "designation",
  id: "designation",
  instrumentId: "original-3",
  actorId: "approver",
  issuerId: mandate.actorId,
  mandateId: mandate.id,
  power: null,
  issuedAt: 20,
  validFrom: 30,
  validUntil: 60,
};
const expected = {
  id: designation.id,
  actorId: designation.actorId,
  role: "independent-approver",
  intentEvidenceId: "revision-a",
  at: 30,
};

it("intersects the whole chain at issuance and approval with an exclusive deadline", () => {
  const chain = [owner, mandate, designation];
  expect(designationWindow(chain, expected)).toEqual({ validFrom: 30, validUntil: 50 });
  expect(designationWindow(chain, { ...expected, at: 50 })).toBeNull();
  expect(designationWindow(chain, { ...expected, at: 29 })).toBeNull();
  expect(
    designationWindow([{ ...owner, validFrom: 11 }, mandate, designation], expected),
  ).toBeNull();
  expect(
    designationWindow([owner, { ...mandate, validFrom: 21 }, designation], expected),
  ).toBeNull();
});

it("does not infer designating power from another purpose, role or intent", () => {
  for (const change of [
    { power: "revoke" },
    { capacity: "delegate" },
    { intentEvidenceId: "revision-b" },
    { actorId: "other" },
    { associationId: "other" },
  ] as const) {
    expect(designationWindow([owner, { ...mandate, ...change }, designation], expected)).toBeNull();
  }
  expect(designationWindow([owner, designation], expected)).toBeNull();
});
