# tests/

Node suites (run in CI, no dependencies):
- `node tests/sync.js`: each shipped `tools/*/index.html` contains its `src/*.js` unchanged (guards drift). Two known exemptions are listed in the file.
- `node tests/robust.js`: `MH.run` never throws, for every tool, on empty or hostile field values.
- `node tests/lab.js`: hand-computed cases for the lab page calculation core.

Browser scripts (manual, need playwright and chrome): `ui_smoke.py`, `backup_roundtrip.py`.

Per-module suites live in `tools/<module>/src/tests.js`.
