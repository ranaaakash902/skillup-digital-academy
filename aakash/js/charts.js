/* ==========================================================================
   SearchPulse Analytics - Zero-Dependency Interactive SVG Chart Engine
   ========================================================================== */
(function (global) {
  "use strict";

  function formatCompact(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return String(n);
  }

  function renderPerformanceChart(container, series, mode) {
    if (!container || !series || series.length === 0) return;

    var isRates = mode === "rates";
    var m1Key = isRates ? "ctr" : "clicks";
    var m2Key = isRates ? "position" : "impressions";
    var m1Label = isRates ? "CTR (%)" : "Total Clicks";
    var m2Label = isRates ? "Avg Position" : "Total Impressions";
    var c1 = "#2563eb";
    var c2 = isRates ? "#d97706" : "#4f46e5";

    var width = 760;
    var height = 270;
    var pad = { top: 20, right: 56, bottom: 34, left: 54 };
    var cw = width - pad.left - pad.right;
    var ch = height - pad.top - pad.bottom;

    var vals1 = series.map(function (d) { return d[m1Key]; });
    var vals2 = series.map(function (d) { return d[m2Key]; });
    var max1 = Math.max.apply(null, vals1) * 1.15 || 1;
    var min1 = 0;
    var max2 = Math.max.apply(null, vals2) * 1.15 || 1;
    var min2 = 0;

    function xAt(i) {
      return pad.left + (series.length === 1 ? cw / 2 : (i / (series.length - 1)) * cw);
    }
    function y1At(v) {
      return pad.top + ch - ((v - min1) / (max1 - min1)) * ch;
    }
    function y2At(v) {
      if (isRates) {
        // Invert position so rank #1 is higher visually
        var pMax = Math.max(20, max2);
        return pad.top + ((v - 1) / Math.max(1, pMax - 1)) * ch;
      }
      return pad.top + ch - ((v - min2) / (max2 - min2)) * ch;
    }

    var path1 = "";
    var area1 = "";
    var path2 = "";
    series.forEach(function (d, i) {
      var x = xAt(i).toFixed(1);
      var y1 = y1At(d[m1Key]).toFixed(1);
      var y2 = y2At(d[m2Key]).toFixed(1);
      path1 += (i === 0 ? "M" : "L") + x + "," + y1;
      path2 += (i === 0 ? "M" : "L") + x + "," + y2;
      if (i === 0) area1 = "M" + x + "," + (pad.top + ch) + " L" + x + "," + y1;
      else area1 += " L" + x + "," + y1;
      if (i === series.length - 1) area1 += " L" + x + "," + (pad.top + ch) + " Z";
    });

    var gridSvg = "";
    for (var g = 0; g <= 4; g++) {
      var gy = pad.top + (g / 4) * ch;
      var tickVal1 = max1 * (1 - g / 4);
      var tickText1 = isRates ? tickVal1.toFixed(1) + "%" : formatCompact(Math.round(tickVal1));
      var tickVal2 = isRates ? (1 + (g / 4) * (Math.max(20, max2) - 1)).toFixed(1) : formatCompact(Math.round(max2 * (1 - g / 4)));
      gridSvg += '<line x1="' + pad.left + '" y1="' + gy + '" x2="' + (width - pad.right) + '" y2="' + gy + '" stroke="var(--border)" stroke-dasharray="3,3"/>';
      gridSvg += '<text x="' + (pad.left - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="var(--text-muted)">' + tickText1 + '</text>';
      gridSvg += '<text x="' + (width - pad.right + 8) + '" y="' + (gy + 4) + '" text-anchor="start" font-size="11" fill="var(--text-muted)">' + tickText2 + '</text>';
    }

    var step = Math.max(1, Math.floor(series.length / 6));
    var xTicks = "";
    for (var t = 0; t < series.length; t += step) {
      xTicks += '<text x="' + xAt(t).toFixed(1) + '" y="' + (height - 10) + '" text-anchor="middle" font-size="11" fill="var(--text-muted)">' + series[t].label + '</text>';
    }

    var hitCircles = series.map(function (d, i) {
      return '<circle class="chart-hit" data-idx="' + i + '" cx="' + xAt(i).toFixed(1) + '" cy="' + y1At(d[m1Key]).toFixed(1) + '" r="10" fill="transparent" style="cursor:pointer"/>';
    }).join("");

    container.innerHTML =
      '<div class="chart-box">' +
      '<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" height="auto" role="img" aria-label="Search Console Performance Trend Chart">' +
      '<defs><linearGradient id="spAreaGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + c1 + '" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="' + c1 + '" stop-opacity="0.01"/>' +
      '</linearGradient></defs>' +
      gridSvg + xTicks +
      '<path d="' + area1 + '" fill="url(#spAreaGrad)"/>' +
      '<path d="' + path2 + '" fill="none" stroke="' + c2 + '" stroke-width="2.2" stroke-dasharray="5,4" stroke-linecap="round"/>' +
      '<path d="' + path1 + '" fill="none" stroke="' + c1 + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<line id="spHoverLine" x1="0" y1="' + pad.top + '" x2="0" y2="' + (pad.top + ch) + '" stroke="var(--border-strong)" stroke-width="1.2" opacity="0"/>' +
      '<circle id="spDot1" cx="0" cy="0" r="4.5" fill="' + c1 + '" stroke="#fff" stroke-width="1.5" opacity="0"/>' +
      '<circle id="spDot2" cx="0" cy="0" r="4.5" fill="' + c2 + '" stroke="#fff" stroke-width="1.5" opacity="0"/>' +
      hitCircles +
      '</svg>' +
      '<div class="chart-tooltip"></div>' +
      '</div>' +
      '<div class="chart-legend">' +
      '<span class="legend-item"><span class="legend-dot" style="background:' + c1 + '"></span>' + m1Label + '</span>' +
      '<span class="legend-item"><span class="legend-dot" style="background:' + c2 + '"></span>' + m2Label + (isRates ? ' (higher = better rank)' : '') + '</span>' +
      '</div>';

    var svg = container.querySelector("svg");
    var tooltip = container.querySelector(".chart-tooltip");
    var hLine = container.querySelector("#spHoverLine");
    var dot1 = container.querySelector("#spDot1");
    var dot2 = container.querySelector("#spDot2");

    svg.addEventListener("mousemove", function (e) {
      var target = e.target;
      if (!target || !target.classList || !target.classList.contains("chart-hit")) {
        return;
      }
      var idx = parseInt(target.getAttribute("data-idx"), 10);
      var d = series[idx];
      if (!d) return;
      var cx = xAt(idx);
      var cy1 = y1At(d[m1Key]);
      var cy2 = y2At(d[m2Key]);

      hLine.setAttribute("x1", cx);
      hLine.setAttribute("x2", cx);
      hLine.setAttribute("opacity", "1");
      dot1.setAttribute("cx", cx);
      dot1.setAttribute("cy", cy1);
      dot1.setAttribute("opacity", "1");
      dot2.setAttribute("cx", cx);
      dot2.setAttribute("cy", cy2);
      dot2.setAttribute("opacity", "1");

      tooltip.innerHTML =
        '<strong>' + d.date + '</strong><br>' +
        m1Label + ': <b>' + (isRates ? d[m1Key] + '%' : d[m1Key].toLocaleString()) + '</b><br>' +
        m2Label + ': <b>' + (isRates ? '#' + d[m2Key] : d[m2Key].toLocaleString()) + '</b>';

      var rect = container.getBoundingClientRect();
      var left = e.clientX - rect.left + 12;
      if (left > rect.width - 170) left = e.clientX - rect.left - 165;
      tooltip.style.left = Math.max(8, left) + "px";
      tooltip.style.top = Math.max(8, e.clientY - rect.top - 52) + "px";
      tooltip.style.opacity = "1";
    });

    svg.addEventListener("mouseleave", function () {
      hLine.setAttribute("opacity", "0");
      dot1.setAttribute("opacity", "0");
      dot2.setAttribute("opacity", "0");
      tooltip.style.opacity = "0";
    });
  }

  function renderDonutChart(container, segments, centerText, centerSub) {
    if (!container || !segments || !segments.length) return;
    var total = segments.reduce(function (acc, s) { return acc + s.value; }, 0) || 1;
    var size = 176;
    var stroke = 20;
    var r = (size - stroke) / 2;
    var circ = 2 * Math.PI * r;
    var offset = 0;

    var circles = segments.map(function (s) {
      var dash = (s.value / total) * circ;
      var el = '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="' + stroke + '" stroke-dasharray="' + dash.toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + (size / 2) + ' ' + (size / 2) + ')"/>';
      offset += dash;
      return el;
    }).join("");

    var legend = segments.map(function (s) {
      return '<div class="flex-between text-sm" style="margin-bottom:0.35rem">' +
        '<span class="legend-item"><span class="legend-dot" style="background:' + s.color + '"></span>' + s.label + '</span>' +
        '<strong>' + s.value.toLocaleString() + '</strong>' +
        '</div>';
    }).join("");

    container.innerHTML =
      '<div style="display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap">' +
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" style="flex-shrink:0">' +
      circles +
      '<text x="50%" y="48%" text-anchor="middle" font-size="24" font-weight="800" fill="var(--text)">' + centerText + '</text>' +
      '<text x="50%" y="63%" text-anchor="middle" font-size="11" fill="var(--text-muted)">' + (centerSub || "") + '</text>' +
      '</svg>' +
      '<div style="flex:1;min-width:170px">' + legend + '</div>' +
      '</div>';
  }

  global.SearchPulseCharts = {
    renderPerformanceChart: renderPerformanceChart,
    renderDonutChart: renderDonutChart,
    formatCompact: formatCompact
  };
})(window);
