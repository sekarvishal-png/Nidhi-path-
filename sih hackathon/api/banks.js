const BANKS = require("../backend/data/banks");
const { emi } = require("../backend/eligibility");

module.exports = function banks(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed" });
  }

  const amount = Number(request.query.amount || 400000);
  const years = Number(request.query.years || 10);
  if (!Number.isFinite(amount) || amount <= 0) {
    return response.status(400).json({ error: "Loan amount must be above zero." });
  }
  if (!Number.isFinite(years) || years < 1 || years > 15) {
    return response.status(400).json({ error: "Repayment period must be from 1 to 15 years." });
  }

  const banks = BANKS.map(bank => ({
    ...bank,
    edu: bank.edu ? {
      ...bank.edu,
      emi: bank.edu.avg === null ? null : Math.round(emi(amount, bank.edu.avg, years))
    } : null,
    biz: bank.biz ? { ...bank.biz } : null
  }));
  return response.status(200).json({ banks });
};
