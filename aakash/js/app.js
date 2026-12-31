/* ==========================================================================
   SearchPulse Analytics - Shared Navigation, Theme, CSV Importer & Utilities
   ========================================================================== */
(function (global) {
  "use strict";

  var THEME_KEY = "sp_theme_v1";

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    var box = document.getElementById("sp-toast-container");
    if (!box) {
      box = document.createElement("div");
      box.id = "sp-toast-container";
      box.className = "toast-container";
      document.body.appendChild(box);
    }
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    var theme = saved || "light";
    document.documentElement.setAttribute("data-theme", theme);
    updateThemeIcons(theme);

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-theme-toggle]");
      if (!btn) return;
      var current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (err) {}
      updateThemeIcons(next);
      showToast("Switched to " + next + " mode");
    });
  }

  function updateThemeIcons(theme) {
    var btns = document.querySelectorAll("[data-theme-toggle]");
    btns.forEach(function (b) {
      b.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      b.setAttribute("title", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      b.innerHTML = theme === "dark"
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    });
  }

  function initMobileMenu() {
    var btn = document.getElementById("mobileMenuBtn");
    var drawer = document.getElementById("mobileDrawer");
    if (!btn || !drawer) return;

    function closeDrawer() {
      drawer.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeDrawer();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeDrawer();
    });
  }

  function initActiveNav() {
    var path = window.location.pathname.split("/").pop() || "index.html";
    if (path === "") path = "index.html";
    document.querySelectorAll(".nav-links a, .mobile-nav-list a").forEach(function (a) {
      var href = (a.getAttribute("href") || "").split("#")[0];
      if (href === path) a.classList.add("active");
    });
  }

  function populatePropertySelectors(onChangeCallback) {
    var selects = document.querySelectorAll("[data-property-select]");
    if (!selects.length || !global.SearchPulseStore) return;

    function sync() {
      var props = global.SearchPulseStore.getAllProperties();
      var activeId = global.SearchPulseStore.getActivePropertyId();
      selects.forEach(function (sel) {
        sel.innerHTML = props.map(function (p) {
          return '<option value="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + (p.isCustom ? " (CSV)" : "") + "</option>";
        }).join("");
        sel.value = activeId;
      });
    }

    sync();

    selects.forEach(function (sel) {
      sel.addEventListener("change", function () {
        global.SearchPulseStore.setActivePropertyId(sel.value);
        sync();
        showToast("Loaded property: " + sel.options[sel.selectedIndex].text);
        if (typeof onChangeCallback === "function") onChangeCallback();
        document.dispatchEvent(new CustomEvent("sp:propertyChanged"));
      });
    });

    document.addEventListener("sp:propertyDataUpdated", sync);
  }

  function ensureCsvModal() {
    if (document.getElementById("spCsvModal")) return;
    var modalHtml =
      '<div class="modal-backdrop" id="spCsvModal" role="dialog" aria-modal="true" aria-labelledby="spCsvModalTitle">' +
      '  <div class="modal">' +
      '    <div class="modal-header">' +
      '      <div>' +
      '        <h2 id="spCsvModalTitle" style="margin:0;font-size:1.25rem">Import Google Search Console CSV</h2>' +
      '        <p class="text-sm text-muted" style="margin:0.2rem 0 0">Processed 100% locally in your browser. Nothing is uploaded to external servers.</p>' +
      '      </div>' +
      '      <button type="button" class="icon-btn" id="spCsvClose" aria-label="Close modal">&times;</button>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="spCsvSiteName">Website / Property Name</label>' +
      '      <input type="text" id="spCsvSiteName" class="input" placeholder="e.g., mywebsite.com" value="my-portfolio-site.com">' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label class="form-label" for="spCsvFile">Upload CSV File (Optional)</label>' +
      '      <input type="file" id="spCsvFile" class="input" accept=".csv,text/csv">' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <div class="flex-between mb-1">' +
      '        <label class="form-label" for="spCsvText" style="margin:0">Or Paste CSV Data</label>' +
      '        <button type="button" class="btn btn-ghost btn-sm" id="spLoadSampleCsv">Load Sample GSC CSV</button>' +
      '      </div>' +
      '      <textarea id="spCsvText" class="textarea mono" rows="6" placeholder="Query,Clicks,Impressions,CTR,Position&#10;seo audit checklist,840,14200,5.92%,3.8"></textarea>' +
      '    </div>' +
      '    <p id="spCsvError" class="form-error"></p>' +
      '    <div class="flex-between mt-2">' +
      '      <button type="button" class="btn btn-secondary btn-sm" id="spResetCsv">Reset Demo Data</button>' +
      '      <div class="flex-center">' +
      '        <button type="button" class="btn btn-ghost" id="spCsvCancel">Cancel</button>' +
      '        <button type="button" class="btn btn-primary" id="spCsvImportBtn">Analyze CSV Data</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var wrap = document.createElement("div");
    wrap.innerHTML = modalHtml;
    document.body.appendChild(wrap.firstChild);

    var modal = document.getElementById("spCsvModal");
    var fileInput = document.getElementById("spCsvFile");
    var textArea = document.getElementById("spCsvText");
    var siteInput = document.getElementById("spCsvSiteName");
    var errEl = document.getElementById("spCsvError");

    function closeModal() {
      modal.classList.remove("open");
      errEl.classList.remove("visible");
    }

    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-open-csv-modal]")) {
        modal.classList.add("open");
      }
    });

    document.getElementById("spCsvClose").addEventListener("click", closeModal);
    document.getElementById("spCsvCancel").addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });

    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        textArea.value = ev.target.result || "";
      };
      reader.readAsText(file);
    });

    document.getElementById("spLoadSampleCsv").addEventListener("click", function () {
      siteInput.value = "gujarat-craft-store.in";
      textArea.value = [
        "Query,Clicks,Impressions,CTR,Position",
        "handcrafted terracotta decor india,1420,24800,5.73%,3.9",
        "brass diya online shopping,980,41200,2.38%,6.4",
        "traditional bandhani saree care guide,640,36900,1.73%,8.2",
        "eco friendly festive gift hamper,1120,19400,5.77%,4.1",
        "ceramic planter pots wholesale,510,29500,1.73%,9.6",
        "wooden wall art living room,870,22100,3.94%,5.3"
      ].join("\n");
      errEl.classList.remove("visible");
    });

    document.getElementById("spCsvImportBtn").addEventListener("click", function () {
      try {
        global.SearchPulseStore.importCSV(textArea.value, siteInput.value.trim() || "Imported Property");
        document.dispatchEvent(new CustomEvent("sp:propertyDataUpdated"));
        document.dispatchEvent(new CustomEvent("sp:propertyChanged"));
        closeModal();
        showToast("GSC CSV imported and analyzed successfully!");
      } catch (err) {
        errEl.textContent = err.message || "Could not parse CSV.";
        errEl.classList.add("visible");
      }
    });

    document.getElementById("spResetCsv").addEventListener("click", function () {
      global.SearchPulseStore.clearCustomCSV();
      document.dispatchEvent(new CustomEvent("sp:propertyDataUpdated"));
      document.dispatchEvent(new CustomEvent("sp:propertyChanged"));
      closeModal();
      showToast("Restored built-in sample Search Console properties.");
    });
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportObjectsToCSV(filename, rows) {
    if (!rows || !rows.length) return;
    var keys = Object.keys(rows[0]);
    var lines = [keys.join(",")];
    rows.forEach(function (row) {
      lines.push(keys.map(function (k) {
        var val = String(row[k] == null ? "" : row[k]).replace(/"/g, '""');
        return '"' + val + '"';
      }).join(","));
    });
    downloadFile(filename, lines.join("\n"), "text/csv;charset=utf-8");
    showToast("Exported " + filename);
  }

  function initTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (tabRoot) {
      var btns = tabRoot.querySelectorAll(".tab-btn");
      btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var targetId = btn.getAttribute("data-tab");
          btns.forEach(function (b) { b.classList.remove("active"); });
          btn.classList.add("active");
          var scope = tabRoot.parentElement || document;
          scope.querySelectorAll(".tab-panel").forEach(function (panel) {
            panel.classList.toggle("active", panel.id === targetId);
          });
        });
      });
    });
  }

  function initAccordions() {
    document.querySelectorAll(".accordion-trigger").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var item = trigger.closest(".accordion-item");
        if (!item) return;
        var isOpen = item.classList.toggle("open");
        trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMobileMenu();
    initActiveNav();
    ensureCsvModal();
    populatePropertySelectors();
    initTabs();
    initAccordions();
  });

  global.SearchPulseUI = {
    escapeHtml: escapeHtml,
    showToast: showToast,
    downloadFile: downloadFile,
    exportObjectsToCSV: exportObjectsToCSV
  };
})(window);
