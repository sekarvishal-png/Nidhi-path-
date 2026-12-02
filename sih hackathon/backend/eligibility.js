const INCOME_LIMIT = 300000;

const SCHEMES = [
  { id: "visvas", name: { en: "VISVAS (Vanchit Ikai Samooh aur Vargon ko Aarthik Sahayata Yojana)", ta: "VISVAS திட்டம்" }, source: "https://myscheme.gov.in/schemes/visvas", rate: null, maxTenure: null, limits: { individual: 200000, shg: 400000 } },
  { id: "micro", name: { en: "NSFDC Micro Finance Scheme", ta: "NSFDC நுண் நிதித் திட்டம்" }, source: "https://socialjustice.gov.in/writereaddata/UploadFile/82961773811933.pdf", rate: 6.5, maxTenure: 3, limits: { project: 140000, loan: 125000 } },
  { id: "term", name: { en: "NSFDC Term Loan", ta: "NSFDC கால கடன்" }, source: "https://myscheme.gov.in/schemes/cbssc-tl", rate: 8, maxTenure: 7, limits: { projectMin: 140000, projectMax: 5000000, loan: 4500000 } },
  { id: "edu", purpose: "education", name: { en: "NSFDC Education Loan Scheme (domestic and abroad)", ta: "NSFDC கல்விக் கடன் திட்டம்" }, source: "https://socialjustice.gov.in/writereaddata/UploadFile/32111779260900.pdf", rate: 6.5, maxTenure: 12 }
];

function emi(principal, annualRatePct, years) {
  const r = annualRatePct / 12 / 100;
  const n = years * 12;
  return r === 0 ? principal / n : principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
}

function validateInput(input) {
  if (!input || typeof input !== "object") return "Enter all required details.";
  if (!input.pin || !/^\d{6}$/.test(String(input.pin))) return "PIN code must be 6 digits.";
  if (!["business", "education"].includes(input.purpose)) return "Purpose is invalid.";
  if (!["yes", "no"].includes(input.sc)) return "Scheduled Caste status is invalid.";
  if (!["individual", "shg"].includes(input.applicantType)) return "Applicant type is invalid.";
  for (const field of ["income", "projectCost", "amount", "tenure"]) {
    if (input[field] === undefined || input[field] === null || input[field] === "") return "Enter all required details.";
  }
  const income = Number(input.income), projectCost = Number(input.projectCost), amount = Number(input.amount), tenure = Number(input.tenure);
  if (![income, projectCost, amount, tenure].every(Number.isFinite) || income < 0 || projectCost < 0 || amount < 0) return "Enter valid numeric details.";
  if (amount > projectCost) return "Loan amount cannot be more than the project cost.";
  if (tenure < 1 || tenure > 15) return "Repayment period must be between 1 and 15 years.";
  return null;
}

function evaluate(input) {
  return SCHEMES.map(scheme => {
    const checks = [
      { key: "sc", ok: input.sc === "yes" },
      { key: "purpose", ok: input.purpose === (scheme.purpose || "business") }
    ];
    if (scheme.id !== "edu") checks.push({ key: "income", ok: input.income < INCOME_LIMIT, params: { limit: `₹${INCOME_LIMIT.toLocaleString("en-IN")}` } });
    if (scheme.id === "visvas") {
      const limit = scheme.limits[input.applicantType];
      checks.push({ key: "loan", ok: input.amount <= limit, params: { limit: `₹${limit.toLocaleString("en-IN")}` } });
    }
    if (scheme.id === "micro") {
      checks.push({ key: "project", ok: input.projectCost > 0 && input.projectCost <= 140000 });
      checks.push({ key: "loan", ok: input.amount <= 125000, params: { limit: "₹1,25,000" } });
      checks.push({ key: "tenure", ok: input.tenure <= 3, params: { limit: "3" } });
    }
    if (scheme.id === "term") {
      checks.push({ key: "project", ok: input.projectCost > 140000 && input.projectCost <= 5000000 });
      checks.push({ key: "loan", ok: input.amount <= 4500000, params: { limit: "₹45,00,000" } });
      checks.push({ key: "tenure", ok: input.tenure <= 7, params: { limit: "7" } });
    }
    if (scheme.id === "edu") checks.push({ key: "tenure", ok: input.tenure <= 12, params: { limit: "12" } });
    const status = checks.every(check => check.ok) ? "ok" : "no";
    const monthlyEmi = scheme.rate === null ? null : emi(input.amount, scheme.rate, input.tenure);
    return { scheme, checks, status, monthlyEmi: monthlyEmi === null ? null : Math.round(monthlyEmi) };
  });
}

module.exports = { INCOME_LIMIT, SCHEMES, evaluate, validateInput, emi };
