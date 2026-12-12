# Bench results

`node bench/run_bench.mjs --deterministic --out bench/results/<YYYY-MM-DD>.json` writes one file per run. CI uploads its run as an artifact instead of committing it. Commit a results file only for a release, so the README table can be generated from it.
