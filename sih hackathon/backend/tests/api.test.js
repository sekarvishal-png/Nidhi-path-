const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluate, validateInput } = require("../eligibility");
const { calculateBankComparison } = require("../../server");
const eligibilityHandler = require("../../api/eligibility");
const banksHandler = require("../../api/banks");

function mockResponse() {
  return {
    statusCode: null,
    body: null,
    headers: {},
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
    }
  };
}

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

test("Vercel eligibility endpoint returns matching results", () => {
  const response = mockResponse();
  eligibilityHandler({
    method: "POST",
    body: { purpose: "business", sc: "yes", applicantType: "individual", pin: "600001", income: 250000, projectCost: 150000, amount: 120000, tenure: 5 }
  }, response);
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.okCount, 2);
});

test("Vercel bank endpoint returns comparison rows", () => {
  const response = mockResponse();
  banksHandler({ method: "GET", query: { amount: "400000", years: "10" } }, response);
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.banks.length, 18);
});
