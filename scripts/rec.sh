#!/usr/bin/env bash
# usage: rec.sh start [ref-id] [url] | stop | checkpoint | status
set -euo pipefail
cd "$(dirname "$0")/.."
dir=recordings pid="$dir/recorder.pid" log="$dir/recorder.log"
mkdir -p "$dir"
alive() { [[ -f $pid ]] && kill -0 "$(cat "$pid")" 2>/dev/null; }

case "${1:-status}" in
  start)
    alive && { echo "already running (pid $(cat "$pid"))"; tail -4 "$log"; exit 0; }
    ref=${2:-lenovobrute-rec} url=${3:-https://pcsupport.lenovo.com/us/en/warranty-lookup}
    nohup bun scripts/record.ts "$ref" "$url" >"$log" 2>&1 &
    echo $! >"$pid"; disown
    for _ in $(seq 1 30); do grep -q "recording to:\|rror" "$log" && break; sleep 1; done
    cat "$log"; alive || { echo "recorder failed to start"; exit 1; } ;;
  checkpoint)
    alive || { echo "not running"; exit 1; }
    kill -USR1 "$(cat "$pid")"; sleep 3; tail -2 "$log" ;;
  stop)
    alive || { echo "not running"; exit 0; }
    kill -TERM "$(cat "$pid")"
    for _ in $(seq 1 30); do alive || break; sleep 1; done
    rm -f "$pid"; tail -3 "$log" ;;
  status)
    alive && echo "running (pid $(cat "$pid"))" || echo "not running"
    [[ -f $log ]] && tail -4 "$log"; ls -lt "$dir" | head -6 ;;
  *) echo "usage: $0 start [ref-id] [url] | stop | checkpoint | status"; exit 2 ;;
esac
