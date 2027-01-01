# HTA-BT: project rules

Offline-first web app (PWA) for HTA/BT electrical studies: photo survey, single-line
diagram, calculations, conformity checks, lockout simulation, inspection report.
Plain HTML and classic scripts: no framework, no bundler, no build step.
GitHub Pages serves the app from `main`, so **a push to `main` is a production release**.

UI text and code comments are in French. Keep them so.

## Standing roles

Work on this project in both roles at once:

- **Regulatory inspection engineer** (HTA/BT, earthing, ATEX, lightning): rigorous and
  factual. Never invent a standard or a text. Check that reservations, thresholds and
  ATEX markings are consistent with the risk.
- **Application and UI/UX engineer**: modern mobile interface, high contrast, readable in
  sunlight. Nothing may overlap the Capture button or the progress bars.

ArcSafe identity: green, black and white. In `controle-atex.html`, warm colours are
reserved for the Critique and Majeure criticality badges (`theme-arcsafe.css`).
`controle-atex.html` is named « Bureau de contrôle ». Its look is in `moderne.css`, loaded last:
white menu, green accents, black only for text and titles. The ArcSafe logo comes from
`logo.js` (`window.ARCSAFE`), also used on the report cover and in the PDF.

## 1. Data architecture: JSON first

- Never embed bulky PDFs, full regulatory texts or giant hardcoded tables in UI or
  calculation code.
- Store catalogs, norms, arrêtés, checklists and reference tables as lightweight,
  validated JSON under `data/`.
- Load JSON on demand: lazy loading, or a small lookup helper that returns only the
  entries needed. Do not load all of `data/` at startup.
- Keep files small and split by domain or product family.
- Do not commit the text of a standard. Norms are copyrighted and this app is served
  publicly: store the reference, scope and a short summary in our own words.
- A missing or unreadable data file must give a visible message, never a silent default.

### Existing code

`catalogue.js`, `materiel-plus.js`, `cellules.js`, `base.js` and `modeles.js` hold
reference data in JavaScript and predate these rules. Add new reference data to `data/`,
not to them. Migrate them only when asked, one file at a time, with identical values.

### Mission types (`controle-atex.html`)

New mission types, activities, documents to request and themes to verify go in
`data/procedures/` and `data/regulations/`, read by `parcours.js`. Codes start with `AS_`.
Never rename or remove a code or a point `id`: saved missions refer to them.

## 2. Repository layout

Application files stay at the root. `data/` is the target layout: create each folder
with its first real file, not empty.

| Path | Content |
|---|---|
| `data/catalogs/` | Circuit breakers, contactors, fuses, switchgear, cables, transformers, surge arresters, metering, LOTO |
| `data/norms/morocco-nm/` | Moroccan standards (NM), listed below |
| `data/norms/international/` | UTE/NF C and IEC equivalents, when referenced as context: NF C 15-100, NF C 13-200, NF C 17-100, etc. |
| `data/regulations/` | Local and national arrêtés, decrees, utility grid rules, and their updates (mises à jour) |
| `data/procedures/` | Contrôles périodiques, electrical calculations, paratonnerre/parafoudre, mesures, consignation/verrouillage, ATEX |

Moroccan standards to cover, plus any newer IMANOR update:

- NM 06.1.013 [2023]
- NM 06.1.016 [2008]
- NM 06.1.100 to NM 06.1.106
- NM 06.1.028, NM 06.1.033, NM 06.1.034
- NM EN 61140 [2022]

This list is a work plan, not a verified source. Check each title, edition and status
with IMANOR before marking an entry `verified`.

## 3. Versioning and grounding

Every JSON entry must include all of these fields:

| Field | Rule |
|---|---|
| `id` | Unique and stable; includes the edition. Never reused |
| `domain` | Subject area, e.g. `lv-installations`, `earthing`, `lightning`, `atex` |
| `title` | Official title, as published |
| `issuing_body` | IMANOR, IEC, AFNOR/UTE, ministry, utility, manufacturer |
| `reference_code` | Exact code, e.g. `NM 06.1.013` |
| `edition_or_year` | Edition or year, as a string |
| `effective_date` | `YYYY-MM-DD` |
| `supersedes` | Array of the `id`s it replaces; `[]` if none |
| `status` | `verified`, `draft` or `pending_imanor_check` |
| `scope` | What it covers, in our own words |
| `source_notes` | Where the information comes from: document, page, URL, date checked |

- Keep every field present. Use `null` for an unknown value and say what is missing in
  `source_notes`. Never guess to fill a field.
- `verified` means checked against the source named in `source_notes`, with no unknown
  field. Use `pending_imanor_check` for unconfirmed NM entries, `draft` for other
  unfinished ones.
- Never fabricate clause numbers, dates, limit values or local arrêtés. Model memory is
  not a source.
- Preserve superseded entries. A new edition gets a new entry whose `supersedes` lists
  the old `id`; leave the old entry in place. An entry is superseded when another
  entry lists it.
- Do not present an NF C or IEC rule as a Moroccan requirement unless a verified entry
  establishes it.
- The UI must show when a value comes from an entry that is not `verified`.

### Formulas and tables stay separate

- Formulas live in pure JavaScript modules, without display code (`calculs.js`,
  `selec.js`). Reference values live in `data/`.
- Pass table values to formulas as arguments, and keep the entry `id` with the result so
  a report can cite its source.
- State units in field names or beside the values (`_A`, `_kA`, `_mm2`, `_ohm`).
- An unknown value stays unknown ("?" in the UI). It is never treated as compliant, nor
  as an error.

## 4. Offline cache: update `sw.js` with every served file

`sw.js` lists each served file with its SHA-256 in `F`. If one hash is wrong, the whole
update fails to install and users stay on the old version.

After changing, adding or removing a served file:

1. Update its entry in `F`.
2. Set the suffix of `V` to the first 10 hex characters of the SHA-256 of the `F` object
   literal, exactly as written in `sw.js`.

JSON files the app loads must be in `F` too, otherwise they are unavailable offline.
Everything in `F` is downloaded at install, which is one more reason to keep data small.
`CLAUDE.md`, `README.md` and `sw.js` itself do not go in `F`.

## 5. User data

- Studies and photos stay on the device. Never add a network call that sends them out.
- Do not rename the storage keys listed at the top of `stockage.js`, nor the IndexedDB
  databases: they hold users' existing work.

## 6. Git workflow

- Keep changes scoped: one subject per commit, no unrelated reformatting.
- Work on a branch. Push to `main` only when the user explicitly confirms that push.
- Before committing, run these from the repository root.

JSON syntax (also check the required fields of section 3):

```bash
find . -name '*.json' -not -path './.git/*' -print0 | xargs -0 -r -n1 python3 -m json.tool >/dev/null && echo "JSON OK"
```

JavaScript syntax:

```bash
for f in *.js; do node --check "$f" || echo "FAILED: $f"; done
```

Offline cache hashes:

```bash
python3 - <<'PY'
import hashlib, json, re
sha = lambda b: hashlib.sha256(b).hexdigest()
s = open('sw.js', encoding='utf-8').read()
raw = re.search(r'F=(\{.*?\})', s).group(1)
bad = [f for f, h in json.loads(raw).items() if sha(open(f, 'rb').read()) != h]
v = re.search(r"arcsafe-htabt-([0-9a-f]+)", s).group(1)
print('Wrong hashes:', bad or 'none', '| V:', 'OK' if v == sha(raw.encode())[:10] else 'WRONG')
PY
```

There is no automated test suite. For a UI change, open the app in a browser and check
the affected screen; say plainly what was not tested.
