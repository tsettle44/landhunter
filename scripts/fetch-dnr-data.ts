/**
 * Fetches latest DNR recreation site data from Indiana GIS REST API
 * and writes to src/data/dnr-sites-fetched.json for reference/updates.
 *
 * Run: npm run fetch-data
 */

const DNR_API =
  "https://gisdata.in.gov/server/rest/services/Hosted/DNR_Recreation_Sites_RO/FeatureServer/8/query";

async function fetchDnrSites() {
  const params = new URLSearchParams({
    where: "1=1",
    outFields: "site,category,activities,website",
    returnGeometry: "true",
    outSR: "4326",
    f: "geojson",
    resultRecordCount: "200",
  });

  console.log("Fetching DNR recreation sites from Indiana GIS...");
  const res = await fetch(`${DNR_API}?${params}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);

  const data = await res.json();
  const sites = data.features
    .filter((f: { properties: { category: string } }) =>
      ["FWA", "Forest", "Reservoir", "Park"].includes(f.properties.category)
    )
    .map(
      (f: {
        properties: { site: string; category: string; activities: string; website: string };
        geometry: { coordinates: [number, number] };
      }) => ({
        name: f.properties.site,
        category: f.properties.category,
        lat: f.geometry.coordinates[1],
        lng: f.geometry.coordinates[0],
        activities: f.properties.activities?.split(",").map((a: string) => a.trim()) ?? [],
        website: f.properties.website,
      })
    );

  console.log(`Fetched ${sites.length} DNR sites`);
  console.log(JSON.stringify(sites.slice(0, 5), null, 2));

  const fs = await import("fs/promises");
  await fs.writeFile(
    "src/data/dnr-sites-fetched.json",
    JSON.stringify(sites, null, 2)
  );
  console.log("Written to src/data/dnr-sites-fetched.json");
}

fetchDnrSites().catch(console.error);
