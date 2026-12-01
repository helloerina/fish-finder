import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

const map = new mapboxgl.Map({
  container: "map",
  style: "mapbox://styles/mapbox/outdoors-v12",
  center: [-80.5, 45.0],
  zoom: 5.4,
  attributionControl: true,
});
map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-left");

const sheet = document.getElementById("sheet");
const body = document.getElementById("sheet-body");
let spots = [];
let speciesById = {};

const KIND = {
  "Shoreline Access": "From shore",
  "Enhanced Shoreline Access": "From shore · dock or pier",
  "Boat Launch": "Boat launch",
};
const isShore = (k) => k.includes("Shoreline");

function km(a, b) {
  const p = Math.PI / 180;
  const x = Math.sin(((b[1] - a[1]) * p) / 2) ** 2 +
    Math.cos(a[1] * p) * Math.cos(b[1] * p) * Math.sin(((b[0] - a[0]) * p) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}

function eatLabel(maxMeals) {
  if (maxMeals === 0) return ["Do not eat", "t0"];
  if (maxMeals <= 2) return ["Eat rarely", "t1"];
  if (maxMeals <= 4) return ["Some limits", "t2"];
  return ["Eat freely", "t3"];
}

const yn = (v, yes, no) => (v === "Yes" ? yes : v === "No" ? no : null);

function nearbyFish(coord) {
  const near = spots
    .map((s) => ({ s, d: km(coord, s.geometry.coordinates) }))
    .filter((x) => x.d <= 10)
    .sort((a, b) => a.d - b.d)
    .slice(0, 3);
  const merged = new Map();
  for (const { s } of near) {
    for (const [name, max] of speciesById[s.properties.id] || []) {
      merged.set(name, Math.max(merged.get(name) ?? -1, max));
    }
  }
  return { near, fish: [...merged.entries()].sort((a, b) => a[0].localeCompare(b[0])) };
}

function showAccess(p, coord) {
  const { near, fish } = nearbyFish(coord);
  const facts = [
    yn(p.parking, "🅿️ Parking", "No parking"),
    yn(p.access, "♿ Accessible", "Not wheelchair accessible"),
    yn(p.fee, "💲 Fee", "Free"),
  ].filter(Boolean);
  body.innerHTML = `
    <h2>${p.name || "Unnamed fishing spot"}</h2>
    <span class="kind">${KIND[p.kind] || p.kind}</span>
    ${facts.length ? `<ul class="facts">${facts.map((f) => `<li>${f}</li>`).join("")}</ul>` : ""}
    <h3>Fish tested nearby</h3>
    ${fish.length ? fish.map(([n, m]) => { const [l, c] = eatLabel(m); return `<div class="fish"><span>${n}</span><span class="tag ${c}">${l}</span></div>`; }).join("")
      : `<p class="note">No fish testing within 10 km of this spot.</p>`}
    ${near.length ? `<p class="note">Based on ${near.map((x) => x.s.properties.name).join(", ")}. These are the closest tested waters, not a guarantee of what lives at this exact spot. Catch and release is always okay.</p>` : ""}
    <h3>First trip checklist</h3>
    <ul class="check">
      ${["Fishing licence (if you're 18–64)", "Rod, hooks and bait", "Sunscreen, hat and water", "Life jacket if you're near deep water", "Tell someone where you're going"]
        .map((t) => `<li><label><input type="checkbox" /> ${t}</label></li>`).join("")}
    </ul>
    <p class="note">Access point details are from Ontario open data last checked in 2015 — conditions may have changed.</p>`;
  sheet.hidden = false;
}

function showLake(p) {
  const fish = speciesById[p.id] || [];
  body.innerHTML = `
    <h2>${p.name}</h2>
    ${p.desc ? `<p class="note">${p.desc}</p>` : ""}
    <h3>Fish tested here</h3>
    ${fish.map(([n, max]) => { const [l, c] = eatLabel(max); return `<div class="fish"><span>${n}</span><span class="tag ${c}">${l}</span></div>`; }).join("")}
    <p class="note">From the Guide to Eating Ontario Fish (2026), general population. Catch and release is always okay.</p>`;
  sheet.hidden = false;
}

map.on("load", async () => {
  const [access, spotsGeo, species] = await Promise.all([
    fetch("/data/access.geojson").then((r) => r.json()),
    fetch("/data/spots.geojson").then((r) => r.json()),
    fetch("/data/species.json").then((r) => r.json()),
  ]);
  spots = spotsGeo.features;
  speciesById = species;

  map.addSource("spots", { type: "geojson", data: spotsGeo });
  map.addSource("access", { type: "geojson", data: access, cluster: true, clusterRadius: 40, clusterMaxZoom: 9 });

  map.addLayer({ id: "spots", type: "circle", source: "spots", minzoom: 7,
    paint: { "circle-radius": 5, "circle-color": "#7fb3d5", "circle-stroke-color": "#22305a", "circle-stroke-width": 1.5 } });
  map.addLayer({ id: "clusters", type: "circle", source: "access", filter: ["has", "point_count"],
    paint: { "circle-color": "#22305a", "circle-radius": ["step", ["get", "point_count"], 16, 25, 22, 100, 28] } });
  map.addLayer({ id: "cluster-count", type: "symbol", source: "access", filter: ["has", "point_count"],
    layout: { "text-field": "{point_count_abbreviated}", "text-size": 13 }, paint: { "text-color": "#fff" } });
  map.addLayer({ id: "access", type: "circle", source: "access", filter: ["!", ["has", "point_count"]],
    paint: { "circle-radius": 9,
      "circle-color": ["case", ["in", "Shoreline", ["get", "kind"]], "#e0603a", "#22305a"],
      "circle-stroke-color": "#fff", "circle-stroke-width": 2 } });

  map.on("click", "clusters", (e) => {
    const f = e.features[0];
    map.getSource("access").getClusterExpansionZoom(f.properties.cluster_id, (err, z) => {
      if (!err) map.easeTo({ center: f.geometry.coordinates, zoom: z });
    });
  });
  map.on("click", "access", (e) => {
    const f = e.features[0];
    showAccess(f.properties, f.geometry.coordinates);
    map.easeTo({ center: f.geometry.coordinates, offset: [0, -120] });
  });
  map.on("click", "spots", (e) => showLake(e.features[0].properties));
  for (const l of ["clusters", "access", "spots"]) {
    map.on("mouseenter", l, () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", l, () => (map.getCanvas().style.cursor = ""));
  }
});

document.getElementById("close").onclick = () => (sheet.hidden = true);

document.querySelectorAll(".chip").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((c) => c.classList.remove("on"));
    b.classList.add("on");
    const f = b.dataset.filter;
    const base = ["!", ["has", "point_count"]];
    const rule = f === "all" ? base : ["all", base, f === "Shoreline" ? ["in", "Shoreline", ["get", "kind"]] : ["==", ["get", "kind"], "Boat Launch"]];
    map.setFilter("access", rule);
    sheet.hidden = true;
  })
);

document.getElementById("locate").onclick = () => {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    (pos) => map.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 10 }),
    () => alert("Couldn't get your location. You can still pan and zoom the map.")
  );
};
