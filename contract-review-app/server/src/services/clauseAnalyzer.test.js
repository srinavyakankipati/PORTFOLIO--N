import assert from "node:assert/strict";
import test from "node:test";
import { analyzeContract } from "./clauseAnalyzer.js";

test("detects the requested clause categories in contract text", () => {
  const review = analyzeContract(
    [
      "Either party may terminate this agreement with thirty days written notice.",
      "Payment is due within thirty days of invoice.",
      "Neither party has unlimited liability.",
      "The parties will keep confidential information secret.",
    ].join(" "),
  );

  assert.deepEqual(
    review.clauses.map((clause) => clause.type),
    ["termination", "payment", "liability", "confidentiality"],
  );
  assert.ok(review.clauses.every((clause) => clause.present));
});

test("flags uncapped liability and accounts for clauses that were not detected", () => {
  const review = analyzeContract(
    "The supplier has unlimited liability for consequential damages.",
  );
  const liability = review.clauses.find((clause) => clause.type === "liability");

  assert.equal(liability.present, true);
  assert.ok(liability.riskScore >= 45);
  assert.ok(liability.flags.length > 0);
  assert.ok(review.clauses.filter((clause) => !clause.present).length >= 1);
  assert.ok(review.riskScore > 0);
});

test("returns a low score when detected clauses have no configured risk indicators", () => {
  const review = analyzeContract(
    "The agreement terminates on June 30. Payment is due within thirty days.",
  );
  const termination = review.clauses.find((clause) => clause.type === "termination");
  const payment = review.clauses.find((clause) => clause.type === "payment");

  assert.equal(termination.riskScore, 0);
  assert.equal(payment.riskScore, 0);
  assert.equal(review.analyzer, "local-rules-v1");
});

test("does not flag risk indicators explicitly negated in the same sentence", () => {
  const review = analyzeContract(
    "Neither party has unlimited liability. Neither party is liable for indirect damages.",
  );
  const liability = review.clauses.find((clause) => clause.type === "liability");

  assert.equal(liability.riskScore, 0);
  assert.deepEqual(liability.flags, []);
});
