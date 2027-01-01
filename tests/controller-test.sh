#!/bin/sh
set -eu
binary=$1
test_root=${TMPDIR:-/tmp}/onekvm-nps-$$
trap 'rm -rf "$test_root"' EXIT HUP INT TERM
mkdir -p "$test_root/config" "$test_root/data" "$test_root/sockets"
export ONEKVM_EXTENSION_SOCKET="$test_root/sockets"
printf '%s\n' '{"service_enabled":true,"server_addr":"","vkey":"","conn_type":"tcp"}' >"$test_root/config/config.json"
run() { ONEKVM_EXTENSION_CONFIG="$test_root/config" ONEKVM_EXTENSION_DATA="$test_root/data" "$binary" --controller; }
printf '%s' '{"event":"enable","extension_id":"nps","enabled":true}' | run | grep -q '"type":"remove_all"'
printf '%s\n' '{"service_enabled":true,"server_addr":"nps.example.com:8024","vkey":"abc","conn_type":"tls"}' >"$test_root/config/config.json"
printf '%s' '{"event":"enable","extension_id":"nps","enabled":true}' | run | grep -q '"name":"npc"'
printf '%s' '{"event":"disable","extension_id":"nps","enabled":false}' | run | grep -q '"type":"remove_all"'
printf '%s' '{"event":"invoke","extension_id":"nps","enabled":true,"method":"status"}' | run | grep -q '"ready":true'
if ONEKVM_EXTENSION_CONFIG="$test_root/config" "$binary" --health; then
  echo "configured service reported healthy without a client" >&2
  exit 1
fi
mkdir -p "$test_root/bin"
cp "$binary" "$test_root/bin/onekvm-nps-controller"
cat >"$test_root/bin/npc" <<'EOF'
#!/bin/sh
printf '%s\n' "$@" >"$ONEKVM_EXTENSION_DATA/args"
EOF
chmod 0755 "$test_root/bin/npc"
ONEKVM_EXTENSION_CONFIG="$test_root/config" ONEKVM_EXTENSION_DATA="$test_root/data" \
ONEKVM_NPC="$test_root/bin/npc" \
    "$test_root/bin/onekvm-nps-controller" --run
grep -q -- "-config=" "$test_root/data/args"
grep -q 'server_addr=nps.example.com:8024' "$test_root/sockets/generated/npc.conf"
grep -q 'conn_type=tls' "$test_root/sockets/generated/npc.conf"
[ "$(stat -c '%a' "$test_root/sockets/generated/npc.conf")" = 600 ]
[ ! -e "$test_root/data/npc.conf" ]
