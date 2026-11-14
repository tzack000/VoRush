#!/usr/bin/env bash
# 按词库批量生成单词发音 m4a（macOS say + afconvert）。
# 用法：bash scripts/gen-audio.sh（在仓库根目录执行）
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT/public/assets/audio/words"
mkdir -p "$OUT_DIR"

# 词库为 TS。id 作文件名；第三个参数是要读出来的说法（多词短语）。
PAIRS=$(python3 - "$ROOT/src/data/words.ts" << 'PY'
import re, sys
text = open(sys.argv[1]).read()
seen = set()
for m in re.finditer(r"w\('([a-z]+)'\s*,\s*'[^']*'(?:\s*,\s*'([^']*)')?\)", text):
    wid, spoken = m.group(1), m.group(2) or m.group(1)
    if wid in seen:
        continue
    seen.add(wid)
    print(f"{wid}\t{spoken}")
PY
)

count=0
total=0
while IFS=$'\t' read -r id spoken; do
  [ -n "$id" ] || continue
  total=$((total + 1))
  if [ ! -f "$OUT_DIR/$id.m4a" ]; then
    say -v Samantha -r 145 -o "/tmp/vorush_word_$id.aiff" "$spoken"
    afconvert -f m4af -d aac "/tmp/vorush_word_$id.aiff" "$OUT_DIR/$id.m4a"
    rm -f "/tmp/vorush_word_$id.aiff"
    count=$((count + 1))
  fi
done <<< "$PAIRS"
echo "done. newly generated: $count, total ids: $total"
