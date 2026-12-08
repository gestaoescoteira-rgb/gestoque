import { describe, expect, it } from "vitest";
import {
  OperationAuthorizationDenied,
  requireOperationAuthorization,
} from "./operation-authorization.server";

describe("operation authorization boundary", () => {
  it.each([
    undefined,
    null,
    "PER-009",
    "PER-030",
    "PER-011",
    "unknown",
    { profile: "administrador_tenant", permission: "PER-009" },
    { profile: "root", authorized: true },
    { profile: "break_glass", authorized: true },
  ])("denies unregistered or untrusted authorization input: %j", (input) => {
    expect(() => requireOperationAuthorization(input)).toThrow(OperationAuthorizationDenied);
  });
});
