/* ==========================================================================
   SearchPulse Analytics - Interactive Tool Engines Across All Pages
   ========================================================================== */
(function (global) {
  "use strict";

  function esc(s) {
    return global.SearchPulseUI ? global.SearchPulseUI.escapeHtml(s) : String(s || "");
  }

  function toast(m) {
    if (global.SearchPulseUI) global.SearchPulseUI.showToast(m);
  }

  function getParam(name) {
    try {
      var params = new URLSearchParams(window.location.search);
      return params.get(name);
    } catch (e) {
      return null;
    }
  }

  /* ------------------------------------------------------------------------
     1. DASHBOARD PAGE (index.html)
     ------------------------------------------------------------------------ */
  function initDashboard() {
    var days = 28;
    var chartMode = "clicks_impr";

    function render() {
      var prop = global.SearchPulseStore.getActiveProperty();
      var summary = global.SearchPulseStore.computeSummary(prop, days);

      var elClicks = document.getElementById("kpiClicks");
      var elImpr = document.getElementById("kpiImpressions");
      var elCtr = document.getElementById("kpiCtr");
      var elPos = document.getElementById("kpiPosition");
      if (!elClicks) return;

      elClicks.textContent = summary.clicks.toLocaleString();
      elImpr.textContent = summary.impressions.toLocaleString();
      elCtr.textContent = summary.ctr + "%";
      elPos.textContent = "#" + summary.position;

      document.getElementById("kpiClicksDelta").textContent = prop.deltas.clicks;
      document.getElementById("kpiImprDelta").textContent = prop.deltas.impressions;
      document.getElementById("kpiCtrDelta").textContent = prop.deltas.ctr;
      document.getElementById("kpiPosDelta").textContent = prop.deltas.position;
      document.getElementById("dashPropCategory").textContent = prop.category;

      var chartEl = document.getElementById("dashPerfChart");
      if (chartEl && global.SearchPulseCharts) {
        global.SearchPulseCharts.renderPerformanceChart(chartEl, summary.series, chartMode);
      }

      var donutEl = document.getElementById("dashHealthDonut");
      if (donutEl && global.SearchPulseCharts) {
        var indexedCount = 0;
        var warnCount = 0;
        var errCount = 0;
        prop.coverage.forEach(function (c) {
          if (c.type === "success") indexedCount += c.count;
          else if (c.type === "warning") warnCount += c.count;
          else if (c.type === "danger") errCount += c.count;
        });
        global.SearchPulseCharts.renderDonutChart(
          donutEl,
          [
            { label: "Indexed & Valid", value: indexedCount || 1, color: "#059669" },
            { label: "Needs Review", value: warnCount, color: "#d97706" },
            { label: "Crawl/404 Errors", value: errCount, color: "#dc2626" }
          ],
          prop.healthScore + "%",
          "SEO Health"
        );
      }

      var qBody = document.getElementById("dashTopQueries");
      if (qBody) {
        qBody.innerHTML = prop.queries.slice(0, 5).map(function (q) {
          return "<tr>" +
            '<td class="fw-bold">' + esc(q.query) + "</td>" +
            "<td>" + q.clicks.toLocaleString() + "</td>" +
            "<td>" + q.impressions.toLocaleString() + "</td>" +
            "<td>" + q.ctr + "%</td>" +
            "<td>#" + q.position + "</td>" +
            "</tr>";
        }).join("");
      }

      var oppBox = document.getElementById("dashQuickWins");
      if (oppBox) {
        var opps = prop.pages.filter(function (p) { return p.tier !== "High Performing"; });
        if (!opps.length) opps = prop.pages.slice(0, 2);
        oppBox.innerHTML = opps.slice(0, 3).map(function (p) {
          var badgeCls = p.tier === "Needs CTR Boost" ? "badge-warning" : "badge-danger";
          return '<div style="padding:0.85rem;border:1px solid var(--border);border-radius:10px;margin-bottom:0.75rem">' +
            '<div class="flex-between mb-1">' +
            '<span class="badge ' + badgeCls + '">' + esc(p.tier) + "</span>" +
            '<span class="text-xs text-muted">' + p.impressions.toLocaleString() + " impr · " + p.ctr + "% CTR</span>" +
            "</div>" +
            '<div class="mono truncate-cell" style="margin-bottom:0.35rem;font-weight:600">' + esc(p.url) + "</div>" +
            '<p class="text-sm text-muted" style="margin:0 0 0.65rem">' + esc(p.suggestion) + "</p>" +
            '<div class="flex-center">' +
            '<a class="btn btn-primary btn-sm" href="optimizer.html?url=' + encodeURIComponent(p.url) + '">Optimize Title &amp; Meta</a>' +
            '<a class="btn btn-secondary btn-sm" href="inspector.html?url=' + encodeURIComponent(p.url) + '">Inspect URL</a>' +
            "</div></div>";
        }).join("");
      }
    }

    document.querySelectorAll("[data-range-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-range-btn]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        days = parseInt(btn.getAttribute("data-range-btn"), 10) || 28;
        render();
      });
    });

    document.querySelectorAll("[data-chart-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-chart-mode]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        chartMode = btn.getAttribute("data-chart-mode");
        render();
      });
    });

    var exportBtn = document.getElementById("dashExportBtn");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var prop = global.SearchPulseStore.getActiveProperty();
        global.SearchPulseUI.exportObjectsToCSV(prop.name + "-top-queries.csv", prop.queries);
      });
    }

    document.addEventListener("sp:propertyChanged", render);
    render();
  }

  /* ------------------------------------------------------------------------
     2. PERFORMANCE PAGE (performance.html)
     ------------------------------------------------------------------------ */
  function initPerformance() {
    var qSort = { key: "clicks", dir: -1 };
    var pSort = { key: "impressions", dir: -1 };

    function sortList(arr, sort) {
      return arr.slice().sort(function (a, b) {
        var va = a[sort.key];
        var vb = b[sort.key];
        if (typeof va === "string") return va.localeCompare(vb) * sort.dir;
        return (va - vb) * sort.dir;
      });
    }

    function renderQueries() {
      var prop = global.SearchPulseStore.getActiveProperty();
      var search = (document.getElementById("qSearch").value || "").toLowerCase().trim();
      var device = document.getElementById("qDevice").value;
      var intent = document.getElementById("qIntent").value;

      var filtered = prop.queries.filter(function (q) {
        if (search && q.query.toLowerCase().indexOf(search) === -1) return false;
        if (device !== "All" && q.device !== device) return false;
        if (intent !== "All" && q.intent !== intent) return false;
        return true;
      });

      var sorted = sortList(filtered, qSort);
      var tbody = document.getElementById("queriesTableBody");
      if (!sorted.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-muted">No matching keywords found. Try clearing filters.</td></tr>';
        return;
      }

      tbody.innerHTML = sorted.map(function (q) {
        var ctrCls = q.ctr >= 4 ? "badge-success" : (q.ctr < 2.2 ? "badge-warning" : "badge-neutral");
        return "<tr>" +
          '<td class="fw-bold">' + esc(q.query) + "</td>" +
          '<td><span class="badge badge-neutral">' + esc(q.intent) + "</span></td>" +
          "<td>" + esc(q.device) + "</td>" +
          "<td>" + q.clicks.toLocaleString() + "</td>" +
          "<td>" + q.impressions.toLocaleString() + "</td>" +
          '<td><span class="badge ' + ctrCls + '">' + q.ctr + "%</span></td>" +
          "<td>#" + q.position + "</td>" +
          "</tr>";
      }).join("");
    }

    function renderPages() {
      var prop = global.SearchPulseStore.getActiveProperty();
      var search = (document.getElementById("pSearch").value || "").toLowerCase().trim();
      var tier = document.getElementById("pTier").value;

      var filtered = prop.pages.filter(function (p) {
        if (search && p.url.toLowerCase().indexOf(search) === -1 && p.title.toLowerCase().indexOf(search) === -1) return false;
        if (tier !== "All" && p.tier !== tier) return false;
        return true;
      });

      var sorted = sortList(filtered, pSort);
      var tbody = document.getElementById("pagesTableBody");
      if (!sorted.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-muted">No pages match your current filter.</td></tr>';
        return;
      }

      tbody.innerHTML = sorted.map(function (p) {
        var badgeCls = p.tier === "High Performing" ? "badge-success" : (p.tier === "Needs CTR Boost" ? "badge-warning" : "badge-danger");
        return "<tr>" +
          '<td><div class="truncate-cell fw-bold" title="' + esc(p.title) + '">' + esc(p.title) + '</div><div class="mono text-xs text-muted truncate-cell">' + esc(p.url) + "</div></td>" +
          '<td><span class="badge ' + badgeCls + '">' + esc(p.tier) + "</span></td>" +
          "<td>" + p.clicks.toLocaleString() + "</td>" +
          "<td>" + p.impressions.toLocaleString() + "</td>" +
          "<td>" + p.ctr + "%</td>" +
          "<td>#" + p.position + "</td>" +
          '<td><div class="flex-center">' +
          '<a class="btn btn-secondary btn-sm" href="optimizer.html?url=' + encodeURIComponent(p.url) + '">Optimize</a>' +
          '<a class="btn btn-ghost btn-sm" href="inspector.html?url=' + encodeURIComponent(p.url) + '">Inspect</a>' +
          "</div></td>" +
          "</tr>";
      }).join("");
    }

    function renderSegments() {
      var prop = global.SearchPulseStore.getActiveProperty();
      document.getElementById("devicesTableBody").innerHTML = prop.devices.map(function (d) {
        return "<tr>" +
          '<td class="fw-bold">' + esc(d.device) + "</td>" +
          "<td>" + d.clicks.toLocaleString() + "</td>" +
          "<td>" + d.impressions.toLocaleString() + "</td>" +
          "<td>" + d.ctr + "%</td>" +
          "<td>#" + d.position + "</td>" +
          '<td style="min-width:120px"><div class="flex-center"><div class="progress-track"><div class="progress-fill" style="width:' + d.share + '%"></div></div><span class="text-xs">' + d.share + "%</span></div></td>" +
          "</tr>";
      }).join("");

      document.getElementById("countriesTableBody").innerHTML = prop.countries.map(function (c) {
        return "<tr>" +
          '<td class="fw-bold">' + esc(c.country) + "</td>" +
          "<td>" + c.clicks.toLocaleString() + "</td>" +
          "<td>" + c.impressions.toLocaleString() + "</td>" +
          "<td>" + c.ctr + "%</td>" +
          "<td>#" + c.position + "</td>" +
          "</tr>";
      }).join("");

      var opps = prop.queries.filter(function (q) { return q.position >= 4 && q.position <= 13 && q.ctr < 4.0; });
      var oppList = document.getElementById("strikingDistanceList");
      if (!opps.length) {
        oppList.innerHTML = '<div class="callout success">Great! No severe striking-distance CTR anomalies detected for this property.</div>';
      } else {
        oppList.innerHTML = opps.map(function (q) {
          var targetCtr = q.position <= 5 ? 5.2 : 3.8;
          var estExtraClicks = Math.max(0, Math.round(q.impressions * (targetCtr / 100) - q.clicks));
          return '<div class="card" style="margin-bottom:0.85rem">' +
            '<div class="flex-between mb-1">' +
            '<strong>"' + esc(q.query) + '"</strong>' +
            '<span class="badge badge-success">+' + estExtraClicks.toLocaleString() + " est. monthly clicks</span>" +
            "</div>" +
            '<p class="text-sm text-muted" style="margin:0">Currently ranking <strong>#' + q.position + "</strong> with <strong>" + q.impressions.toLocaleString() + "</strong> impressions at <strong>" + q.ctr + "% CTR</strong>. Raising CTR to " + targetCtr + "% via title/meta testing yields major traffic upside.</p>" +
            "</div>";
        }).join("");
      }
    }

    function renderAll() {
      renderQueries();
      renderPages();
      renderSegments();
    }

    ["qSearch", "qDevice", "qIntent"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", renderQueries);
      document.getElementById(id).addEventListener("change", renderQueries);
    });
    ["pSearch", "pTier"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", renderPages);
      document.getElementById(id).addEventListener("change", renderPages);
    });

    document.querySelectorAll("#queriesTable th.sortable").forEach(function (th) {
      th.addEventListener("click", function () {
        var key = th.getAttribute("data-sort");
        if (qSort.key === key) qSort.dir *= -1;
        else { qSort.key = key; qSort.dir = -1; }
        renderQueries();
      });
    });
    document.querySelectorAll("#pagesTable th.sortable").forEach(function (th) {
      th.addEventListener("click", function () {
        var key = th.getAttribute("data-sort");
        if (pSort.key === key) pSort.dir *= -1;
        else { pSort.key = key; pSort.dir = -1; }
        renderPages();
      });
    });

    document.getElementById("exportQueriesBtn").addEventListener("click", function () {
      var prop = global.SearchPulseStore.getActiveProperty();
      global.SearchPulseUI.exportObjectsToCSV(prop.name + "-queries.csv", prop.queries);
    });
    document.getElementById("exportPagesBtn").addEventListener("click", function () {
      var prop = global.SearchPulseStore.getActiveProperty();
      global.SearchPulseUI.exportObjectsToCSV(prop.name + "-pages.csv", prop.pages);
    });

    document.addEventListener("sp:propertyChanged", renderAll);
    renderAll();
  }

  /* ------------------------------------------------------------------------
     3. TECHNICAL SEO LAB (inspector.html)
     ------------------------------------------------------------------------ */
  function initInspector() {
    var urlInput = document.getElementById("inspectUrlInput");
    var presetSelect = document.getElementById("inspectPresetSelect");
    var resultBox = document.getElementById("inspectResultBox");

    function populatePresets() {
      var prop = global.SearchPulseStore.getActiveProperty();
      presetSelect.innerHTML = prop.pages.map(function (p) {
        return '<option value="' + esc(p.url) + '">' + esc(p.url) + "</option>";
      }).join("") +
        '<option value="https://' + esc(prop.name) + '/admin/dashboard">https://' + esc(prop.name) + '/admin/dashboard (Robots Blocked Test)</option>' +
        '<option value="https://' + esc(prop.name) + '/old-promo-2022">https://' + esc(prop.name) + '/old-promo-2022 (404 Test)</option>';
    }

    function runUrlInspection(targetUrl) {
      var prop = global.SearchPulseStore.getActiveProperty();
      var url = (targetUrl || urlInput.value || "").trim();
      if (!url) {
        toast("Please enter a URL to inspect.");
        return;
      }
      if (!/^https?:\/\//i.test(url)) url = "https://" + url;
      urlInput.value = url;

      var matched = prop.pages.find(function (p) { return p.url === url; });
      var isHttps = url.indexOf("https://") === 0;
      var hasAdmin = /\/(admin|wp-admin|login|checkout)\b/i.test(url);
      var has404Hint = /old-promo|404|deleted/i.test(url);
      var hasParams = /\?(utm_|sort=|variant=|filter=)/i.test(url);
      var isLong = url.length > 95;

      var verdict = "URL is on Google";
      var verdictType = "badge-success";
      var crawlStatus = "Allowed by robots.txt (200 OK)";
      var canonical = url.split("?")[0];
      var inSitemap = "Yes — listed in sitemap.xml";
      var mobileStatus = "Usable on mobile";
      var schemaStatus = "Valid Article / WebPage JSON-LD";
      var steps = [];

      if (matched) {
        verdict = matched.indexed === "Indexed" ? "URL is on Google" : matched.indexed;
        verdictType = matched.indexed === "Indexed" ? "badge-success" : "badge-warning";
        mobileStatus = matched.mobileUsable ? "Usable on mobile (LCP " + matched.lcp + ", CLS " + matched.cls + ")" : "Mobile usability issues flagged (CLS " + matched.cls + ", LCP " + matched.lcp + ")";
        if (matched.issue && matched.issue !== "None") steps.push(matched.issue);
        steps.push(matched.suggestion);
      } else if (hasAdmin) {
        verdict = "Blocked by robots.txt";
        verdictType = "badge-neutral";
        crawlStatus = "Disallowed by /admin/ rule";
        inSitemap = "No (Excluded correctly)";
        steps.push("Intentional crawl block detected. Confirm this utility path should remain unindexed.");
      } else if (has404Hint) {
        verdict = "Not found (404)";
        verdictType = "badge-danger";
        crawlStatus = "HTTP 404 Not Found";
        inSitemap = "Warning: Remove 404 URLs from sitemap.xml";
        steps.push("Implement a 301 redirect to the closest active page if backlinks exist, or return 410 Gone.");
      } else if (hasParams) {
        verdict = "Alternate page with proper canonical tag";
        verdictType = "badge-warning";
        steps.push("Tracking or filter parameters detected. Ensure <link rel='canonical' href='" + canonical + "'> is present.");
      } else {
        steps.push("Verify self-referencing canonical tag matches " + canonical + ".");
        steps.push("Ensure page has >= 1 internal link from a high-authority hub and appears in XML sitemap.");
      }

      if (!isHttps) {
        verdictType = "badge-danger";
        steps.unshift("URL uses HTTP instead of HTTPS. Enforce 301 HTTPS redirect and HSTS.");
      }
      if (isLong) {
        steps.push("URL exceeds 95 characters. Shorter descriptive slugs improve readability in SERPs.");
      }

      resultBox.innerHTML =
        '<div class="card" style="border-left:4px solid var(--primary)">' +
        '<div class="flex-between mb-1">' +
        '<div><div class="text-xs text-muted">INSPECTED URL</div><div class="mono fw-bold" style="word-break:break-all">' + esc(url) + '</div></div>' +
        '<span class="badge ' + verdictType + '">' + esc(verdict) + "</span>" +
        "</div>" +
        '<div class="grid grid-2 mt-2">' +
        '<div><div class="text-xs text-muted">Crawl &amp; HTTP Status</div><div class="fw-bold text-sm">' + esc(crawlStatus) + "</div></div>" +
        '<div><div class="text-xs text-muted">User-Declared Canonical</div><div class="mono text-sm" style="word-break:break-all">' + esc(canonical) + "</div></div>" +
        '<div><div class="text-xs text-muted">Sitemap Discovery</div><div class="fw-bold text-sm">' + esc(inSitemap) + "</div></div>" +
        '<div><div class="text-xs text-muted">Mobile &amp; Core Web Vitals</div><div class="fw-bold text-sm">' + esc(mobileStatus) + "</div></div>" +
        '<div><div class="text-xs text-muted">HTTPS Protocol</div><div class="fw-bold text-sm">' + (isHttps ? "HTTPS Secured" : "Insecure HTTP") + "</div></div>" +
        '<div><div class="text-xs text-muted">Structured Data</div><div class="fw-bold text-sm">' + esc(schemaStatus) + "</div></div>" +
        "</div>" +
        '<div class="mt-2" style="padding-top:0.85rem;border-top:1px solid var(--border)">' +
        '<div class="text-xs text-muted fw-bold mb-1">RECOMMENDED ACTIONS</div>' +
        '<ul style="margin:0;padding-left:1.2rem">' + steps.map(function (s) { return '<li class="text-sm">' + esc(s) + "</li>"; }).join("") + "</ul>" +
        '<div class="mt-2"><a class="btn btn-primary btn-sm" href="optimizer.html?url=' + encodeURIComponent(url) + '">Open in SEO Optimizer</a></div>' +
        "</div></div>";
    }

    function renderCoverage() {
      var prop = global.SearchPulseStore.getActiveProperty();
      var tbody = document.getElementById("coverageTableBody");
      tbody.innerHTML = prop.coverage.map(function (c) {
        var bCls = c.type === "success" ? "badge-success" : (c.type === "warning" ? "badge-warning" : (c.type === "danger" ? "badge-danger" : "badge-neutral"));
        return "<tr>" +
          '<td><span class="badge ' + bCls + '">' + esc(c.status) + "</span></td>" +
          "<td><strong>" + c.count.toLocaleString() + "</strong></td>" +
          '<td class="text-sm text-muted">' + esc(c.action) + "</td>" +
          "</tr>";
      }).join("");
    }

    // Robots.txt Tester
    function testRobots() {
      var rulesText = document.getElementById("robotsTxtInput").value || "";
      var testPath = (document.getElementById("robotsTestPath").value || "/").trim();
      if (testPath.charAt(0) !== "/") testPath = "/" + testPath;

      var lines = rulesText.split(/\r?\n/);
      var activeAgent = "*";
      var bestRule = null;
      lines.forEach(function (raw) {
        var line = raw.split("#")[0].trim();
        if (!line) return;
        var idx = line.indexOf(":");
        if (idx === -1) return;
        var key = line.slice(0, idx).trim().toLowerCase();
        var val = line.slice(idx + 1).trim();
        if (key === "user-agent") {
          activeAgent = val;
        } else if ((activeAgent === "*" || activeAgent.toLowerCase() === "googlebot") && (key === "disallow" || key === "allow") && val) {
          var pattern = val.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
          if (pattern.slice(-1) === "$") pattern = pattern.slice(0, -1) + "$";
          var regex = new RegExp("^" + pattern);
          if (regex.test(testPath)) {
            if (!bestRule || val.length >= bestRule.pattern.length) {
              bestRule = { type: key, pattern: val, agent: activeAgent };
            }
          }
        }
      });

      var out = document.getElementById("robotsTestOutput");
      if (bestRule && bestRule.type === "disallow") {
        out.innerHTML = '<div class="callout warning"><strong>BLOCKED for Googlebot</strong> — Path <code>' + esc(testPath) + '</code> matches <code>Disallow: ' + esc(bestRule.pattern) + "</code> (User-agent: " + esc(bestRule.agent) + ").</div>";
      } else {
        out.innerHTML = '<div class="callout success"><strong>ALLOWED for Googlebot</strong> — Path <code>' + esc(testPath) + "</code> is crawlable" + (bestRule ? " (explicitly matched <code>Allow: " + esc(bestRule.pattern) + "</code>)" : " (no blocking Disallow rule matched)") + ".</div>";
      }
    }

    // Mobile Usability HTML Scanner & Viewport Switcher
    document.querySelectorAll("[data-viewport-width]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-viewport-width]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var w = btn.getAttribute("data-viewport-width");
        var frame = document.getElementById("mobileSimFrame");
        if (frame) frame.style.width = w;
      });
    });

    function runMobileAudit() {
      var html = document.getElementById("mobileHtmlInput").value || "";
      var findings = [];
      var score = 100;

      if (!/<meta[^>]+name=["']viewport["']/i.test(html)) {
        score -= 35;
        findings.push({ ok: false, msg: "Missing <meta name='viewport' content='width=device-width, initial-scale=1'> tag." });
      } else {
        findings.push({ ok: true, msg: "Responsive viewport meta tag detected." });
      }
      if (/width\s*:\s*(9\d{2}|1\d{3,})px/i.test(html)) {
        score -= 25;
        findings.push({ ok: false, msg: "Fixed pixel width >= 900px detected in inline CSS, which causes horizontal scrolling on mobile." });
      } else {
        findings.push({ ok: true, msg: "No oversized fixed-width inline containers detected." });
      }
      if (/font-size\s*:\s*([1-9]|10|11)px/i.test(html)) {
        score -= 15;
        findings.push({ ok: false, msg: "Small font size (<12px) found; mobile text should be at least 14px–16px for legibility." });
      } else {
        findings.push({ ok: true, msg: "Base typography size meets mobile readability guidelines." });
      }
      if (/<img(?![^>]*\balt=)[^>]*>/i.test(html)) {
        score -= 10;
        findings.push({ ok: false, msg: "Image missing alt attribute found." });
      } else {
        findings.push({ ok: true, msg: "Images include descriptive alt attributes." });
      }
      if (/<table/i.test(html) && !/overflow-x/i.test(html)) {
        score -= 10;
        findings.push({ ok: false, msg: "<table> found without overflow-x scroll wrapper; wide tables can break mobile viewports." });
      }

      score = Math.max(0, score);
      var badge = score >= 85 ? "badge-success" : (score >= 60 ? "badge-warning" : "badge-danger");
      document.getElementById("mobileAuditOutput").innerHTML =
        '<div class="flex-between mb-1"><strong>Mobile Usability Score</strong><span class="badge ' + badge + '">' + score + " / 100</span></div>" +
        '<ul style="margin:0;padding-left:1.2rem">' +
        findings.map(function (f) {
          return '<li class="text-sm" style="color:' + (f.ok ? "var(--success)" : "var(--danger)") + '">' + esc(f.msg) + "</li>";
        }).join("") +
        "</ul>";
    }

    populatePresets();
    renderCoverage();
    var initialUrl = getParam("url");
    if (initialUrl) {
      urlInput.value = initialUrl;
    } else if (presetSelect.options.length) {
      urlInput.value = presetSelect.options[0].value;
    }
    runUrlInspection(urlInput.value);
    testRobots();
    runMobileAudit();

    presetSelect.addEventListener("change", function () {
      urlInput.value = presetSelect.value;
      runUrlInspection(presetSelect.value);
    });
    document.getElementById("inspectRunBtn").addEventListener("click", function () { runUrlInspection(); });
    document.getElementById("robotsTestBtn").addEventListener("click", testRobots);
    document.getElementById("mobileScanBtn").addEventListener("click", runMobileAudit);
    document.getElementById("loadFaultyMobileBtn").addEventListener("click", function () {
      document.getElementById("mobileHtmlInput").value =
        '<html><head><title>Legacy Page</title></head>\n<body>\n  <div style="width:1100px;font-size:10px">\n    <img src="banner.jpg">\n    <table><tr><td>Wide Data</td></tr></table>\n  </div>\n</body></html>';
      runMobileAudit();
    });

    document.addEventListener("sp:propertyChanged", function () {
      populatePresets();
      renderCoverage();
      if (presetSelect.options.length) {
        urlInput.value = presetSelect.options[0].value;
        runUrlInspection(urlInput.value);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. SEO OPTIMIZER & REPORT GENERATOR (optimizer.html)
     ------------------------------------------------------------------------ */
  function initOptimizer() {
    var pagePicker = document.getElementById("optPageSelect");
    var titleInput = document.getElementById("optTitle");
    var metaInput = document.getElementById("optMeta");
    var urlInput = document.getElementById("optUrl");
    var kwInput = document.getElementById("optKeyword");
    var serpMode = "desktop";

    function populatePicker() {
      var prop = global.SearchPulseStore.getActiveProperty();
      pagePicker.innerHTML = prop.pages.map(function (p, idx) {
        return '<option value="' + idx + '">' + esc(p.url) + " (" + p.ctr + "% CTR)</option>";
      }).join("");
    }

    function loadPageIdx(idx) {
      var prop = global.SearchPulseStore.getActiveProperty();
      var p = prop.pages[idx] || prop.pages[0];
      if (!p) return;
      titleInput.value = p.title || "";
      metaInput.value = p.metaDescription || "";
      urlInput.value = p.url || "";
      var slugWords = (p.url.split("/").pop() || "seo guide").replace(/[-_]/g, " ");
      kwInput.value = slugWords;
      updateSerp();
    }

    function updateSerp() {
      var title = titleInput.value.trim() || "Untitled Page";
      var meta = metaInput.value.trim() || "Add a compelling meta description between 120 and 155 characters to boost clicks.";
      var url = urlInput.value.trim() || "https://example.com/page";
      var kw = kwInput.value.trim().toLowerCase();

      var previewBox = document.getElementById("serpPreviewCard");
      previewBox.classList.toggle("mobile-mode", serpMode === "mobile");
      document.getElementById("serpCiteUrl").textContent = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
      document.getElementById("serpTitlePreview").textContent = title.length > 62 ? title.slice(0, 59) + "..." : title;
      document.getElementById("serpDescPreview").textContent = meta.length > 160 ? meta.slice(0, 157) + "..." : meta;

      var tLen = title.length;
      var mLen = meta.length;
      document.getElementById("titleCharCount").textContent = tLen + " / 60 chars (~" + Math.round(tLen * 9.4) + "px / 580px)";
      document.getElementById("metaCharCount").textContent = mLen + " / 155 chars";
      document.getElementById("titleBar").style.width = Math.min(100, (tLen / 65) * 100) + "%";
      document.getElementById("titleBar").style.background = (tLen >= 35 && tLen <= 60) ? "var(--success)" : (tLen > 60 ? "var(--danger)" : "var(--warning)");
      document.getElementById("metaBar").style.width = Math.min(100, (mLen / 160) * 100) + "%";
      document.getElementById("metaBar").style.background = (mLen >= 115 && mLen <= 158) ? "var(--success)" : (mLen > 160 ? "var(--danger)" : "var(--warning)");

      var tips = [];
      var score = 0;
      if (tLen >= 35 && tLen <= 60) { score += 30; tips.push({ ok: true, text: "Title length (" + tLen + " chars) fits cleanly without SERP truncation." }); }
      else { tips.push({ ok: false, text: "Aim for 35–60 characters in Title Tag (currently " + tLen + ")." }); }

      if (mLen >= 115 && mLen <= 158) { score += 30; tips.push({ ok: true, text: "Meta description length (" + mLen + " chars) maximizes snippet real estate." }); }
      else { tips.push({ ok: false, text: "Target 115–158 characters for Meta Description (currently " + mLen + ")." }); }

      if (kw && title.toLowerCase().indexOf(kw) !== -1) { score += 20; tips.push({ ok: true, text: "Target keyword appears in Title Tag." }); }
      else if (kw) { tips.push({ ok: false, text: "Include your target keyword '" + kw + "' naturally near the start of the Title." }); }

      if (/\d|guide|checklist|2026|proven|free|template|fix/i.test(title)) { score += 20; tips.push({ ok: true, text: "Title includes specificity / value trigger (numbers, format, or year)." }); }
      else { tips.push({ ok: false, text: "Add a specificity trigger (e.g., '2026 Guide', '7 Fixes', or 'Checklist') to increase CTR." }); }

      document.getElementById("ctrScoreBadge").textContent = "CTR Score: " + score + "/100";
      document.getElementById("ctrTipsList").innerHTML = tips.map(function (t) {
        return '<li class="text-sm" style="color:' + (t.ok ? "var(--success)" : "var(--warning)") + '">' + esc(t.text) + "</li>";
      }).join("");
    }

    document.getElementById("optAutoSuggestBtn").addEventListener("click", function () {
      var kw = kwInput.value.trim() || "SEO Performance";
      var capKw = kw.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      titleInput.value = capKw + ": 7 Proven Fixes & Checklist [2026]";
      metaInput.value = "Learn how to improve " + kw + " with data-backed Search Console workflows, step-by-step technical checks, and real examples.";
      updateSerp();
      toast("Generated high-CTR Title & Meta suggestions!");
    });

    document.querySelectorAll("[data-serp-device]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-serp-device]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        serpMode = btn.getAttribute("data-serp-device");
        updateSerp();
      });
    });

    [titleInput, metaInput, urlInput, kwInput].forEach(function (el) {
      el.addEventListener("input", updateSerp);
    });

    pagePicker.addEventListener("change", function () {
      loadPageIdx(parseInt(pagePicker.value, 10));
    });

    // On-Page Content Analyzer
    function runOnPageAudit() {
      var kw = (document.getElementById("onPageKw").value || "").trim().toLowerCase();
      var title = (document.getElementById("onPageTitle").value || "").trim();
      var h1 = (document.getElementById("onPageH1").value || "").trim();
      var body = (document.getElementById("onPageBody").value || "").trim();

      var plainText = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      var words = plainText ? plainText.split(" ") : [];
      var wordCount = words.length;
      var readMins = Math.max(1, Math.round(wordCount / 200));

      var kwCount = 0;
      if (kw && plainText) {
        var re = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
        var matches = plainText.match(re);
        kwCount = matches ? matches.length : 0;
      }
      var density = wordCount > 0 ? +((kwCount / wordCount) * 100).toFixed(2) : 0;
      var h2Count = (body.match(/<h2|##\s/gi) || []).length;
      var linkCount = (body.match(/<a\s|\[[^\]]+\]\(/gi) || []).length;
      var first100 = words.slice(0, 100).join(" ").toLowerCase();

      var score = 0;
      var checks = [];
      if (wordCount >= 300) { score += 25; checks.push({ ok: true, m: "Healthy content depth (" + wordCount + " words, ~" + readMins + " min read)." }); }
      else { checks.push({ ok: false, m: "Content is thin (" + wordCount + " words). Aim for at least 300–800+ helpful words." }); }

      if (h1.length >= 10) { score += 20; checks.push({ ok: true, m: "Clear H1 heading provided." }); }
      else { checks.push({ ok: false, m: "Add a descriptive primary H1 heading." }); }

      if (h2Count >= 2) { score += 15; checks.push({ ok: true, m: "Structured subheadings detected (" + h2Count + " H2/markdown sections)." }); }
      else { checks.push({ ok: false, m: "Break content into logical H2 subheadings (use <h2> or ##)." }); }

      if (kw) {
        if (title.toLowerCase().indexOf(kw) !== -1 && h1.toLowerCase().indexOf(kw) !== -1) {
          score += 20; checks.push({ ok: true, m: "Primary keyword present in both Title and H1." });
        } else {
          checks.push({ ok: false, m: "Include primary keyword '" + kw + "' in both Title and H1." });
        }
        if (first100.indexOf(kw) !== -1 && density >= 0.4 && density <= 3.0) {
          score += 20; checks.push({ ok: true, m: "Natural keyword placement in opening paragraph (" + density + "% density, " + kwCount + " uses)." });
        } else {
          checks.push({ ok: false, m: "Adjust keyword placement/density (currently " + density + "%). Mention once in the first 100 words without stuffing." });
        }
      } else {
        score += 20;
        checks.push({ ok: true, m: "Enter a target keyword to evaluate semantic alignment & density." });
      }

      document.getElementById("onPageResults").innerHTML =
        '<div class="flex-between mb-2"><strong>On-Page SEO Score</strong><span class="badge ' + (score >= 80 ? "badge-success" : "badge-warning") + '">' + score + " / 100</span></div>" +
        '<div class="grid grid-3 mb-2">' +
        '<div class="kpi-card"><span class="kpi-label">Word Count</span><span class="kpi-value" style="font-size:1.35rem">' + wordCount + "</span></div>" +
        '<div class="kpi-card"><span class="kpi-label">Keyword Density</span><span class="kpi-value" style="font-size:1.35rem">' + density + "%</span></div>" +
        '<div class="kpi-card"><span class="kpi-label">H2s / Links</span><span class="kpi-value" style="font-size:1.35rem">' + h2Count + " / " + linkCount + "</span></div>" +
        "</div>" +
        '<ul style="margin:0;padding-left:1.2rem">' +
        checks.map(function (c) { return '<li class="text-sm" style="color:' + (c.ok ? "var(--success)" : "var(--warning)") + '">' + esc(c.m) + "</li>"; }).join("") +
        "</ul>";
    }

    document.getElementById("runOnPageBtn").addEventListener("click", runOnPageAudit);

    // SEO Report Generator
    function buildReportHtml() {
      var prop = global.SearchPulseStore.getActiveProperty();
      var days = parseInt(document.getElementById("repRange").value, 10) || 28;
      var summary = global.SearchPulseStore.computeSummary(prop, days);
      var author = document.getElementById("repAuthor").value.trim() || "SearchPulse SEO Team";
      var incPerf = document.getElementById("repIncPerf").checked;
      var incPages = document.getElementById("repIncPages").checked;
      var incCov = document.getElementById("repIncCov").checked;

      var html = '<div style="padding:1rem;border:1px solid var(--border);border-radius:12px;background:var(--surface)">' +
        '<div class="flex-between" style="border-bottom:1px solid var(--border);padding-bottom:0.85rem;margin-bottom:1rem">' +
        '<div><div class="text-xs text-muted">SEO PERFORMANCE &amp; AUDIT REPORT</div><h3 style="margin:0.2rem 0">' + esc(prop.name) + '</h3><div class="text-xs text-muted">Prepared by ' + esc(author) + " · Last " + days + " days · Generated " + new Date().toISOString().slice(0, 10) + "</div></div>" +
        '<span class="badge badge-primary">Health Score: ' + prop.healthScore + "%</span>" +
        "</div>";

      if (incPerf) {
        html += '<h4 style="margin:0.75rem 0 0.5rem">1. Search Performance Summary</h4>' +
          '<div class="grid grid-4 mb-2">' +
          '<div class="kpi-card"><span class="kpi-label">Clicks</span><strong>' + summary.clicks.toLocaleString() + "</strong></div>" +
          '<div class="kpi-card"><span class="kpi-label">Impressions</span><strong>' + summary.impressions.toLocaleString() + "</strong></div>" +
          '<div class="kpi-card"><span class="kpi-label">Avg CTR</span><strong>' + summary.ctr + "%</strong></div>" +
          '<div class="kpi-card"><span class="kpi-label">Avg Position</span><strong>#' + summary.position + "</strong></div>" +
          "</div>";
      }

      if (incPages) {
        html += '<h4 style="margin:1rem 0 0.5rem">2. Page Opportunities &amp; Recommendations</h4>' +
          '<ul style="padding-left:1.2rem;margin:0">' +
          prop.pages.map(function (p) {
            return '<li class="text-sm" style="margin-bottom:0.4rem"><strong>' + esc(p.url) + "</strong> (" + p.ctr + "% CTR, #" + p.position + "): " + esc(p.suggestion) + "</li>";
          }).join("") +
          "</ul>";
      }

      if (incCov) {
        html += '<h4 style="margin:1rem 0 0.5rem">3. Indexing &amp; Technical Coverage</h4>' +
          '<ul style="padding-left:1.2rem;margin:0">' +
          prop.coverage.map(function (c) {
            return '<li class="text-sm" style="margin-bottom:0.35rem"><strong>' + esc(c.status) + " (" + c.count + " URLs):</strong> " + esc(c.action) + "</li>";
          }).join("") +
          "</ul>";
      }

      html += "</div>";
      document.getElementById("reportPreviewContainer").innerHTML = html;
      return { prop: prop, summary: summary, html: html };
    }

    document.getElementById("generateReportBtn").addEventListener("click", function () {
      buildReportHtml();
      toast("SEO Report updated.");
    });
    document.getElementById("printReportBtn").addEventListener("click", function () {
      buildReportHtml();
      window.print();
    });
    document.getElementById("downloadReportHtmlBtn").addEventListener("click", function () {
      var res = buildReportHtml();
      var doc = "<!doctype html><html><head><meta charset='utf-8'><title>SEO Report - " + esc(res.prop.name) + "</title><style>body{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1rem;color:#0f172a;line-height:1.5}.grid{display:grid;gap:12px;grid-template-columns:repeat(4,1fr)}.kpi-card{border:1px solid #cbd5e1;border-radius:8px;padding:10px}.kpi-label{display:block;font-size:12px;color:#64748b}.badge{background:#dbeafe;color:#1d4ed8;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700}</style></head><body>" + res.html + "</body></html>";
      global.SearchPulseUI.downloadFile(res.prop.name + "-seo-report.html", doc, "text/html;charset=utf-8");
      toast("Downloaded HTML SEO Report!");
    });
    document.getElementById("downloadReportJsonBtn").addEventListener("click", function () {
      var res = buildReportHtml();
      var payload = JSON.stringify({ property: res.prop.name, generatedAt: new Date().toISOString(), summary: res.summary, pages: res.prop.pages, coverage: res.prop.coverage }, null, 2);
      global.SearchPulseUI.downloadFile(res.prop.name + "-seo-report.json", payload, "application/json;charset=utf-8");
      toast("Downloaded JSON SEO Report!");
    });

    populatePicker();
    var targetParamUrl = getParam("url");
    if (targetParamUrl) {
      var prop = global.SearchPulseStore.getActiveProperty();
      var foundIdx = prop.pages.findIndex(function (p) { return p.url === targetParamUrl; });
      if (foundIdx !== -1) {
        pagePicker.value = String(foundIdx);
        loadPageIdx(foundIdx);
      } else {
        loadPageIdx(0);
        urlInput.value = targetParamUrl;
        updateSerp();
      }
    } else {
      loadPageIdx(0);
    }
    runOnPageAudit();
    buildReportHtml();

    document.addEventListener("sp:propertyChanged", function () {
      populatePicker();
      loadPageIdx(0);
      buildReportHtml();
    });
  }

  /* ------------------------------------------------------------------------
     5. SEO GUIDES PAGE (guides.html)
     ------------------------------------------------------------------------ */
  function initGuides() {
    var guides = global.SearchPulseStore.getGuides();
    var readSet = {};
    try { readSet = JSON.parse(localStorage.getItem("sp_read_guides_v1") || "{}"); } catch (e) {}
    var activeCat = "All";

    function render() {
      var search = (document.getElementById("guideSearch").value || "").toLowerCase().trim();
      var filtered = guides.filter(function (g) {
        if (activeCat !== "All" && g.category !== activeCat) return false;
        if (search && g.title.toLowerCase().indexOf(search) === -1 && g.summary.toLowerCase().indexOf(search) === -1) return false;
        return true;
      });

      var grid = document.getElementById("guidesGrid");
      if (!filtered.length) {
        grid.innerHTML = '<div class="card text-muted">No guides match that search query.</div>';
        return;
      }

      grid.innerHTML = filtered.map(function (g) {
        var isRead = !!readSet[g.id];
        return '<article class="card feature-card">' +
          '<div>' +
          '<div class="flex-between mb-1">' +
          '<span class="badge badge-primary">' + esc(g.category) + "</span>" +
          '<span class="text-xs text-muted">' + esc(g.readTime) + " · " + esc(g.level) + "</span>" +
          "</div>" +
          '<h3 style="margin-top:0.4rem">' + esc(g.title) + "</h3>" +
          '<p class="text-sm text-muted">' + esc(g.summary) + "</p>" +
          "</div>" +
          '<div class="flex-between" style="padding-top:0.75rem;border-top:1px solid var(--border)">' +
          '<span class="text-xs ' + (isRead ? "badge badge-success" : "text-muted") + '">' + (isRead ? "Completed" : g.keyTakeaways.length + " key takeaways") + "</span>" +
          '<button type="button" class="btn btn-primary btn-sm" data-open-guide="' + esc(g.id) + '">Read Guide</button>' +
          "</div></article>";
      }).join("");
    }

    var modal = document.getElementById("guideReaderModal");
    function openGuide(id) {
      var g = guides.find(function (x) { return x.id === id; });
      if (!g) return;
      document.getElementById("guideModalCat").textContent = g.category + " · " + g.readTime;
      document.getElementById("guideModalTitle").textContent = g.title;
      document.getElementById("guideModalBody").innerHTML =
        '<p class="lead" style="font-size:0.98rem;margin-bottom:1rem">' + esc(g.summary) + "</p>" +
        '<div class="callout"><strong>Key Action Takeaways</strong><ul style="margin:0.5rem 0 0;padding-left:1.2rem">' +
        g.keyTakeaways.map(function (k) { return '<li class="text-sm">' + esc(k) + "</li>"; }).join("") +
        "</ul></div>" +
        g.sections.map(function (s) {
          return '<h3 style="margin-top:1.25rem">' + esc(s.heading) + '</h3><p class="text-sm" style="color:var(--text-secondary)">' + esc(s.body) + "</p>";
        }).join("");
      modal.setAttribute("data-current-guide", g.id);
      modal.classList.add("open");
    }

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-open-guide]");
      if (btn) openGuide(btn.getAttribute("data-open-guide"));
    });

    document.getElementById("guideModalClose").addEventListener("click", function () { modal.classList.remove("open"); });
    modal.addEventListener("click", function (e) { if (e.target === modal) modal.classList.remove("open"); });

    document.getElementById("guideMarkReadBtn").addEventListener("click", function () {
      var id = modal.getAttribute("data-current-guide");
      if (!id) return;
      readSet[id] = true;
      try { localStorage.setItem("sp_read_guides_v1", JSON.stringify(readSet)); } catch (err) {}
      modal.classList.remove("open");
      render();
      toast("Marked guide as completed!");
    });

    document.querySelectorAll("[data-guide-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-guide-cat]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        activeCat = btn.getAttribute("data-guide-cat");
        render();
      });
    });
    document.getElementById("guideSearch").addEventListener("input", render);
    render();
  }

  /* ------------------------------------------------------------------------
     6. CONTACT PAGE (contact.html)
     ------------------------------------------------------------------------ */
  function initContact() {
    var form = document.getElementById("contactForm");
    if (!form) return;

    function showFieldErr(id, msg) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = msg || "";
      el.classList.toggle("visible", !!msg);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("cName").value.trim();
      var email = document.getElementById("cEmail").value.trim();
      var topic = document.getElementById("cTopic").value;
      var website = document.getElementById("cWebsite").value.trim();
      var message = document.getElementById("cMessage").value.trim();
      var consent = document.getElementById("cConsent").checked;

      var valid = true;
      if (name.length < 2) { showFieldErr("errName", "Please enter your full name (at least 2 characters)."); valid = false; }
      else showFieldErr("errName", "");

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showFieldErr("errEmail", "Please enter a valid email address."); valid = false; }
      else showFieldErr("errEmail", "");

      if (website && !/^https?:\/\/.+\..+/i.test(website)) { showFieldErr("errWebsite", "Include https:// or http:// for a valid website URL."); valid = false; }
      else showFieldErr("errWebsite", "");

      if (message.length < 15) { showFieldErr("errMessage", "Please enter at least 15 characters describing your inquiry."); valid = false; }
      else showFieldErr("errMessage", "");

      if (!consent) { showFieldErr("errConsent", "Please acknowledge the Privacy Policy before submitting."); valid = false; }
      else showFieldErr("errConsent", "");

      if (!valid) return;

      var ticketId = "SP-" + Math.floor(100000 + Math.random() * 900000);
      var statusBox = document.getElementById("contactSuccessBox");
      statusBox.style.display = "block";
      statusBox.innerHTML =
        '<strong>Inquiry Received — Reference #' + ticketId + "</strong>" +
        '<p class="text-sm" style="margin:0.35rem 0 0">Thank you, ' + esc(name) + ". Your <strong>" + esc(topic) + "</strong> message from <code>" + esc(email) + "</code> has been validated and logged. Our support team responds within 1 business day.</p>";

      form.reset();
      toast("Message submitted (#" + ticketId + ")");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var page = document.body.getAttribute("data-page");
    if (page === "dashboard") initDashboard();
    else if (page === "performance") initPerformance();
    else if (page === "inspector") initInspector();
    else if (page === "optimizer") initOptimizer();
    else if (page === "guides") initGuides();
    else if (page === "contact") initContact();
  });
})(window);
