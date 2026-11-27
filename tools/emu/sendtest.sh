#!/usr/bin/env bash
# Open WordNest, press "Envoyer un test" in Réglages → Notifications de mots, close the dialog.
ADB=~/Android/Sdk/platform-tools/adb
UI="python3 $(dirname "$0")/ui.py"
$ADB shell monkey -p com.ilyasqb.wordnest -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 2.5
$UI tap tab-settings >/dev/null; sleep 1
for i in 1 2 3 4 5 6; do
  $UI list | grep -q "| word-notif-test$" && break
  $UI list | grep -q "section-word-notifications$" && ! $UI list | grep -q "word-notif-on" && $UI tap section-word-notifications >/dev/null
  $UI swipe 540 1500 540 900 300
done
$UI tap word-notif-test >/dev/null; sleep 1; $UI tap OK >/dev/null
