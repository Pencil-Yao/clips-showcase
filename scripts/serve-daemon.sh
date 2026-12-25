#!/bin/bash
# serve-daemon.sh - run the showcase in the background so the LAN link stays up.
#
#   npm run serve:daemon     start (writes .serve.pid and .serve.log)
#   npm run serve:stop      stop
#
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
SHOW=$(dirname "$HERE")
PIDFILE="$SHOW/.serve.pid"
LOGFILE="$SHOW/.serve.log"
PORT=${PORT:-5179}

stop() {
  if [ -f "$PIDFILE" ]; then
    pid=$(cat "$PIDFILE")
    if kill -0 "$pid" 2>/dev/null; then kill "$pid"; echo "stopped $pid"; fi
    rm -f "$PIDFILE"
  else
    echo "not running"
  fi
}

case "${1:-start}" in
  stop)
    stop
    ;;
  start)
    if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
      echo "already running: $(cat "$PIDFILE")"
      exit 0
    fi
    cd "$SHOW"
    setsid nohup env PORT="$PORT" node scripts/serve.mjs --built > "$LOGFILE" 2>&1 < /dev/null &
    echo $! > "$PIDFILE"
    sleep 1
    cat "$LOGFILE"
    ;;
  *)
    echo "usage: $0 [start|stop]"
    exit 1
    ;;
esac
