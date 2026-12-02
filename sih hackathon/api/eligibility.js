const { evaluate, validateInput } = require("../backend/eligibility");

module.exports = function eligibility(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed" });
  }

  const body = request.body || {};
  const input = {
    purpose: body.purpose,
    sc: body.sc,
    applicantType: body.applicantType,
    pin: String(body.pin || "").trim(),
    income: Number(body.income),
    projectCost: Number(body.projectCost),
    amount: Number(body.amount),
    tenure: Number(body.tenure)
  };
  const validationError = validateInput(input);
  if (validationError) return response.status(400).json({ error: validationError });

  const results = evaluate(input);
  return response.status(200).json({
    okCount: results.filter(result => result.status === "ok").length,
    totalCount: results.length,
    results
  });
};
