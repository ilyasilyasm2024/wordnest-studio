"""Drive the Android emulator for app screen recordings (docs/CONTEXT.md → App trailers).

    python3 tools/emu/ui.py list                 texts / content-descs / resource-ids on screen, with centers
    python3 tools/emu/ui.py tap <text|desc|id>   tap the first exact match, else the first containing it
    python3 tools/emu/ui.py xy <x> <y> | type <text> | key <BACK|HOME|…> | swipe x1 y1 x2 y2 [ms] | shot <file.png>
"""
import os, re, subprocess, sys, time

ADB = os.path.expanduser('~/Android/Sdk/platform-tools/adb')
run = lambda *a: subprocess.run([ADB, *a], capture_output=True, text=True).stdout


def nodes():
    run('shell', 'uiautomator', 'dump', '/sdcard/ui.xml')
    out = []
    for m in re.finditer(r'<node ([^>]*)>', run('shell', 'cat', '/sdcard/ui.xml')):
        a = dict(re.findall(r'(\S+?)="([^"]*)"', m.group(1)))
        x1, y1, x2, y2 = map(int, re.findall(r'\d+', a.get('bounds', '[0,0][0,0]')))
        out.append((a.get('text', ''), a.get('content-desc', ''), a.get('resource-id', ''), (x1 + x2) // 2, (y1 + y2) // 2))
    return out


cmd, args = sys.argv[1], sys.argv[2:]
if cmd == 'list':
    for t, d, r, x, y in nodes():
        if t or d or r:
            print(f'{x:4} {y:4} | {t!r} | {d!r} | {r}')
elif cmd == 'tap':
    want = ' '.join(args)
    ns = nodes()
    hit = next((n for n in ns if want in n[:3]), None) or next((n for n in ns if any(want.lower() in s.lower() for s in n[:3] if s)), None)
    if not hit:
        sys.exit(f'not found: {want}')
    run('shell', 'input', 'tap', str(hit[3]), str(hit[4]))
    print('tapped', hit)
elif cmd == 'xy':
    run('shell', 'input', 'tap', *args)
elif cmd == 'type':  # no accents: adb input text is ASCII only
    run('shell', 'input', 'text', ' '.join(args).replace(' ', '%s').replace("'", "\\'"))
elif cmd == 'key':
    run('shell', 'input', 'keyevent', 'KEYCODE_' + args[0])
elif cmd == 'swipe':
    run('shell', 'input', 'swipe', *args)
elif cmd == 'shot':
    open(args[0], 'wb').write(subprocess.run([ADB, 'exec-out', 'screencap', '-p'], capture_output=True).stdout)
time.sleep(0.6)
