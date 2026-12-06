import { describe, expect, it } from "vitest";

import { createTenantId } from "@/domain/tenant/tenant";

import {
  authorizeExecutionResume,
  completeExecutionResume,
  createExecution,
  reconcileExecution,
  recordExecutionOutcome,
  startExecution,
} from "./execution-recovery";

const tenantId = createTenantId("tenant-a");

function initialExecution() {
  return createExecution({
    id: "execution-1",
    tenantId,
    operationId: "command-1",
    correlationId: "correlation-1",
    commandReference: "stock-operation",
    occurredAt: "2026-12-06T10:00:00.000Z",
  });
}

function processingExecution() {
  return startExecution(initialExecution(), {
    operationId: "start-1",
    correlationId: "correlation-1",
    occurredAt: "2026-12-06T10:00:01.000Z",
  });
}

function uncertainExecution() {
  return recordExecutionOutcome(
    processingExecution(),
    {
      operationId: "uncertain-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T10:00:02.000Z",
    },
    "pending_reconciliation",
  );
}

function reconciledExecution(effect: "none" | "partial" | "complete" = "none") {
  return reconcileExecution(
    uncertainExecution(),
    {
      operationId: "reconcile-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T10:01:00.000Z",
      evidenceReference: "evidence-1",
    },
    effect,
  );
}

describe("execution recovery domain", () => {
  it("records a failure before any confirmed effect", () => {
    const failed = recordExecutionOutcome(
      processingExecution(),
      {
        operationId: "failure-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:02.000Z",
      },
      "failed_no_effect",
    );

    expect(failed.state).toBe("failed_no_effect");

    const pending = recordExecutionOutcome(
      failed,
      {
        operationId: "failure-reconcile-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:03.000Z",
      },
      "pending_reconciliation",
    );
    expect(
      reconcileExecution(
        pending,
        {
          operationId: "failure-reconcile-2",
          correlationId: "correlation-1",
          occurredAt: "2026-12-06T10:00:04.000Z",
          evidenceReference: "no-effect-evidence",
        },
        "none",
      ).reconciledEffect,
    ).toBe("none");
  });

  it("records a confirmed completed effect without reopening the operation", () => {
    const completed = recordExecutionOutcome(
      processingExecution(),
      {
        operationId: "complete-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:02.000Z",
      },
      "completed",
    );

    expect(completed.state).toBe("completed");
    expect(() =>
      recordExecutionOutcome(
        completed,
        {
          operationId: "repeat-1",
          correlationId: "correlation-1",
          occurredAt: "2026-12-06T10:00:03.000Z",
        },
        "completed",
      ),
    ).toThrow("Invalid execution transition: completed -> completed.");
  });

  it("moves an uncertain result to reconciliation instead of blind retry", () => {
    const uncertain = uncertainExecution();

    expect(uncertain.state).toBe("pending_reconciliation");
    expect(() =>
      recordExecutionOutcome(
        uncertain,
        {
          operationId: "blind-repeat",
          correlationId: "correlation-1",
          occurredAt: "2026-12-06T10:00:03.000Z",
        },
        "completed",
      ),
    ).toThrow("Invalid execution transition: pending_reconciliation -> completed.");
  });

  it("preserves partial outcomes for reconciliation", () => {
    const partial = recordExecutionOutcome(
      processingExecution(),
      {
        operationId: "partial-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:02.000Z",
      },
      "partially_completed",
    );

    expect(partial.state).toBe("partially_completed");

    const pending = recordExecutionOutcome(
      partial,
      {
        operationId: "partial-reconcile-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:03.000Z",
      },
      "pending_reconciliation",
    );
    const reconciled = reconcileExecution(
      pending,
      {
        operationId: "partial-reconcile-2",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:04.000Z",
        evidenceReference: "partial-evidence",
      },
      "partial",
    );

    expect(reconciled.reconciledEffect).toBe("partial");
  });

  it("replays an already recorded event without duplicating its history", () => {
    const processing = processingExecution();
    const event = {
      operationId: "complete-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T10:00:02.000Z",
    };
    const completed = recordExecutionOutcome(processing, event, "completed");

    expect(recordExecutionOutcome(completed, event, "completed")).toBe(completed);
    expect(completed.events).toHaveLength(2);
  });

  it("requires reconciliation evidence before a resume can be requested", () => {
    expect(() =>
      reconcileExecution(
        uncertainExecution(),
        {
          operationId: "reconcile-1",
          correlationId: "correlation-1",
          occurredAt: "2026-12-06T10:01:00.000Z",
          evidenceReference: "",
        },
        "none",
      ),
    ).toThrow("Reconciliation evidence reference is required.");
  });

  it("does not permit human resumption before reconciliation", () => {
    expect(() =>
      authorizeExecutionResume(uncertainExecution(), {
        operationId: "resume-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:02:00.000Z",
        actorId: "human-1",
        authorizationReference: "authorization-1",
        reason: "Retomada após reconciliação",
      }),
    ).toThrow("Execution must be reconciled before human resumption.");
  });

  it("requires an explicit authorization reference and reason for resumption", () => {
    const reconciled = reconciledExecution();

    expect(() =>
      authorizeExecutionResume(reconciled, {
        operationId: "resume-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:02:00.000Z",
        actorId: "human-1",
        authorizationReference: "",
        reason: "Retomada após reconciliação",
      }),
    ).toThrow("Authorization reference is required.");
  });

  it("does not resume an operation whose effect is already complete", () => {
    expect(() =>
      authorizeExecutionResume(reconciledExecution("complete"), {
        operationId: "resume-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:02:00.000Z",
        actorId: "human-1",
        authorizationReference: "authorization-1",
        reason: "Retomada",
      }),
    ).toThrow("A fully completed operation cannot be resumed.");
  });

  it("preserves actor, authorization, reason and correlation through authorized resumption", () => {
    const resumed = authorizeExecutionResume(reconciledExecution("partial"), {
      operationId: "resume-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T10:02:00.000Z",
      actorId: "human-1",
      authorizationReference: "authorization-1",
      reason: "Retomada após reconciliação",
    });

    expect(resumed.state).toBe("resume_authorized");
    expect(resumed.events.at(-1)).toMatchObject({
      actorId: "human-1",
      authorizationReference: "authorization-1",
      reason: "Retomada após reconciliação",
      correlationId: "correlation-1",
    });
  });

  it("replays a resume only when the same authorization evidence is supplied", () => {
    const reconciled = reconciledExecution("partial");
    const resumeEvent = {
      operationId: "resume-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T10:02:00.000Z",
      actorId: "human-1",
      authorizationReference: "authorization-1",
      reason: "Retomada após reconciliação",
    };
    const authorized = authorizeExecutionResume(reconciled, resumeEvent);

    expect(authorizeExecutionResume(authorized, resumeEvent)).toBe(authorized);
    expect(() =>
      authorizeExecutionResume(authorized, {
        ...resumeEvent,
        authorizationReference: "different-authorization",
      }),
    ).toThrow("An execution event ID cannot be reused for a different transition.");
  });

  it("records the completion of a previously authorized resumption", () => {
    const authorized = authorizeExecutionResume(reconciledExecution(), {
      operationId: "resume-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T10:02:00.000Z",
      actorId: "human-1",
      authorizationReference: "authorization-1",
      reason: "Retomada após reconciliação",
    });
    const completed = completeExecutionResume(authorized, {
      operationId: "resume-complete-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T10:03:00.000Z",
    });

    expect(completed.state).toBe("resume_completed");
  });

  it("rejects a recovery event that changes the original correlation", () => {
    expect(() =>
      startExecution(initialExecution(), {
        operationId: "start-1",
        correlationId: "different-correlation",
        occurredAt: "2026-12-06T10:00:01.000Z",
      }),
    ).toThrow("Execution correlation cannot change during recovery.");
  });
});
