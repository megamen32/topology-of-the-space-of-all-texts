#!/bin/bash
# server-100, existing static root. Install entry point last.
set -eu
root="$HOME/apps/babel-walk/site"
base=https://all.bezrabotnyi.com/
bash scripts/fetch-dpp.sh
node scripts/check-stories.mjs
node scripts/check-limits.mjs
files=(assets/{cosmos.mjs,cosmos.css,lab.mjs,limits.mjs,objects.mjs,pool.mjs,presets.mjs,preload.mjs,neural.mjs,stories.mjs,suggestions.mjs,neural-order.json,dpp-2505e7bc.gguf,wllama-2.4.js,wllama-2.4.wasm,dpp-LICENSE.txt,wllama-LICENSE.txt,order2.mjs,letters-demo.json,examples.mjs,examples.css,language.bin,language.wasm,book.mjs,reading.css,hall2.mjs,edition.bin,letters.json,predict.wasm,order.mjs,eternity.css,hall.mjs,proof-film.mjs} v1.html archive.html algorithm.html index.html)
backup=$(mktemp -d "$HOME/apps/babel-release.XXXXXXXX")
mkdir -p "$backup/assets"
put(){ cp "$1" "$2.stage.$$" && mv -f "$2.stage.$$" "$2"; }
for file in "${files[@]}"; do
  if test -f "$root/$file"; then cp "$root/$file" "$backup/$file"; fi
done
rollback(){
  for file in "${files[@]}"; do
    if test -f "$backup/$file"; then put "$backup/$file" "$root/$file"; fi
  done
}
trap rollback ERR
for file in "${files[@]}"; do
  put "site/$file" "$root/$file"
  cmp "site/$file" "$root/$file"
done
curl -fsS --max-time 15 "$base" -o "$backup/readback"
grep -q hall2.mjs "$backup/readback"
timeout 90 python3 scripts/check-examples.py "$base"
timeout 90 python3 scripts/check-scale.py "$base"
timeout 60 python3 scripts/check-presets.py "$base"
timeout 90 python3 scripts/check-book.py "$base"
timeout 125 python3 scripts/check-edition.py "$base"
timeout 125 python3 scripts/check-neural.py "$base"
timeout 165 python3 scripts/check-background.py "$base"
timeout 385 python3 -u scripts/check-stories.py "$base"
trap - ERR
echo "Verified $base"
