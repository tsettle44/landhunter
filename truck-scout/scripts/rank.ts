import { LISTINGS } from "../src/data/listings.ts";
import { scoreAll } from "../src/lib/scoring.ts";
import { aggregateByBrand, aggregateByModel } from "../src/lib/analytics.ts";

const scored = scoreAll(LISTINGS).filter(
  (l) => l.price <= 35000 && l.mileage <= 60000 && l.distanceMiles <= 100
);

console.log("=== TOP 8 VALUE LISTINGS (<=$35k, <=60k mi, <=100mi) ===");
for (const l of scored.slice(0, 8)) {
  console.log(
    `${l.valueScore} ${l.grade}  ${l.year} ${l.brand} ${l.model} ${l.trim}  ${l.mileage}mi  $${l.price}  fair$${l.fairPrice}  $${l.costPerRemainingMile.toFixed(2)}/mi  ${l.city}`
  );
}

console.log("\n=== BY BRAND (avg value) ===");
for (const b of aggregateByBrand(scored)) {
  console.log(`${b.avgValueScore}  ${b.brand}  n=${b.count}  avg$${b.avgPrice}  rel${b.avgReliability}  cprm$${b.avgCprm}`);
}

console.log("\n=== BY MODEL (avg value) ===");
for (const m of aggregateByModel(scored)) {
  console.log(`${m.avgValueScore}  ${m.brand} ${m.model}  n=${m.count}  avg$${m.avgPrice}  rel${m.reliability}  200k${m.odds200k}%`);
}
