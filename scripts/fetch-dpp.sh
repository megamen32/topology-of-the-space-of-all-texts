#!/bin/bash
set -eu
file=site/assets/dpp-2505e7bc.gguf
digest=2505e7bccf27dbdee1398f76ec574977258e195cc8a13f5fe460c85a6a57760d
verify(){ echo "$digest  $1" | sha256sum --check --status; }
if test -f "$file" && verify "$file"; then exit 0; fi
tmp=$(mktemp "$file.XXXXXXXX")
trap 'rm -f "$tmp"' EXIT
curl -fLSs --max-time 420 'https://huggingface.co/dikiyplayerpig/dpp-gpt-V2.25-base-260m/resolve/e6e328a8e09df613615a590402ff88e3eefe6c0d/dpp-gptV2.25-Pro-260m-Base-Q4_K_M.gguf' -o "$tmp"
verify "$tmp"
mv "$tmp" "$file"
