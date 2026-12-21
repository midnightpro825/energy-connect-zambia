'use strict';

// These routes point to the same comparisons and source links as the full Power Data page.
const powerStripRoutes = ['solar-capacity', 'cec-renewables'];

function powerStripIndex(hash) {
  return Math.max(0, powerStripRoutes.indexOf(hash.split('/')[1]));
}

function powerStrip() {
  const indicators = dataSets.map(([label, title, , values, unit, source], index) => {
    const [previous, current] = values;
    const period = index === 0 ? 'Jun' : 'Jan–Jun';
    const change = (current / previous - 1) * 100;
    const percent = change.toLocaleString('en-GB', {signDisplay:'exceptZero', maximumFractionDigits:1});
    const value = current.toLocaleString('en-GB') + ' ' + unit;
    const max = Math.max(previous, current);
    const name = source === 'cec' ? 'CEC Renewables output' : label;
    const detail = title + ' · ' + period + ' 2025 vs 2026 · ' + references[source][0];
    return `<a class="powerReading" href="#data/${powerStripRoutes[index]}" title="${escapeHTML(detail)}"
      aria-label="${name}, ${period} 2026, ${value}, ${percent}% year on year. View comparison and source.">
      <span class="powerFigures">
        <span class="powerCaption"><b>${name}</b><span>${period} 2026</span></span>
        <span class="powerValue"><strong>${value}</strong><span${change < 0 ? ' class="powerDecline"' : ''}>${percent}% YoY</span></span>
      </span>
      <span class="powerColumns" aria-hidden="true" style="--lag:${index * 130}ms">
        <i style="height:${previous / max * 100}%"></i><i style="height:${current / max * 100}%"></i>
      </span>
    </a>`;
  }).join('');
  return `<section class="powerStrip" aria-label="Power indicators">
    <div class="powerRow">
      <div class="powerHeading">
        <h2><a href="#data"><svg viewBox="0 0 32 24" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" fill="none">
          <path d="M2 13h6l4-10 6 18 5-13 2 5h5" stroke="#bbcde3"/>
          <path d="M2 13h6l4-10 6 18 5-13 2 5h5" stroke="currentColor" pathLength="100" class="powerTrace"/>
        </svg>Power data</a></h2>
        <span class="powerLegend"><span>2025</span><span>2026</span></span>
      </div>
      ${indicators}
    </div>
  </section>`;
}
