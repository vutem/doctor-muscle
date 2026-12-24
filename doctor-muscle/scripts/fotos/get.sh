xargs -P10 -L1 sh -c '[ -s "$1/$2" ] || curl -sfL -m 40 -o "$1/$2" "$3" || echo fail "$2"' _ < /tmp/g.txt
