#!/bin/sh
set -eu
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
clang --target=wasm32 -Oz -nostdlib -c experiments/language.c -o "$tmp"
PATH="$(rustc --print sysroot)/lib/rustlib/x86_64-unknown-linux-gnu/bin:$PATH"
rust-lld -flavor wasm --no-entry --export=code --export=capacity --export=corpus --export=buffer --export=train --export=transduce --export-memory --strip-all "$tmp" -o site/assets/language.wasm
