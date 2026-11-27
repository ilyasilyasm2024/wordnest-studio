#!/usr/bin/env bash
# Screen recording on the emulator: tools/emu/rec.sh start <name> … tools/emu/rec.sh stop <name> → out/emu/<name>.mp4
# (screenrecord breaks when the screen turns off: start it after waking the phone)
ADB=~/Android/Sdk/platform-tools/adb
D="$(dirname "$0")/../../out/emu"; mkdir -p "$D"
if [ "$1" = start ]; then
  $ADB shell "screenrecord --bit-rate 12000000 /sdcard/$2.mp4" >/dev/null 2>&1 &
  sleep 1
else
  $ADB shell pkill -INT screenrecord; sleep 2
  $ADB pull /sdcard/$2.mp4 "$D/$2.mp4" >/dev/null && echo "saved $D/$2.mp4"
fi
