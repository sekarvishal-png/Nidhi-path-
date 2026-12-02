 // Shared application logic
// Each check is { key, ok, params }. Text is built from the translation table.
  function check(key, ok, params = {}) { return { key, ok, params }; }

  // ---------- TRANSLATIONS (Tamil is draft; have a Tamil speaker review) ----------

let lang = "en";
  let lastInput = null;
  let lastEvaluated = null;

  const t = (key, vars = {}) => fill(T[lang][key] ?? T.en[key] ?? key, vars);
  const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ""));
  const fmt = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Standard EMI formula: P * r * (1+r)^n / ((1+r)^n - 1)
  function emi(principal, annualRatePct, years) {
    const r = annualRatePct / 12 / 100;
    const n = years * 12;
    if (r === 0) return principal / n;
    return principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  }

  // ---------- Evaluation ----------
  function evaluate(input) {
    return SCHEMES.map(scheme => {
      const limits = scheme.limits || {};
      const checks = [
        check("sc", input.sc === "yes"),
        check("purpose", input.purpose === (scheme.purpose || "business")),
        ...(scheme.id === "edu" ? [] : [check("income", input.income < INCOME_LIMIT, { limit: fmt(INCOME_LIMIT) })])
      ];
      if (scheme.id === "visvas") {
        const cap = scheme.limits[input.applicantType];
        checks.push(check("loan", input.amount <= cap, { limit: fmt(cap) }));
      }
      if (scheme.id === "micro") {
        checks.push(check("project", input.projectCost > 0 && input.projectCost <= 140000));
        checks.push(check("loan", input.amount <= 125000, { limit: fmt(125000) }));
        checks.push(check("tenure", input.tenure <= 3, { limit: "3" }));
      }
      if (scheme.id === "term") {
        checks.push(check("project", input.projectCost > 140000 && input.projectCost <= 5000000));
        checks.push(check("loan", input.amount <= 4500000, { limit: fmt(4500000) }));
        checks.push(check("tenure", input.tenure <= 7, { limit: "7" }));
      }
      if (scheme.id === "edu") {
        checks.push(check("tenure", input.tenure <= 12, { limit: "12" }));
      }
      const missingPin = input.pin.length !== 6;
      const allOk = checks.every(c => c.ok) && !missingPin;
      const anyFail = checks.some(c => !c.ok);
      const status = allOk ? "ok" : (anyFail ? "no" : "info");
      return { scheme, checks, missingPin, status };
    });
  }

  function checkText(c) {
    const key = "rule" + c.key[0].toUpperCase() + c.key.slice(1) + (c.ok ? "Ok" : "No");
    return t(key, c.params);
  }

  // ---------- Rendering ----------
  function renderResults() {
    const out = document.getElementById("results");
    if (!lastEvaluated) { out.innerHTML = ""; return; }
    const okCount = lastEvaluated.filter(r => r.status === "ok").length;
    const statusLabel = { ok: t("stOk"), no: t("stNo"), info: t("stInfo") };

    out.innerHTML = `
      <div class="card">
        <h3>${t("resTitle")}</h3>
        <p>${t("resSummary", { ok: okCount, total: lastEvaluated.length })}</p>
        ${lastEvaluated.map(r => {
          const s = r.scheme;
          const cls = r.status === "ok" ? "" : (r.status === "no" ? "not-met" : "needs-info");
          const emiLine = s.rate === null
            ? `<p class="muted">${t("resNoRate")}</p>`
            : `<p>${t("resRate", { rate: s.rate, years: lastInput.tenure, emi: fmt(emi(lastInput.amount, s.rate, lastInput.tenure)) })}</p>`;
          return `
          <div class="result ${cls}">
            <strong>${escapeHtml(s.name[lang] || s.name.en)}</strong>
            <div class="status ${r.status === "ok" ? "ok" : (r.status === "no" ? "no" : "info")}">${statusLabel[r.status]}</div>
            <div><strong>${t("checksTitle")}</strong></div>
            <ul class="checks">
              ${r.checks.map(c => `<li class="${c.ok ? "yes" : "no"}">${escapeHtml(checkText(c))}</li>`).join("")}
              ${r.missingPin ? `<li class="unknown">${t("errPin")}</li>` : ""}
            </ul>
            ${emiLine}
            <p class="muted">${t("resSource")}: <a href="${s.source}">${escapeHtml(s.source)}</a></p>
          </div>`;
        }).join("")}
      </div>
      <div class="card">
        <h3>${t("checklistTitle")}</h3>
        <ul class="checklist">
          <li>${t("doc1")}</li><li>${t("doc2")}</li><li>${t("doc3")}</li>
          <li>${t("doc4")}</li><li>${t("doc5")}</li><li>${t("doc6")}</li>
        </ul>
        <p class="notice">${t("noticeApprove")}</p>
        <button class="btn btn-light" type="button" onclick="window.print()" style="margin-top:.5rem">${t("resPrint")}</button>
      </div>`;
  }

  // ---------- Validation and form events ----------
  function initializeApp() {
  function readInput() {
    return {
      purpose: document.getElementById("purpose").value,
      sc: document.getElementById("sc").value,
      applicantType: document.getElementById("applicantType").value,
      pin: document.getElementById("pin").value.trim(),
      income: Number(document.getElementById("income").value),
      projectCost: Number(document.getElementById("projectCost").value),
      amount: Number(document.getElementById("amount").value),
      tenure: Number(document.getElementById("tenure").value)
    };
  }

  function validate(input, raw) {
    if (!input.pin || raw.income === "" || raw.projectCost === "" || raw.amount === "") return t("errRequired");
    if (input.pin.length !== 6) return t("errPin");
    if (input.amount > input.projectCost) return t("errLoanOverProject");
    if (!(input.tenure >= 1 && input.tenure <= 15)) return t("errTenure");
    return "";
  }

  document.getElementById("eligibilityForm")?.addEventListener("submit", async e => {
    e.preventDefault();
    const raw = {
      purpose: document.getElementById("purpose").value,
      income: document.getElementById("income").value,
      projectCost: document.getElementById("projectCost").value,
      amount: document.getElementById("amount").value
    };
    const input = readInput();
    const error = validate(input, raw);
    document.getElementById("formError").textContent = error;
    if (error) {
      lastEvaluated = null;
      document.getElementById("results").innerHTML = "";
      return;
    }
    try {
      const response = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Unable to check eligibility.");
      lastInput = input;
      lastEvaluated = payload.results;
      renderResults();
      document.getElementById("results").scrollIntoView({ behavior: "smooth" });
    } catch (requestError) {
      document.getElementById("formError").textContent = requestError.message;
      lastEvaluated = null;
      document.getElementById("results").innerHTML = "";
    }
  });

  // Education loans use "course fees" instead of "project cost"
  function updateCostLabel() {
    const isEducation = document.getElementById("purpose").value === "education";
    const label = document.querySelector('label[for="projectCost"]');
    label.dataset.i18n = isEducation ? "labFees" : "labProject";
    label.textContent = t(label.dataset.i18n);
  }

  document.getElementById("purpose")?.addEventListener("change", updateCostLabel);

  document.getElementById("resetBtn")?.addEventListener("click", () => {
    document.getElementById("eligibilityForm").reset();
    updateCostLabel();
    document.getElementById("tenure").value = "5";
    document.getElementById("formError").textContent = "";
    lastInput = null;
    lastEvaluated = null;
    document.getElementById("results").innerHTML = "";
  });

  // ---------- Bank comparison ----------
  const bankStatusTag = r => r.status === "official"
    ? `<span class="sample-tag" style="background:#d9f5d0;color:#1f5a1f">${t("bankOfficial")}</span>`
    : `<span class="sample-tag">${t("bankUnofficial")}</span>`;

  function rangeCell(r) {
    if (!r) return `<span class="muted">${t("bankNotFound")}</span>`;
    const txt = r.max === null ? `${r.min.toFixed(2)}% ${t("bankOnwards")}` : `${r.min.toFixed(2)}% – ${r.max.toFixed(2)}%`;
    return `${txt} ${bankStatusTag(r)}${r.note ? `<div class="muted">${escapeHtml(r.note)}</div>` : ""}`;
  }

  function avgCell(r) {
    return r && r.avg !== null ? `${r.avg.toFixed(2)}%` : `<span class="muted">${t("bankNA")}</span>`;
  }

  async function renderBanks() {
    const out = document.getElementById("bankResults");
    if (!out) return;
    const amount = Number(document.getElementById("bankAmount")?.value);
    const years = Number(document.getElementById("bankTenure")?.value);
    if (!(amount > 0) || !(years >= 1 && years <= 15)) {
      out.innerHTML = `<p class="error">${t("bankInputError")}</p>`;
      return;
    }
    try {
      const response = await fetch(`/api/banks?amount=${encodeURIComponent(amount)}&years=${encodeURIComponent(years)}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Unable to load bank rates.");
      const rows = payload.banks.map(b => {
        const e = b.edu, z = b.biz;
        const emiCell = e && e.emi !== null ? fmt(e.emi) : `<span class="muted">${t("bankNA")}</span>`;
        const src = (e && e.source) || (z && z.source) || "";
        return `
          <tr>
            <td><strong>${escapeHtml(b.name)}</strong></td>
            <td>${rangeCell(e)}</td>
            <td>${avgCell(e)}</td>
            <td>${emiCell}</td>
            <td>${rangeCell(z)}</td>
            <td>${avgCell(z)}</td>
            <td>${src ? `<a href="${escapeHtml(src)}">${t("bankColSource")}</a>` : ""}</td>
          </tr>`;
      }).join("");
      out.innerHTML = `
        <div class="card">
          <h3>${t("bankResultsTitle")}</h3>
          <div style="overflow-x:auto">
            <table class="bank-table">
              <thead><tr>
                <th>${t("bankColBank")}</th><th>${t("bankColEdu")}</th><th>${t("bankColAvg")}</th><th>${t("bankColEmi")}</th>
                <th>${t("bankColBiz")}</th><th>${t("bankColAvg")}</th><th>${t("bankColSource")}</th>
              </tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          <p class="muted">${t("bankDisclaimer")}</p>
        </div>`;
    } catch (requestError) {
      out.innerHTML = `<p class="error">${escapeHtml(requestError.message)}</p>`;
    }
  }

  document.getElementById("bankCompareBtn")?.addEventListener("click", renderBanks);

  document.getElementById("bankForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const err = document.getElementById("bankError");
    const name = document.getElementById("bankName").value.trim();
    const v = id => document.getElementById(id).value;
    const eduMin = v("bankEduMin"), eduMax = v("bankEduMax"), bizMin = v("bankBizMin"), bizMax = v("bankBizMax");
    const source = document.getElementById("bankSource").value.trim();
    if (!name) { err.textContent = t("bankErrName"); return; }
    const pair = (a, b) => {
      if (a === "" && b === "") return null;
      if (a === "" || b === "") return "incomplete";
      const lo = Number(a), hi = Number(b);
      if (lo < 0 || hi > 30 || lo > hi) return "range";
      return { min: lo, max: hi, avg: (lo + hi) / 2, status: "unofficial", source, note: "Added on this page (unofficial)." };
    };
    const edu = pair(eduMin, eduMax), biz = pair(bizMin, bizMax);
    if (edu === "incomplete" || biz === "incomplete" || edu === "range" || biz === "range") { err.textContent = t("bankErrRange"); return; }
    if (!edu && !biz) { err.textContent = t("bankErrRate"); return; }
    const existing = BANKS.find(b => b.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (edu) existing.edu = edu;
      if (biz) existing.biz = biz;
      if (existing.edu && source) existing.edu.source = source;
    } else {
      BANKS.push({ name, edu: edu || null, biz: biz || null });
    }
    err.textContent = "";
    e.target.reset();
    renderBanks();
  });

  renderBanks();

  // ---------- Language toggle: updates every visible text ----------
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });
    renderResults();
    renderBanks();
  }

  document.getElementById("langBtn")?.addEventListener("click", () => {
    lang = lang === "en" ? "ta" : "en";
    applyLang();
  });
  }

  window.addEventListener("componentsLoaded", initializeApp);
