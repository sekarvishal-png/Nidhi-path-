const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluate, validateInput } = require("../eligibility");
const { calculateBankComparison } = require("../../server");

test("rejects missing PIN", () => {
  assert.equal(validateInput({ pin: "" }), "PIN code must be 6 digits.");
});

test("evaluates a matching business applicant", () => {
  const input = { purpose: "business", sc: "yes", applicantType: "individual", pin: "600001", income: 250000, projectCost: 150000, amount: 120000, tenure: 5 };
  const result = evaluate(input);
  assert.equal(result.length, 4);
  assert.equal(result.find(item => item.scheme.id === "visvas").status, "ok");
});

test("calculates bank rows and EMI", () => {
  const banks = calculateBankComparison(400000, 10);
  assert.equal(banks.length, 18);
  assert.equal(banks[0].edu.emi > 0, true);
});
