#!/bin/bash
set -eu
root=$HOME/apps/babel-walk
backup=$(mktemp -d "$HOME/apps/babel-backend.XXXXXXXX")
if [ ! -d "$root/lib/reader-v2/wasmtime" ];then
  python3 -m pip install --only-binary=:all: --target "$root/lib/reader-v2" 'wasmtime==41.0.0'
fi
PYTHONPATH="$root/lib/reader-v2" python3 scripts/check-pool.py
for file in backend_app.py reader_pool.py;do
  if test -f "$root/experiments/$file";then cp -p "$root/experiments/$file" "$backup";fi
done
recover(){
  cp -p "$backup"/*.py "$root/experiments/"
  sudo -n systemctl restart babel-walk
}
trap recover ERR
for file in reader_pool.py backend_app.py;do
  cp "experiments/$file" "$root/experiments/$file.new"
  mv "$root/experiments/$file.new" "$root/experiments/$file"
done
sudo -n systemctl restart babel-walk
for i in {1..35};do if curl -fs http://127.0.0.1:8090/api/pages/v2/0 >/dev/null;then break;fi;sleep 1;done
node scripts/seed-pool.mjs
curl -fsS http://127.0.0.1:8090/api/qwen/alphabet >/dev/null
trap - ERR
bash scripts/publish-edition.sh
