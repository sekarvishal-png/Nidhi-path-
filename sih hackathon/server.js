const http = require("http");
const fs = require("fs");
const path = require("path");
const { evaluate, validateInput, emi } = require("./backend/eligibility");
const BANKS = require("./backend/data/banks");

const PUBLIC = path.join(__dirname, "public");
const PORT = Number(process.env.PORT) || 5500;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml"
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", chunk => {
      body += chunk;
      if (body.length > 100000) {
        reject(new Error("Request body is too large"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

function calculateBankComparison(amount, years) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Loan amount must be above zero.");
  if (!Number.isFinite(years) || years < 1 || years > 15) throw new Error("Repayment period must be from 1 to 15 years.");
  return BANKS.map(bank => ({
    ...bank,
    edu: bank.edu ? { ...bank.edu, emi: bank.edu.avg === null ? null : Math.round(emi(amount, bank.edu.avg, years)) } : null,
    biz: bank.biz ? { ...bank.biz } : null
  }));
}

function createServer() {
  return http.createServer(async (request, response) => {
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

    if (request.method === "GET" && url.pathname === "/api/health") {
      return sendJson(response, 200, { status: "ok", service: "NidhiPath AI" });
    }

    if (request.method === "POST" && url.pathname === "/api/eligibility") {
      try {
        const input = await readJson(request);
        const normalized = {
          purpose: input.purpose,
          sc: input.sc,
          applicantType: input.applicantType,
          pin: String(input.pin || "").trim(),
          income: Number(input.income),
          projectCost: Number(input.projectCost),
          amount: Number(input.amount),
          tenure: Number(input.tenure)
        };
        const validationError = validateInput(normalized);
        if (validationError) return sendJson(response, 400, { error: validationError });
        const results = evaluate(normalized);
        return sendJson(response, 200, {
          okCount: results.filter(result => result.status === "ok").length,
          totalCount: results.length,
          results
        });
      } catch (error) {
        return sendJson(response, 400, { error: error.message || "Invalid request" });
      }
    }

    if (request.method === "GET" && url.pathname === "/api/banks") {
      try {
        const amount = Number(url.searchParams.get("amount") || 400000);
        const years = Number(url.searchParams.get("years") || 10);
        return sendJson(response, 200, { banks: calculateBankComparison(amount, years) });
      } catch (error) {
        return sendJson(response, 400, { error: error.message });
      }
    }

    if (request.method === "POST" && url.pathname === "/api/banks") {
      try {
        const bank = await readJson(request);
        if (!bank.name || typeof bank.name !== "string") return sendJson(response, 400, { error: "Bank name is required." });
        for (const field of ["edu", "biz"]) {
          if (bank[field]) {
            const { min, max } = bank[field];
            if (!Number.isFinite(min) || min < 0 || max !== null && (!Number.isFinite(max) || max < min || max > 30)) {
              return sendJson(response, 400, { error: "Enter valid education or business rates." });
            }
          }
        }
        return sendJson(response, 501, { error: "Bank updates require persistent storage." });
      } catch (error) {
        return sendJson(response, 400, { error: error.message || "Invalid request" });
      }
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return sendJson(response, 405, { error: "Method not allowed" });
    }

    let relativePath;
    try {
      relativePath = decodeURIComponent(url.pathname);
    } catch {
      return sendJson(response, 400, { error: "Bad request" });
    }
    if (relativePath === "/index (2).html") {
      response.writeHead(308, { Location: "/" });
      return response.end();
    }
    if (relativePath === "/") relativePath = "/index.html";
    const filePath = path.resolve(PUBLIC, `.${relativePath}`);
    if (!filePath.startsWith(PUBLIC + path.sep)) {
      return sendJson(response, 403, { error: "Forbidden" });
    }

    fs.readFile(filePath, (error, content) => {
      if (error) {
        if (error.code === "ENOENT" || error.code === "EISDIR") return sendJson(response, 404, { error: "Not found" });
        return sendJson(response, 500, { error: "Unable to read file" });
      }
      response.writeHead(200, {
        "Content-Type": MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff"
      });
      response.end(request.method === "HEAD" ? undefined : content);
    });
  });
}

if (require.main === module) {
  createServer().listen(PORT, "127.0.0.1", () => {
    console.log(`NidhiPath AI backend listening at http://127.0.0.1:${PORT}`);
  });
}

module.exports = { createServer, calculateBankComparison };
