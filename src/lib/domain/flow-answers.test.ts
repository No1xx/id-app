import { describe, expect, it } from "vitest";
import { changeCountry, changeJurisdiction, type FlowAnswers } from "./flow-answers";

const answers: FlowAnswers = {
  countryId: "us",
  jurisdictionId: "synthetic-a",
  purposeId: "employment",
  identityDocumentIds: ["synthetic-a-id"],
  supportingDocumentIds: ["synthetic-proof"],
};

describe("location answer changes", () => {
  it("clears stale questionnaire answers when the state changes", () => {
    expect(changeJurisdiction(answers, "synthetic-b")).toEqual({
      ...answers,
      jurisdictionId: "synthetic-b",
      identityDocumentIds: [],
      supportingDocumentIds: [],
    });
  });

  it("also clears the state and documents when the country changes", () => {
    expect(changeCountry(answers, "synthetic-country")).toEqual({
      ...answers,
      countryId: "synthetic-country",
      jurisdictionId: "",
      identityDocumentIds: [],
      supportingDocumentIds: [],
    });
  });
});
