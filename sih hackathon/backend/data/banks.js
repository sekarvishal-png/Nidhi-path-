const BANKS = [
  { name: "State Bank of India (SBI)", edu: { min: 7.15, max: 10.15, avg: 8.73, status: "official", source: "https://www.sbi.co.in/portal/web/interest-rates/education-loan-scheme", note: "Official scheme rates." }, biz: { min: 8.25, max: 10.5, avg: 9.38, status: "unofficial", source: "https://clevercoins.org/?p=12702", note: "" } },
  { name: "Punjab National Bank", edu: { min: 8.2, max: 11.25, avg: 9.73, status: "unofficial", source: "https://propelld.com/site/blog/pnb-education-loan", note: "Official PNB Pratibha starting rate is 7.20%." }, biz: { min: 8.5, max: null, avg: null, status: "unofficial", source: "https://www.paisabazaar.com/business-loan/msme-loan-interest-rate/", note: "Starting rate only." } },
  { name: "Bank of Baroda", edu: { min: 7.35, max: 8.65, avg: 7.9, status: "official", source: "https://bankofbaroda.bank.in/loans/education-loan/baroda-education-loan-to-students-of-premier-institutions", note: "Official floating rates." }, biz: { min: 7.9, max: 12, avg: 9.95, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "" } },
  { name: "Canara Bank", edu: { min: 7.25, max: 10.1, avg: 8.68, status: "unofficial", source: "https://www.bankbazaar.com/canara-bank-education-loan.html", note: "Official Vidya Turant starting rate is 6.85%." }, biz: { min: 8.25, max: 13, avg: 10.63, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "" } },
  { name: "Union Bank of India", edu: { min: 7.1, max: 10, avg: 8.55, status: "official", source: "https://unionbankofindia.bank.in/pdf/retail_roi.pdf", note: "Official reported mean." }, biz: { min: 8.5, max: 13, avg: 10.75, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "" } },
  { name: "Bank of India", edu: { min: 9.05, max: 11, avg: 10.03, status: "unofficial", source: "https://cosmosiq.ai/campuscredit/blog/education-loan-interest-rates-comparison", note: "" }, biz: null },
  { name: "Central Bank of India", edu: { min: 7, max: null, avg: null, status: "unofficial", source: "https://gradsloan.com/blogs/education-loan-interest-rates-in-india", note: "Starting rate only." }, biz: null },
  { name: "Indian Bank", edu: null, biz: { min: 9.8, max: null, avg: null, status: "unofficial", source: "https://money.bankbazaar.com/personal-loan/msme-loan.html", note: "Starting rate only." } },
  { name: "UCO Bank", edu: null, biz: { min: 9.3, max: null, avg: null, status: "unofficial", source: "https://www.paisabazaar.com/business-loan/msme-loan-interest-rate/", note: "Starting rate only." } },
  { name: "Bank of Maharashtra", edu: null, biz: null },
  { name: "Indian Overseas Bank", edu: null, biz: null },
  { name: "Punjab & Sind Bank", edu: null, biz: null },
  { name: "HDFC Bank", edu: { min: 9, max: 13.75, avg: 11.38, status: "unofficial", source: "https://sarkariresultold.com/education-loan-interest-rate-comparison-2026/", note: "" }, biz: { min: 10.75, max: 22.5, avg: 16.63, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "Published rack range." } },
  { name: "ICICI Bank", edu: { min: 9.85, max: 12.5, avg: 11.18, status: "unofficial", source: "https://www.fundmycampus.com/education-loan-interest-rates", note: "" }, biz: null },
  { name: "Axis Bank", edu: { min: 10.1, max: 12.75, avg: 11.43, status: "unofficial", source: "https://www.fundmycampus.com/education-loan-interest-rates", note: "" }, biz: { min: 14, max: null, avg: null, status: "unofficial", source: "https://www.paisabazaar.com/business-loan/interest-rates/", note: "Starting rate only." } },
  { name: "Kotak Mahindra Bank", edu: { min: 10, max: 13, avg: 11.5, status: "unofficial", source: "https://cosmosiq.ai/campuscredit/blog/education-loan-india-2026-complete-guide", note: "" }, biz: { min: 16, max: 26, avg: 21, status: "unofficial", source: "https://shardaassociates.in/?p=277760", note: "" } },
  { name: "IDFC First Bank", edu: { min: 9.5, max: 13.25, avg: 11.38, status: "unofficial", source: "https://supertutor.in/resources/finance/education-loan-interest-rates/", note: "" }, biz: { min: 13, max: null, avg: null, status: "unofficial", source: "https://www.paisabazaar.com/business-loan/msme-loan-interest-rate/", note: "Starting rate only." } },
  { name: "Yes Bank", edu: null, biz: null }
];

module.exports = BANKS;
