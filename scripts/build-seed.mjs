#!/usr/bin/env node
/**
 * Gera data/wc2026.json e supabase/seed.sql a partir dos JSONs de pesquisa
 * (fixtures e resultados reais da Copa 2026 coletados de fontes públicas).
 *
 * Uso: node scripts/build-seed.mjs <dir-com-jsons>
 * Espera arquivos: groups-a-f.json, groups-g-l.json, knockout.json
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const inputDir = process.argv[2];
if (!inputDir) {
  console.error("uso: node scripts/build-seed.mjs <dir-com-jsons>");
  process.exit(1);
}

// fuso das cidades-sede em junho/julho de 2026 (com DST onde aplicável)
const CITY_OFFSET = {
  "mexico city": -6,
  guadalajara: -6,
  zapopan: -6,
  monterrey: -6,
  guadalupe: -6,
  "los angeles": -7,
  inglewood: -7,
  "santa clara": -7,
  "san francisco": -7,
  seattle: -7,
  vancouver: -7,
  houston: -5,
  arlington: -5,
  dallas: -5,
  "kansas city": -5,
  "east rutherford": -4,
  "new york": -4,
  philadelphia: -4,
  boston: -4,
  foxborough: -4,
  atlanta: -4,
  miami: -4,
  "miami gardens": -4,
  toronto: -4,
};

const warnings = [];

function toUTC(date, timeLocal, city) {
  const offset = CITY_OFFSET[city.toLowerCase()];
  if (offset === undefined) {
    warnings.push(`cidade sem fuso mapeado: ${city}`);
    return `${date}T18:00:00Z`;
  }
  let time = timeLocal;
  if (!time) {
    warnings.push(`sem horário para jogo em ${city} ${date} — usando 15:00 local`);
    time = "15:00";
  }
  const [y, mo, d] = date.split("-").map(Number);
  const [h, m] = time.split(":").map(Number);
  const utc = new Date(Date.UTC(y, mo - 1, d, h - offset, m));
  return utc.toISOString().replace(".000Z", "Z");
}

function clean(s) {
  if (typeof s !== "string") return s;
  return s
    .replace(/&amp;/g, "&")
    .replace(/^GEHA Field at /, "") // consistência entre fontes
    .trim();
}

function translatePlaceholder(name) {
  const w = name.match(/^Winner Match (\d+)$/i);
  if (w) return `Vencedor do jogo ${w[1]}`;
  const l = name.match(/^Loser Match (\d+)$/i);
  if (l) return `Perdedor do jogo ${l[1]}`;
  return name;
}

function load(file) {
  return JSON.parse(readFileSync(join(inputDir, file), "utf8"));
}

const groupRows = [...load("groups-a-f.json"), ...load("groups-g-l.json")];
const koRows = load("knockout.json");

const matches = [];

for (const r of groupRows) {
  const city = clean(r.city);
  const finished = r.home_score !== null && r.away_score !== null;
  if (!finished) warnings.push(`grupo ${r.group} jogo ${r.match}: sem placar (fica aguardando resultado)`);
  matches.push({
    id: r.match,
    stage: "GROUP",
    group: r.group,
    kickoffAt: toUTC(r.date, r.time_local, city),
    stadium: clean(r.stadium),
    city,
    home: clean(r.home),
    away: clean(r.away),
    homeCode: r.home_code,
    awayCode: r.away_code,
    status: finished ? "finished" : "scheduled",
    homeScore: r.home_score,
    awayScore: r.away_score,
    pens: null,
  });
}

for (const r of koRows) {
  const city = clean(r.city);
  matches.push({
    id: r.match,
    stage: r.round,
    group: null,
    kickoffAt: toUTC(r.date, r.time_local, city),
    stadium: clean(r.stadium),
    city,
    home: translatePlaceholder(clean(r.home)),
    away: translatePlaceholder(clean(r.away)),
    homeCode: r.home_code,
    awayCode: r.away_code,
    status: r.status,
    homeScore: r.home_score,
    awayScore: r.away_score,
    pens: r.pens ?? null,
  });
}

matches.sort((a, b) => a.kickoffAt.localeCompare(b.kickoffAt) || a.id - b.id);

// validações
const ids = new Set(matches.map((m) => m.id));
if (ids.size !== matches.length) throw new Error("ids duplicados no seed");
if (matches.length !== 104) warnings.push(`esperava 104 jogos, gerei ${matches.length}`);
for (const m of matches) {
  if (m.status === "finished" && (m.homeScore === null || m.awayScore === null)) {
    throw new Error(`jogo ${m.id} finished sem placar`);
  }
}

writeFileSync(join(root, "data", "wc2026.json"), JSON.stringify(matches, null, 2));

// seed.sql
const esc = (s) => (s === null || s === undefined ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const num = (n) => (n === null || n === undefined ? "null" : n);
const lines = matches.map(
  (m) =>
    `(${m.id}, '${m.stage}', ${esc(m.group)}, '${m.kickoffAt}', ${esc(m.stadium)}, ${esc(
      m.city
    )}, ${esc(m.home)}, ${esc(m.away)}, ${esc(m.homeCode)}, ${esc(m.awayCode)}, '${m.status}', ${num(
      m.homeScore
    )}, ${num(m.awayScore)}, ${esc(m.pens)})`
);
const sql = `-- Copa 2026 — seed com os 104 jogos reais (gerado por scripts/build-seed.mjs)
-- Fonte: fixtures/resultados públicos coletados em 2026-07-05.
insert into public.matches
  (id, stage, group_name, kickoff_at, stadium, city, home, away, home_code, away_code, status, home_score, away_score, pens)
values
${lines.join(",\n")}
on conflict (id) do update set
  stage = excluded.stage,
  group_name = excluded.group_name,
  kickoff_at = excluded.kickoff_at,
  stadium = excluded.stadium,
  city = excluded.city,
  home = excluded.home,
  away = excluded.away,
  home_code = excluded.home_code,
  away_code = excluded.away_code,
  status = excluded.status,
  home_score = excluded.home_score,
  away_score = excluded.away_score,
  pens = excluded.pens;
`;
mkdirSync(join(root, "supabase"), { recursive: true });
writeFileSync(join(root, "supabase", "seed.sql"), sql);

const byStatus = matches.reduce((a, m) => ((a[m.status] = (a[m.status] ?? 0) + 1), a), {});
console.log(`✔ ${matches.length} jogos —`, byStatus);
if (warnings.length) {
  console.log("avisos:");
  for (const w of warnings) console.log("  -", w);
}
