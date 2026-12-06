#!/usr/bin/env bash
# Публикация сайта (и Аппа /app-test/) в Yandex Object Storage.
# Использование: ./deploy_yc.sh staging   → бакет citius-site-staging (https://citius-site-staging.website.yandexcloud.net)
#                ./deploy_yc.sh prod      → бакет www.citius-solution.ru (основной сайт после переключения DNS)
# Публикуется ровно то, что закоммичено (HEAD), как на GitHub Pages. Незакоммиченные файлы не уходят.
# Кэш: html, sw.js, manifest, xml, txt — no-cache (браузер всегда сверяется); css/js — 10 минут; картинки, шрифты, видео — сутки.
# Лишние объекты в бакете (удалённые из репозитория файлы) удаляются в конце.
set -uo pipefail
export PATH=$PATH:~/yandex-cloud/bin
case "${1:-}" in
  staging) B=citius-site-staging ;;
  prod)    B=www.citius-solution.ru ;;
  *) echo "укажи: staging или prod"; exit 1 ;;
esac
E=(--profile sitius --endpoint api.cloud.yandex.net:443)
cd "$(dirname "$0")"
D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
git archive HEAD | tar -x -C "$D"
rm -f "$D/CNAME" "$D/.nojekyll" "$D/deploy_yc.sh"
# Сжатие: html, css, js, manifest отдаются уже сжатыми (gzip), как на GitHub Pages; robots, sitemap и файлы подтверждения — без сжатия
Z=$(mktemp -d); trap 'rm -rf "$D" "$Z"' EXIT
(cd "$D" && find . -type f \( -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.webmanifest' -o -name '*.svg' \) ! -name 'google*.html' ! -name 'yandex_*.html' | sed 's#^\./##') | while read -r k; do
  mkdir -p "$Z/$(dirname "$k")"; gzip -9 -n -c "$D/$k" > "$Z/$k"; rm "$D/$k"; done
retry(){ local i; for i in 1 2 3 4 5; do timeout 300 "$@" && return 0; echo "  повтор $i…" >&2; sleep 3; done; return 1; }
up(){ # up <cache-control> <content-type> <ext...>; SRC и ENC задают папку и сжатие
  local cc="$1" ct="$2"; shift 2; local inc=() e; local src="${SRC:-$D}" enc=()
  [ -n "${ENC:-}" ] && enc=(--content-encoding "$ENC")
  for e in "$@"; do inc+=(--include "*.$e"); done
  local n=0; for e in "$@"; do n=$((n+$(find "$src" -type f -name "*.$e" | wc -l))); done
  [ "$n" -eq 0 ] && return 0
  echo "→ $* ($n шт.${ENC:+, $ENC})"
  retry yc storage s3 cp "$src/" "s3://$B/" --recursive --exclude '*' "${inc[@]}" --exclude "sw.js" --exclude "*/sw.js" --cache-control "$cc" --content-type "$ct" "${enc[@]}" --only-show-errors "${E[@]}" || { echo "ОШИБКА загрузки $*"; FAIL=1; }
}
FAIL=0
NC='no-cache'; SH='public, max-age=600'; LG='public, max-age=86400'
up "$LG" 'image/jpeg' jpg jpeg
up "$LG" 'image/webp' webp
up "$LG" 'image/png' png
up "$LG" 'image/x-icon' ico
up "$LG" 'font/ttf' ttf
up "$LG" 'font/woff2' woff2
up "$LG" 'font/woff' woff
up "$LG" 'video/mp4' mp4
up "$LG" 'audio/mpeg' mp3
up "$LG" 'application/pdf' pdf
up "$NC" 'application/json; charset=utf-8' json
up "$NC" 'application/xml; charset=utf-8' xml
up "$NC" 'text/plain; charset=utf-8' txt
up "$NC" 'text/html; charset=utf-8' html   # только файлы подтверждения Google/Яндекса (без сжатия)
SRC=$Z ENC=gzip up "$LG" 'image/svg+xml' svg
SRC=$Z ENC=gzip up "$SH" 'text/css; charset=utf-8' css
SRC=$Z ENC=gzip up "$SH" 'application/javascript; charset=utf-8' js
SRC=$Z ENC=gzip up "$NC" 'application/manifest+json; charset=utf-8' webmanifest
SRC=$Z ENC=gzip up "$NC" 'text/html; charset=utf-8' html
# sw.js — только no-cache, грузится отдельно (в общую js-группу не входит)
find "$Z" -type f -name 'sw.js' | while read -r f; do k=${f#$Z/}; retry yc storage s3 cp "$f" "s3://$B/$k" --cache-control 'no-cache' --content-type 'application/javascript; charset=utf-8' --content-encoding gzip --only-show-errors "${E[@]}" || echo "ОШИБКА $k"; done
# файлы с непредусмотренным расширением
OTHER=$(find "$D" -type f | grep -vE '\.(jpe?g|webp|png|svg|ico|ttf|woff2?|mp4|mp3|pdf|css|js|webmanifest|json|xml|txt|html)$' || true)
[ -n "$OTHER" ] && { echo "ВНИМАНИЕ, не загружены (неизвестный тип):"; echo "$OTHER"; FAIL=1; }
# удалить из бакета то, чего больше нет в репозитории
{ (cd "$D" && find . -type f | sed 's#^\./##'); (cd "$Z" && find . -type f | sed 's#^\./##'); } | sort > "$D/.local"
retry yc storage s3api list-objects --bucket "$B" "${E[@]}" --format json > "$D/.remote.json" || { echo "не удалось получить список объектов"; exit 1; }
python3 - "$D" <<'PY' > "$D/.stale"
import json,sys
d=sys.argv[1]; loc=set(open(d+'/.local').read().split('\n'))-{''}
j=json.load(open(d+'/.remote.json')); objs=j.get('contents') or j.get('Contents') or []
for o in objs:
    k=o.get('key') or o.get('Key')
    if k and k not in loc and not k.startswith('.'): print(k)
PY
grep -vE '^\.(local|remote\.json|stale)$' "$D/.stale" | while read -r k; do echo "удаляю устаревший $k"; retry yc storage s3 rm "s3://$B/$k" "${E[@]}" >/dev/null; done
[ "$FAIL" -eq 0 ] && echo "ГОТОВО: $B, коммит $(git rev-parse --short HEAD)" || { echo "ЗАВЕРШЕНО С ОШИБКАМИ"; exit 1; }
