// Baixa do OpenStreetMap (via Overpass API) todos os restaurantes e lanchonetes de Guarulhos
// e salva em public/data/places-guarulhos.json. O app calcula "Perto de você" a partir
// desse arquivo, no próprio aparelho: a home não depende do Overpass estar no ar e a
// localização da pessoa nunca sai do navegador.
//
// Uso: npm run update:places
// Dados © colaboradores do OpenStreetMap, licença ODbL (https://www.openstreetmap.org/copyright).

import { writeFile } from 'node:fs/promises';

const MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const QUERY = `
[out:json][timeout:90];
area["name"="Guarulhos"]["boundary"="administrative"]["admin_level"="8"]->.cidade;
nwr["amenity"~"^(restaurant|fast_food)$"]["name"](area.cidade);
out center tags;
`;

const KEEP_TAGS = ['amenity', 'name', 'cuisine', 'addr:street', 'addr:housenumber'];
const OUTPUT = new URL('../public/data/places-guarulhos.json', import.meta.url);

async function fetchFrom(url) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'GruFood/1.0 (projeto de portfolio)',
    },
    body: new URLSearchParams({ data: QUERY }),
    signal: AbortSignal.timeout(120_000),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  // Alguns espelhos respondem 200 com uma página de erro em HTML.
  const json = JSON.parse(text);
  if (!Array.isArray(json.elements) || json.elements.length === 0) {
    throw new Error('resposta sem resultados');
  }
  return json.elements;
}

function compact(element) {
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;
  const tags = Object.fromEntries(
    KEEP_TAGS.filter((key) => element.tags?.[key]).map((key) => [key, element.tags[key]]),
  );
  return {
    type: element.type,
    id: element.id,
    lat: Math.round(lat * 1e6) / 1e6,
    lon: Math.round(lon * 1e6) / 1e6,
    tags,
  };
}

let elements;
for (const mirror of MIRRORS) {
  try {
    console.log(`Consultando ${mirror}...`);
    elements = await fetchFrom(mirror);
    break;
  } catch (error) {
    console.warn(`  falhou: ${error.message}`);
  }
}

if (!elements) {
  console.error('Nenhum servidor do Overpass respondeu. Tente de novo mais tarde.');
  process.exit(1);
}

const data = {
  generatedAt: new Date().toISOString(),
  attribution: '© colaboradores do OpenStreetMap (ODbL)',
  elements: elements.map(compact).sort((a, b) => a.id - b.id),
};

await writeFile(OUTPUT, JSON.stringify(data) + '\n');
console.log(`${data.elements.length} lugares salvos em public/data/places-guarulhos.json`);
