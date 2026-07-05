import { BRAND_GUIDE, BUYING_RULES, LISTINGS, MARKET_CONTEXT } from "./data.js";
import {
  formatCurrency,
  formatMiles,
  pickHighlights,
  rankListings,
  summarizeBrands,
} from "./scoring.js";

const elements = {
  budget: document.querySelector("#budget"),
  budgetValue: document.querySelector("#budgetValue"),
  maxMiles: document.querySelector("#maxMiles"),
  maxMilesValue: document.querySelector("#maxMilesValue"),
  minYear: document.querySelector("#minYear"),
  exactMatches: document.querySelector("#exactMatches"),
  sortBy: document.querySelector("#sortBy"),
  snapshotMeta: document.querySelector("#snapshotMeta"),
  topPicks: document.querySelector("#topPicks"),
  listingGrid: document.querySelector("#listingGrid"),
  listingCount: document.querySelector("#listingCount"),
  brandGrid: document.querySelector("#brandGrid"),
  buyingRules: document.querySelector("#buyingRules"),
  currentConclusion: document.querySelector("#currentConclusion"),
};

function getPrefs() {
  return {
    budget: Number(elements.budget.value),
    maxMiles: Number(elements.maxMiles.value),
    minYear: Number(elements.minYear.value),
    exactMatches: elements.exactMatches.checked,
  };
}

function badge(text, kind = "neutral") {
  return `<span class="badge badge--${kind}">${text}</span>`;
}

function renderMeta() {
  elements.snapshotMeta.innerHTML = `
    ${badge(`Snapshot: ${MARKET_CONTEXT.searchedAt}`, "dark")}
    ${badge(`${MARKET_CONTEXT.radiusMiles} mile radius`, "dark")}
    ${badge(`${formatCurrency(MARKET_CONTEXT.budget)} budget`, "dark")}
    ${badge(`${formatMiles(MARKET_CONTEXT.idealMileage)} ideal miles`, "dark")}
  `;
  elements.currentConclusion.textContent = MARKET_CONTEXT.conclusion;
}

function renderPick({ label, listing, reason }) {
  const guide = BRAND_GUIDE[listing.make];
  return `
    <article class="pick-card">
      <p class="pick-card__label">${label}</p>
      <h3>${listing.year} ${listing.make} ${listing.model}</h3>
      <p class="muted">${listing.trim}</p>
      <div class="metric-row">
        <strong>${formatCurrency(listing.price)}</strong>
        <span>${formatMiles(listing.mileage)}</span>
        <span>${listing.location}</span>
      </div>
      <p>${reason}</p>
      <div class="score-line" aria-label="Overall score ${listing.score.overall}">
        <span style="width: ${listing.score.overall}%"></span>
      </div>
      <p class="small">Score ${listing.score.overall}/100. ${guide.sweetSpot}</p>
      <a class="button button--ghost" href="${listing.sourceUrl}" target="_blank" rel="noreferrer">
        View source
      </a>
    </article>
  `;
}

function renderTopPicks(rankedListings) {
  if (!rankedListings.length) {
    elements.topPicks.innerHTML = `<p class="empty">No listings match the current filters.</p>`;
    return;
  }

  elements.topPicks.innerHTML = pickHighlights(rankedListings).map(renderPick).join("");
}

function renderListing(listing) {
  const score = listing.score;
  const fitBadges = [
    score.underBudget ? badge("Under budget", "good") : badge("Over budget", "warn"),
    score.underMileage ? badge("Under mileage target", "good") : badge("Mileage stretch", "warn"),
    badge(listing.status, listing.status === "Exact match" ? "good" : "neutral"),
    badge(`${listing.confidence} confidence`, "neutral"),
  ].join("");

  return `
    <article class="listing-card">
      <div class="listing-card__header">
        <div>
          <p class="eyebrow">${listing.make} ${listing.model}</p>
          <h3>${listing.year} ${listing.make} ${listing.model}</h3>
          <p class="muted">${listing.trim}</p>
        </div>
        <div class="score-bubble" aria-label="Overall score ${score.overall}">
          ${score.overall}
          <span>/100</span>
        </div>
      </div>
      <div class="badges">${fitBadges}</div>
      <dl class="facts">
        <div><dt>Price</dt><dd>${formatCurrency(listing.price)}</dd></div>
        <div><dt>Miles</dt><dd>${formatMiles(listing.mileage)}</dd></div>
        <div><dt>Location</dt><dd>${listing.location}</dd></div>
        <div><dt>Engine</dt><dd>${listing.engine}</dd></div>
        <div><dt>Drivetrain</dt><dd>${listing.drivetrain}</dd></div>
        <div><dt>Est. remaining life</dt><dd>${formatMiles(score.remainingMiles)}</dd></div>
      </dl>
      <div class="subscores">
        <span>Value ${score.value}</span>
        <span>Reliability ${score.reliability}</span>
        <span>Longevity ${score.longevity}</span>
        <span>${formatCurrency(score.costPerRemaining10k)} / remaining 10k mi</span>
      </div>
      <ul class="notes">
        ${listing.notes.map((note) => `<li>${note}</li>`).join("")}
      </ul>
      <a class="button" href="${listing.sourceUrl}" target="_blank" rel="noreferrer">
        Open listing source
      </a>
    </article>
  `;
}

function renderListings(rankedListings) {
  elements.listingCount.textContent = `${rankedListings.length} shown from ${LISTINGS.length} researched examples`;
  elements.listingGrid.innerHTML =
    rankedListings.map(renderListing).join("") ||
    `<p class="empty">No researched listings meet those filters. Raise mileage, lower minimum year, or disable exact matches.</p>`;
}

function renderBrands(prefs) {
  elements.brandGrid.innerHTML = summarizeBrands(LISTINGS, prefs)
    .map((brand) => {
      const bestListing = brand.best
        ? `${brand.best.year} ${brand.best.model} ${brand.best.trim} (${formatCurrency(brand.best.price)}, ${formatMiles(brand.best.mileage)})`
        : "No listing in this snapshot";

      return `
        <article class="brand-card">
          <div class="brand-card__header">
            <div>
              <p class="eyebrow">${brand.make}</p>
              <h3>${brand.modelFamily}</h3>
            </div>
            <span>${brand.exactMatchCount} exact</span>
          </div>
          <dl class="brand-scores">
            <div><dt>Reliability</dt><dd>${brand.reliability}/10</dd></div>
            <div><dt>Longevity</dt><dd>${brand.longevity}/10</dd></div>
            <div><dt>Availability</dt><dd>${brand.availability}/10</dd></div>
          </dl>
          <p><strong>Sweet spot:</strong> ${brand.sweetSpot}</p>
          <p>${brand.why}</p>
          <p><strong>Watch out:</strong> ${brand.watchOut}</p>
          <p class="small"><strong>Best researched example:</strong> ${bestListing}</p>
        </article>
      `;
    })
    .join("");
}

function renderBuyingRules() {
  elements.buyingRules.innerHTML = BUYING_RULES.map((rule) => `<li>${rule}</li>`).join("");
}

function render() {
  const prefs = getPrefs();
  const rankedListings = rankListings(LISTINGS, prefs, elements.sortBy.value);

  elements.budgetValue.textContent = formatCurrency(prefs.budget);
  elements.maxMilesValue.textContent = formatMiles(prefs.maxMiles);
  renderTopPicks(rankedListings);
  renderListings(rankedListings);
  renderBrands(prefs);
}

function bindEvents() {
  document.querySelector("#filters").addEventListener("input", render);
}

renderMeta();
renderBuyingRules();
bindEvents();
render();
