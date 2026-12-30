#!/bin/bash
# server-100, existing static root. Install entry point last.
set -eu
root="$HOME/apps/babel-walk/site"
base=https://all.bezrabotnyi.com/
files=(assets/{edition.bin,letters.json,predict.wasm,order.mjs,eternity.css,hall.mjs,proof-film.mjs} archive.html algorithm.html index.html)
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
grep -q hall.mjs "$backup/readback"
timeout 70 python3 scripts/check-edition.py "$base"
trap - ERR
echo "Verified $base"
