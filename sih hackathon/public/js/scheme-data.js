const INCOME_LIMIT = 300000;

  const SCHEMES = [
    {
      id: "visvas",
      name: { en: "VISVAS (Vanchit Ikai Samooh aur Vargon ko Aarthik Sahayata Yojana)", ta: "VISVAS திட்டம்" },
      source: "https://myscheme.gov.in/schemes/visvas",
      rate: null,                 // lender sets the borrower rate; subvention up to 5% p.a.
      maxTenure: null,
      limits: { individual: 200000, shg: 400000 },
      rules: (i) => [
        check("sc", i.sc === "yes"),
        check("purpose", i.purpose === "business"),
        check("income", i.income < INCOME_LIMIT, { limit: fmt(INCOME_LIMIT) }),
        check("loan", i.amount <= this.limits[i.applicantType], { limit: fmt(this.limits[i.applicantType]) })
      ]
    },
    {
      id: "micro",
      name: { en: "NSFDC Micro Finance Scheme", ta: "NSFDC நுண் நிதித் திட்டம்" },
      source: "https://socialjustice.gov.in/writereaddata/UploadFile/82961773811933.pdf",
      rate: 6.5,                  // beneficiary rate from the source table (see note)
      maxTenure: 3,
      limits: { project: 140000, loan: 125000 },
      rules: (i) => [
        check("sc", i.sc === "yes"),
        check("purpose", i.purpose === "business"),
        check("income", i.income < INCOME_LIMIT, { limit: fmt(INCOME_LIMIT) }),
        check("project", i.projectCost > 0 && i.projectCost <= 140000),
        check("loan", i.amount <= 125000, { limit: fmt(125000) }),
        check("tenure", i.tenure <= 3, { limit: "3" })
      ]
    },
    {
      id: "term",
      name: { en: "NSFDC Term Loan", ta: "NSFDC கால கடன்" },
      source: "https://myscheme.gov.in/schemes/cbssc-tl",
      rate: 8,                    // beneficiary rate for the upto-50-lakh band (see note)
      maxTenure: 7,
      rules: (i) => [
        check("sc", i.sc === "yes"),
        check("purpose", i.purpose === "business"),
        check("income", i.income < INCOME_LIMIT, { limit: fmt(INCOME_LIMIT) }),
        check("project", i.projectCost > 140000 && i.projectCost <= 5000000),
        check("loan", i.amount <= 4500000, { limit: fmt(4500000) }),
        check("tenure", i.tenure <= 7, { limit: "7" })
      ]
    },
    {
      id: "edu",
      purpose: "education",
      name: { en: "NSFDC Education Loan Scheme (domestic and abroad)", ta: "NSFDC கல்விக் கடன் திட்டம்" },
      source: "https://socialjustice.gov.in/writereaddata/UploadFile/32111779260900.pdf",
      rate: 6.5,                  // borrower rate from the Ministry table (see note)
      maxTenure: 12
    }
  ];

  // ---------- BANK RATES (edit here, or add/update banks on the page) ----------
  // edu / biz = { min, max, avg, status: "official" | "unofficial", source, note }
  // avg = midpoint of min and max, unless an official reported mean is given.
  // max null = only a starting rate was found, so no average is calculated.
  // Rates from third-party sites are unofficial and often disagree; confirm with the bank.
  const BANKS = [
    { name: "State Bank of India (SBI)",
      edu: { min: 7.15, max: 10.15, avg: 8.73, status: "official", source: "https://www.sbi.co.in/portal/web/interest-rates/education-loan-scheme", note: "Official scheme rates (page updated 21-06-2025). Average = mean of 13 listed scheme rates." },
      biz: { min: 8.25, max: 10.50, avg: 9.38, status: "unofficial", source: "https://clevercoins.org/?p=12702", note: "" } },
    { name: "Punjab National Bank",
      edu: { min: 8.20, max: 11.25, avg: 9.73, status: "unofficial", source: "https://propelld.com/site/blog/pnb-education-loan", note: "Official PNB Pratibha starting rate is 7.20%." },
      biz: { min: 8.50, max: null, avg: null, status: "unofficial", source: "https://www.paisabazaar.com/business-loan/msme-loan-interest-rate/", note: "Starting rate only (8.50% onwards)." } },
    { name: "Bank of Baroda",
      edu: { min: 7.35, max: 8.65, avg: 7.90, status: "official", source: "https://bankofbaroda.bank.in/loans/education-loan/baroda-education-loan-to-students-of-premier-institutions", note: "Official floating rates, premier institutions, studies in India. Average = mean of 4 categories." },
      biz: { min: 7.90, max: 12.00, avg: 9.95, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "" } },
    { name: "Canara Bank",
      edu: { min: 7.25, max: 10.10, avg: 8.68, status: "unofficial", source: "https://www.bankbazaar.com/canara-bank-education-loan.html", note: "Official Vidya Turant page shows a starting rate of 6.85%." },
      biz: { min: 8.25, max: 13.00, avg: 10.63, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "" } },
    { name: "Union Bank of India",
      edu: { min: 7.10, max: 10.00, avg: 8.55, status: "official", source: "https://unionbankofindia.bank.in/pdf/retail_roi.pdf", note: "Official reported mean (quarter ended Sept 2026). Range from official rate sheet updated 08-10-2026." },
      biz: { min: 8.50, max: 13.00, avg: 10.75, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "" } },
    { name: "Bank of India",
      edu: { min: 9.05, max: 11.00, avg: 10.03, status: "unofficial", source: "https://cosmosiq.ai/campuscredit/blog/education-loan-interest-rates-comparison", note: "" },
      biz: null },
    { name: "Central Bank of India",
      edu: { min: 7.00, max: null, avg: null, status: "unofficial", source: "https://gradsloan.com/blogs/education-loan-interest-rates-in-india", note: "Starting rate only (7%)." },
      biz: null },
    { name: "Indian Bank",
      edu: null,
      biz: { min: 9.80, max: null, avg: null, status: "unofficial", source: "https://money.bankbazaar.com/personal-loan/msme-loan.html", note: "Starting rate only (9.80% onwards)." } },
    { name: "UCO Bank",
      edu: null,
      biz: { min: 9.30, max: null, avg: null, status: "unofficial", source: "https://www.paisabazaar.com/business-loan/msme-loan-interest-rate/", note: "Starting rate only (9.30% onwards)." } },
    { name: "Bank of Maharashtra",
      edu: null, biz: null },
    { name: "Indian Overseas Bank",
      edu: null, biz: null },
    { name: "Punjab & Sind Bank",
      edu: null, biz: null },
    { name: "HDFC Bank",
      edu: { min: 9.00, max: 13.75, avg: 11.38, status: "unofficial", source: "https://sarkariresultold.com/education-loan-interest-rate-comparison-2026/", note: "" },
      biz: { min: 10.75, max: 22.50, avg: 16.63, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "Published rack range per HDFC." } },
    { name: "ICICI Bank",
      edu: { min: 9.85, max: 12.50, avg: 11.18, status: "unofficial", source: "https://www.fundmycampus.com/education-loan-interest-rates", note: "" },
      biz: null },
    { name: "Axis Bank",
      edu: { min: 10.10, max: 12.75, avg: 11.43, status: "unofficial", source: "https://www.fundmycampus.com/education-loan-interest-rates", note: "" },
      biz: { min: 14.00, max: null, avg: null, status: "unofficial", source: "https://www.paisabazaar.com/business-loan/interest-rates/", note: "Starting rate only (14.00% onwards)." } },
    { name: "Kotak Mahindra Bank",
      edu: { min: 10.00, max: 13.00, avg: 11.50, status: "unofficial", source: "https://cosmosiq.ai/campuscredit/blog/education-loan-india-2026-complete-guide", note: "" },
      biz: { min: 16.00, max: 26.00, avg: 21.00, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "" } },
    { name: "IDFC First Bank",
      edu: { min: 9.50, max: 13.25, avg: 11.38, status: "unofficial", source: "https://supertutor.in/resources/finance/education-loan-interest-rates/", note: "" },
      biz: { min: 13.00, max: null, avg: null, status: "unofficial", source: "https://www.paisabazaar.com/business-loan/msme-loan-interest-rate/", note: "Starting rate only (13.00% onwards)." } },
    { name: "Yes Bank",
      edu: null, biz: null }
  ];
