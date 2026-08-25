import { describe, expect, it } from "vitest";
import { changeCountry, changeJurisdiction, setIdentityDocumentStatus, toggleIdentityDocument, type FlowAnswers } from "./flow-answers";

const answers: FlowAnswers = {
  countryId: "us",
  jurisdictionId: "synthetic-a",
  purposeId: "employment",
  identityDocumentIds: ["synthetic-a-id"],
  identityDocumentStatuses: { "synthetic-a-id": "current" },
  supportingDocumentIds: ["synthetic-proof"],
};

describe("location answer changes", () => {
  it("clears stale questionnaire answers when the state changes", () => {
    expect(changeJurisdiction(answers, "synthetic-b")).toEqual({
      ...answers,
      jurisdictionId: "synthetic-b",
      identityDocumentIds: [],
      identityDocumentStatuses: {},
      supportingDocumentIds: [],
    });
  });

  it("also clears the state and documents when the country changes", () => {
    expect(changeCountry(answers, "synthetic-country")).toEqual({
      ...answers,
      countryId: "synthetic-country",
      jurisdictionId: "",
      identityDocumentIds: [],
      identityDocumentStatuses: {},
      supportingDocumentIds: [],
    });
  });
});

describe("identity document answers", () => {
  it("records a current status when a document is selected", () => {
    const next = toggleIdentityDocument({ ...answers, identityDocumentIds: [], identityDocumentStatuses: {} }, "synthetic-a-id");
    expect(next.identityDocumentIds).toEqual(["synthetic-a-id"]);
    expect(next.identityDocumentStatuses).toEqual({ "synthetic-a-id": "current" });
  });

  it("updates expiration status only for selected documents", () => {
    expect(setIdentityDocumentStatus(answers, "synthetic-a-id", "expired").identityDocumentStatuses).toEqual({ "synthetic-a-id": "expired" });
    expect(setIdentityDocumentStatus({ ...answers, identityDocumentIds: [] }, "synthetic-a-id", "expired")).toEqual({ ...answers, identityDocumentIds: [] });
  });
});
