"""Audio + timeline for one episode: the Remotion composition only plays what this writes.

    .venv/bin/python tools/voices.py episodes/a1-01-de-en.json

Writes public/audio/<id>/:
  mix.wav        voices (with a small room) + the English card words + soft music (ducked under the voices),
                 mono 48 kHz, compressed and normalized to -14 LUFS
  timeline.json  the episode script plus, per shot, start / lineAt / lineEnd / cue / enAt / enEnd / stop
                 (seconds) and the time of each word of the text; the total duration; and a mouth-opening
                 value (0..1) per frame for each character, from Azure visemes (or the loudness).
and public/audio/sfx/<name>.wav: the synth sound effects, plus public/audio/sfx-kenney/ with Kenney's CC0
recordings in place of some of them (the default; tools/get-kenney.sh downloads them; "sound": "synth" in
the script uses only the synth ones). The music is a kids-show loop (marimba, bass, shaker, claps);
"music": "plucks" plays the old simple plucks. Remotion plays them at the frame where the
thing happens (src/stage/sound.tsx), so they stay in sync with the picture.

Speech is cached in .cache/voices/ (key = voice settings + text), so changing one line only
re-synthesizes that line. Voice options per character (a shot can override them with "voice"):
  Azure ("engine": "azure", key and region from .env): voice (e.g. de-DE-GiselaNeural), style
    (only voices that list it), rate / prosodyPitch (SSML values like "+10%")
  Piper (no longer used for episodes): model (.onnx in voices/), length (slower > 1)
  both: pitch (resample: higher and faster), cartoon (higher pitch at the same speed),
    tempo (faster at the same pitch, e.g. 1.15), maxPause (seconds: longer silences inside a line
    are cut down to it, for snappy cartoon timing).
Voices that give no word timings (MAI) get them from Azure speech-to-text, so subtitles, "at" and
"interrupt" follow the speech; MAI clips are also listened to and remade when they skip words.
"""
import glob
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import wave
from xml.sax.saxutils import escape

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_env():
    path = os.path.join(ROOT, '.env')
    if os.path.exists(path):
        for row in open(path, encoding='utf-8'):
            row = row.strip()
            if row and not row.startswith('#') and '=' in row:
                k, v = row.split('=', 1)
                os.environ.setdefault(k.strip(), v.strip())


load_env()
FPS, SR = 30, 48000
CACHE = os.path.join(ROOT, '.cache', 'voices')
os.makedirs(CACHE, exist_ok=True)

script_path = sys.argv[1]
EP = json.load(open(script_path, encoding='utf-8'))
EP_ID = os.path.splitext(os.path.basename(script_path))[0]
OUT = os.path.join(ROOT, 'public', 'audio', EP_ID)
SFX_DIR = os.path.join(ROOT, 'public', 'audio', 'sfx')
os.makedirs(OUT, exist_ok=True)
os.makedirs(SFX_DIR, exist_ok=True)

_loaded = {}


def azure_tts(v, text, path):
    """Writes Azure neural speech (48 kHz mono WAV) to `path`, and its word and viseme
    timings (seconds in that WAV) to the .json next to it."""
    import azure.cognitiveservices.speech as sdk
    key, region = os.environ.get('AZURE_SPEECH_KEY'), os.environ.get('AZURE_SPEECH_REGION')
    if not key or not region:
        sys.exit('AZURE_SPEECH_KEY / AZURE_SPEECH_REGION missing in .env')
    lang = '-'.join(v['voice'].split('-')[:2])
    body = escape(text)
    if v.get('rate') or v.get('prosodyPitch'):
        body = f"<prosody rate='{v.get('rate', '0%')}' pitch='{v.get('prosodyPitch', '0%')}'>{body}</prosody>"
    if v.get('style'):
        body = f"<mstts:express-as style='{v['style']}'>{body}</mstts:express-as>"
    ssml = (f"<speak version='1.0' xml:lang='{lang}' xmlns='http://www.w3.org/2001/10/synthesis' "
            f"xmlns:mstts='http://www.w3.org/2001/mstts'><voice name='{v['voice']}'>{body}</voice></speak>")
    cfg = sdk.SpeechConfig(subscription=key, region=region)
    cfg.set_speech_synthesis_output_format(sdk.SpeechSynthesisOutputFormat.Riff48Khz16BitMonoPcm)
    for attempt in range(5):  # the free tier allows ~20 requests per minute
        syn = sdk.SpeechSynthesizer(speech_config=cfg, audio_config=None)
        words, visemes = [], []
        syn.synthesis_word_boundary.connect(lambda e: e.boundary_type == sdk.SpeechSynthesisBoundaryType.Word and words.append(
            [e.text, e.audio_offset / 1e7, e.duration.total_seconds()]))
        syn.viseme_received.connect(lambda e: visemes.append([e.viseme_id, e.audio_offset / 1e7]))
        res = syn.speak_ssml_async(ssml).get()
        if res.reason == sdk.ResultReason.SynthesizingAudioCompleted:
            break
        details = res.cancellation_details.error_details or ''
        if attempt == 4 or not any(s in details for s in ('429', 'Timeout', 'timeout', 'Connection')):
            sys.exit(f'Azure TTS failed for {v["voice"]}: {details[:200]}')
        import time
        time.sleep(15 if '429' in details else 3)  # rate limit / slow server: try again
    json.dump({'words': words, 'visemes': visemes}, open(path.replace('.wav', '.json'), 'w', encoding='utf-8'))
    with open(path + '.part', 'wb') as f:  # never leave a half-written clip in the cache
        f.write(res.audio_data)
    os.replace(path + '.part', path)


def stt_words(path, lang):
    """Word timings [[text, t0, duration]] (seconds) of the speech in the WAV at `path`, by Azure speech-to-text."""
    import azure.cognitiveservices.speech as sdk
    cfg = sdk.SpeechConfig(subscription=os.environ['AZURE_SPEECH_KEY'], region=os.environ['AZURE_SPEECH_REGION'])
    cfg.speech_recognition_language = lang
    cfg.request_word_level_timestamps()
    cfg.output_format = sdk.OutputFormat.Detailed
    rec = sdk.SpeechRecognizer(speech_config=cfg, audio_config=sdk.audio.AudioConfig(filename=path))
    words, done = [], []
    rec.recognized.connect(lambda e: words.extend(
        [[w['Word'], w['Offset'] / 1e7, w['Duration'] / 1e7] for w in (json.loads(e.result.json).get('NBest') or [{}])[0].get('Words', [])]))
    rec.session_stopped.connect(lambda e: done.append(1))
    rec.canceled.connect(lambda e: done.append(1))
    rec.start_continuous_recognition()
    import time
    t0 = time.time()
    while not done and time.time() - t0 < 30:  # the session sometimes never reports its end
        time.sleep(0.1)
    rec.stop_continuous_recognition()
    return words


def listen_check(v, text, path):
    """MAI voices sometimes skip half a line (same text: 2.5 s one time, 7.7 s the next). Speech-to-text
    listens to the clip; when much of the text is missing it is made again (up to 4 tries, the best is kept)."""
    mark = path.replace('.wav', '.checked')
    if os.path.exists(mark):
        return
    lang = '-'.join(v['voice'].split('-')[:2])
    letters = lambda s: len(re.sub(r'[^\w]', '', s))
    # elongated words ("Neeesty") count once per letter run
    want = letters(re.sub(r'(\w)\1+', r'\1', text))
    best = None
    tpath = path.replace('.wav', '-try.wav')
    for attempt in range(4):
        clip = path
        if attempt:
            azure_tts(v, text, tpath)
            clip = tpath
        heard = stt_words(clip, lang)
        score = letters(''.join(w[0] for w in heard)) / max(1, want)
        print(f'  listen check {text[:40]!r}: {score:.0%} heard', flush=True)
        if best is None or score > best[0]:
            best = (score, heard)
            if attempt:
                os.replace(tpath, path)
                os.replace(tpath.replace('.wav', '.json'), path.replace('.wav', '.json'))
                for old in glob.glob(path.replace('.wav', '-c*.wav')):  # cartoon / tempo versions of the old clip
                    os.remove(old)
        if score >= 0.7:
            break
    for f in (tpath, tpath.replace('.wav', '.json')):
        if os.path.exists(f):
            os.remove(f)
    json.dump(best[1], open(path.replace('.wav', '.stt.json'), 'w', encoding='utf-8'))
    open(mark, 'w').write(f'{best[0]:.2f}')


def synth(who, text, extra=None):
    """Speech for `text` by voice `who` as float32 at SR (cached on disk), with the timings of its
    words [[text, t0, t1]] and visemes [[id, t]] in seconds (empty when the engine gives none)."""
    v = dict(EP['voices'][who], **(extra or {}))
    post = ('cartoon', 'tempo', 'maxPause', 'pitch', 'align')  # applied here after synthesis: changing them costs no new TTS call
    key = hashlib.sha1(json.dumps([{k: x for k, x in v.items() if k not in post}, text, 48]).encode()).hexdigest()[:16]
    path = os.path.join(CACHE, f'{key}.wav')
    azure = v.get('engine') == 'azure'
    if azure and not (os.path.exists(path) and os.path.exists(path.replace('.wav', '.json'))):
        azure_tts(v, text, path)
    if ':MAI-' in v.get('voice', ''):
        listen_check(v, text, path)
    elif not os.path.exists(path):
        from piper import PiperVoice
        from piper.config import SynthesisConfig
        if v['model'] not in _loaded:
            _loaded[v['model']] = PiperVoice.load(os.path.join(ROOT, 'voices', v['model']))
        with wave.open(path, 'wb') as w:
            _loaded[v['model']].synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=v.get('length', 1.0)))
    meta = json.load(open(path.replace('.wav', '.json'))) if azure else {'words': [], 'visemes': []}
    if azure and not meta['words']:  # no timings from the engine (MAI): speech-to-text finds them
        spath = path.replace('.wav', '.stt.json')
        if not os.path.exists(spath):
            json.dump(stt_words(path, '-'.join(v['voice'].split('-')[:2])), open(spath, 'w', encoding='utf-8'))
        meta = dict(meta, words=json.load(open(spath)))
    tempo = v.get('tempo', 1.0)
    if v.get('cartoon') or tempo != 1:  # higher, cartoon-like voice (cartoon) and / or faster (tempo), same timings / tempo
        c = v.get('cartoon', 1)
        cpath = path.replace('.wav', f"-c{c}-t{tempo}.wav")
        if not os.path.exists(cpath):
            with wave.open(path) as w0:
                r0 = w0.getframerate()
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-af',
                            f'asetrate={int(r0 * c)},aresample={r0},atempo={tempo / c:.4f}', cpath], check=True)
        path = cpath
    with wave.open(path) as w:
        rate = w.getframerate()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    cut = 0
    if azure:  # Azure pads each clip with ~0.15 s before and ~0.9 s after the speech
        loud = np.where(np.abs(data) > 0.02)[0]
        if len(loud):
            cut = max(0, loud[0] - int(0.03 * rate))
            data = data[cut:loud[-1] + int(0.08 * rate)]
    # long silences inside the line (MAI voices pause a lot on "…"): keep only maxPause of each
    cuts = []  # (where in the trimmed clip, how many samples removed)
    if v.get('maxPause'):
        hop = int(0.01 * rate)
        quiet = [np.abs(data[i:i + hop]).max() < 0.02 for i in range(0, len(data), hop)]
        keep_n, out, run = int(v['maxPause'] * rate), [], 0
        for j, q in enumerate(quiet + [False]):
            if q:
                run += 1
                continue
            if run * hop > keep_n:
                a = (j - run) * hop + keep_n // 2
                cuts.append((a, run * hop - keep_n))
            run = 0
        pos = 0
        for a, n_ in cuts:
            out.append(data[pos:a])
            pos = a + n_
        data = np.concatenate(out + [data[pos:]])
    speed = v.get('pitch', 1.0)

    def shift(s):
        k = s * rate / tempo - cut
        k -= sum(min(n_, max(0, k - a)) for a, n_ in cuts)
        return max(0.0, k / rate / speed)
    words = [[w, shift(t0), shift(t0 + d)] for w, t0, d in meta['words']]
    visemes = [[i, shift(t)] for i, t in meta['visemes']]
    step = rate / SR * speed
    return np.interp(np.arange(0, len(data) - 1, step), np.arange(len(data)), data).astype(np.float32), words, visemes


def as_list(v):
    return [] if not v else [v] if isinstance(v, str) else v


def norm(s):
    return re.sub(r'[^\w]', '', s.lower())


def align(text, words, dur):
    """[t0, t1] (seconds from the line start) for each space-separated token of `text`, matched
    to the engine's word timings; tokens it cannot match share the time around them."""
    tokens = text.split(' ')  # like the subtitles: a no-break space (French « », ! ?) keeps tokens together
    out = [None] * len(tokens)
    j = 0
    for i, tok in enumerate(tokens):
        nt = norm(tok)
        if not nt:
            continue
        for k in range(j, min(j + 4, len(words))):
            if norm(words[k][0]) and nt.startswith(norm(words[k][0])):
                t0, t1, got = words[k][1], words[k][2], norm(words[k][0])
                k2 = k + 1
                while k2 < len(words) and got != nt and nt.startswith(got + norm(words[k2][0])):
                    got += norm(words[k2][0])
                    t1 = words[k2][2]
                    k2 += 1
                out[i], j = [t0, t1], k2
                break
    if not any(out):  # no timings (Piper, MAI voices): spread the words over the line by length
        total = sum(len(t) + 1 for t in tokens)
        acc = 0
        for i, tok in enumerate(tokens):
            out[i] = [dur * acc / total, dur * (acc + len(tok)) / total]
            acc += len(tok) + 1
        return out
    for i in range(len(out)):
        if out[i] is None:
            prev = next((out[k][1] for k in range(i - 1, -1, -1) if out[k]), 0.0)
            nxt = next((out[k][0] for k in range(i + 1, len(out)) if out[k]), dur)
            out[i] = [prev, max(prev, nxt)]
    return out


def word_time(sh, tm, word):
    """Start (absolute seconds) of the first token of the line that contains `word`."""
    for tok, (t0, _) in zip(sh['text'].split(' '), tm['words']):
        if norm(word) and norm(word) in norm(tok):
            return t0
    sys.exit(f'{EP_ID}: "at"/"interrupt" word {word!r} not found in: {sh["text"]}')


def listeners_react(sh, prev_moods):
    """True when a bird other than the speaker acts, reacts or changes mood in this shot."""
    others = lambda d: {k: v for k, v in (d or {}).items() if k != sh['speaker']}
    moods = others(sh.get('moods'))
    return bool(others(sh.get('act')) or others(sh.get('react')) or any(prev_moods.get(k, 'neutral') != m for k, m in moods.items()))


# ——— timeline ———
shots, t = [], 0.4
moods = {}
for sh in EP['shots']:
    line, words, visemes = synth(sh['speaker'], sh['text'], sh.get('voice'))
    if sh.get('interrupt') and shots:  # cut the previous line short and jump in
        psh, ptm, pline, pen, pvis = shots[-1]
        cut_at = (ptm['lineEnd'] - sh['interrupt'] if isinstance(sh['interrupt'], (int, float))
                  else ptm['words'][[i for i, tok in enumerate(psh['text'].split(' ')) if norm(sh['interrupt']) in norm(tok)][0]][1])
        keep = max(1, int((cut_at - ptm['lineAt']) * SR))
        pline = pline[:keep] * np.minimum(1, (keep - np.arange(min(keep, len(pline)))) / (0.04 * SR))
        ptm['lineEnd'] = ptm['stop'] = ptm['lineAt'] + len(pline) / SR
        ptm['cue'] = min(ptm['cue'], ptm['stop'])
        ptm['words'] = [[min(a, ptm['lineEnd']), min(b, ptm['lineEnd'])] for a, b in ptm['words']]
        shots[-1] = (psh, ptm, pline, pen, [x for x in pvis if x[1] < len(pline) / SR])
        t = ptm['stop']
    lead = 0.0 if sh.get('interrupt') else 0.25 if 'dun' in as_list(sh.get('sfx')) else 0.1
    tm = dict(start=t, lineAt=t + lead + sh.get('pause', 0))
    tm['lineEnd'] = tm['lineAt'] + len(line) / SR
    tm['words'] = [[tm['lineAt'] + a, tm['lineAt'] + b] for a, b in align(sh['text'], words, len(line) / SR)]
    # the others react after the line (or at the word given in "at"), and the shot holds a beat for it
    reacting = listeners_react(sh, moods)
    at = sh.get('at')
    tm['cue'] = (tm['lineAt'] + at if isinstance(at, (int, float)) else word_time(sh, tm, at) if at
                 else tm['lineEnd'] + 0.12)
    stop = tm['lineEnd']
    en = None
    if sh.get('say_en'):
        en, _, _ = synth('en', sh['say_en'])
        tm['enAt'] = stop + 0.25
        tm['enEnd'] = tm['enAt'] + len(en) / SR
        stop = tm['enEnd']
    beat = sh.get('beat', 0.6 if reacting and not at else 0)
    tm['stop'] = max(stop + (1.6 if sh.get('end') else 0.75 if sh.get('exit') else 0.35), tm['cue'] + beat)
    t = tm['stop']
    moods.update(sh.get('moods') or {})
    shots.append((sh, tm, line, en, visemes))
TOTAL = t + 0.3
N = int(math.ceil(TOTAL * FPS))

# ——— audio: voices, the English card words, soft music ———
n = int(TOTAL * SR) + SR
voice_tracks = {}
mix = np.zeros(n, np.float32)


def place(track, audio, at, gain=1.0):
    i = int(at * SR)
    track[i:i + len(audio)] += gain * audio[:max(0, len(track) - i)]


tt = np.arange(n) / SR
for sh, tm, line, en, _ in shots:
    place(voice_tracks.setdefault(sh['speaker'], np.zeros(n, np.float32)), line, tm['lineAt'])
    if en is not None:
        place(mix, en, tm['enAt'])
# a small room around the voices (short, soft reverb tail), so they don't sound cut out of silence
k = np.arange(int(0.35 * SR)) / SR
room = np.random.default_rng(7).standard_normal(len(k)).astype(np.float32) * np.exp(-k * 14)
room = np.convolve(room, np.ones(24) / 24, mode='same')  # darker tail
room = room / np.abs(room).sum() * 2.2
for tr in voice_tracks.values():
    m = 1 << int(np.ceil(np.log2(n + len(room))))  # FFT convolution: np.convolve is far too slow at 48 kHz
    mix += tr + 0.1 * np.fft.irfft(np.fft.rfft(tr, m) * np.fft.rfft(room, m), m)[:n].astype(np.float32)

music = np.zeros(n, np.float32)


def marimba_loop():
    """A light kids-show loop at 112 bpm: marimba melody over C–G–Am–F, round bass, shaker, soft claps."""
    beat = 60 / 112
    rng = np.random.default_rng(3)
    prog = [(261.63, [0, 4, 7]), (196.0, [0, 4, 7]), (220.0, [0, 3, 7]), (174.61, [0, 4, 7])]
    k = np.arange(int(0.6 * SR)) / SR

    def mallet(f, g):  # wooden bar: fundamental + 4th harmonic that dies fast
        return g * (np.sin(2 * np.pi * f * k) + 0.35 * np.sin(2 * np.pi * 4 * f * k) * np.exp(-k * 45)) * np.exp(-k * 7)
    kb = np.arange(int(0.5 * SR)) / SR
    shaker = np.random.default_rng(5).standard_normal(int(0.06 * SR)).astype(np.float32)
    shaker = (shaker - np.convolve(shaker, np.ones(6) / 6, mode='same')) * np.exp(-np.arange(len(shaker)) / SR * 60)
    clap = np.random.default_rng(6).standard_normal(int(0.12 * SR)).astype(np.float32)
    clap = np.convolve(clap, np.ones(3) / 3, mode='same') * np.exp(-np.arange(len(clap)) / SR * 35)
    out = np.zeros(n, np.float32)
    bars = int(TOTAL / (4 * beat)) + 1
    motif = [rng.choice([0, 1, 2, 3, 4, -1], p=[.25, .2, .2, .15, .1, .1]) for _ in range(8)]
    for bar in range(bars):
        root, iv = prog[bar % 4]
        t0 = bar * 4 * beat
        scale = [root * 2 ** (i / 12) for i in iv] + [root * 2, root * 2 * 2 ** (iv[1] / 12)]
        for e in range(8):  # eighth notes: the same little motif every bar, on the chord of the bar
            m = motif[e] if bar % 8 < 6 else rng.choice([0, 2, 4, -1])
            if m >= 0:
                place(out, mallet(scale[m] * 2, 0.05 if e % 2 == 0 else 0.035), t0 + e * beat / 2)
            place(out, (0.012 if e % 2 else 0.02) * shaker, t0 + e * beat / 2)
        for b in (0, 2):
            place(out, (0.09 * np.tanh(1.5 * np.sin(2 * np.pi * root / 2 * kb)) * np.exp(-kb * 4)).astype(np.float32), t0 + b * beat)
        for b in (1, 3):
            place(out, 0.04 * clap, t0 + b * beat)
    return out


chords = [[261.63, 329.63, 392.0], [293.66, 349.23, 440.0], [246.94, 329.63, 392.0], [261.63, 329.63, 392.0]]
step = 0.3
for b in range(int(TOTAL / step) + 1 if EP.get('music') == 'plucks' else 0):  # bouncy plucks, a little playful
    notes = chords[(b // 8) % 4]
    k = np.arange(int(0.28 * SR)) / SR
    f0 = notes[[0, 2, 1, 2][b % 4]] * 2
    place(music, 0.05 * np.sin(2 * np.pi * f0 * k) * np.exp(-k * 9), b * step)
    if b % 2 == 0:
        place(music, 0.05 * np.sin(2 * np.pi * notes[0] / 2 * k) * np.exp(-k * 5), b * step)
if EP.get('music') != 'plucks':
    music = marimba_loop()
speech = sum(voice_tracks.values())
win = int(0.2 * SR)  # moving average of the speech loudness (a running sum, fast at 48 kHz)
cs = np.concatenate([[0], np.cumsum(np.abs(speech))])
env = (cs[np.clip(np.arange(n) + win // 2, 0, n)] - cs[np.clip(np.arange(n) - win // 2, 0, n)]) / win
music *= (1 - 0.6 * np.clip(env * 12, 0, 1)) * np.minimum(1, np.minimum(tt / 1.0, (TOTAL - tt) / 1.5).clip(0))
mix = mix + music
mix = mix / max(1e-6, np.abs(mix).max()) * 0.9


def write_wav(path, audio):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())


write_wav(os.path.join(OUT, 'mix.wav'), mix)
# gentle compression and -14 LUFS (what TikTok / Reels / Shorts play at)
tmp = os.path.join(OUT, 'mix-raw.wav')
os.replace(os.path.join(OUT, 'mix.wav'), tmp)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af',
                'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=9',
                '-ar', str(SR), os.path.join(OUT, 'mix.wav')], check=True)
os.remove(tmp)


# ——— sound effects (played by Remotion, see src/stage/sound.tsx) ———
def tone(dur, freq, decay, gain):
    """A sine whose frequency follows freq(k) (k = time in s), with an exponential fade."""
    k = np.arange(int(dur * SR)) / SR
    return (gain * np.sin(2 * np.pi * np.cumsum(freq(k)) / SR) * np.exp(-k * decay)).astype(np.float32)


def noise(dur, smooth, gain, shape):
    k = np.arange(int(dur * SR)) / SR
    x = np.random.default_rng(1).standard_normal(len(k)).astype(np.float32)
    return gain * np.convolve(x, np.ones(smooth) / smooth, mode='same') * shape(k)


def dun():
    out = np.zeros(int(0.47 * SR), np.float32)
    for j, f0 in enumerate((110, 92)):
        d = tone(0.35, lambda k: f0 + 0 * k, 6, 0.8)
        out[int(j * 0.12 * SR):][:len(d)] += d
    return out


SFX = {
    'dun': dun,
    'whoosh': lambda: noise(0.4, 30, 1.0, lambda k: np.sin(np.pi * k / 0.4)),
    'boing': lambda: tone(0.45, lambda k: 180 + 260 * np.abs(np.sin(k * 40)) * np.exp(-k * 4), 5, 0.8),
    'pop': lambda: tone(0.12, lambda k: 500 + 3000 * k, 30, 0.8),
    'ding': lambda: tone(0.8, lambda k: 1320 + 0 * k, 5, 0.55) + tone(0.8, lambda k: 1980 + 0 * k, 7, 0.25),
    'fail': lambda: np.concatenate([tone(0.32 if i < 3 else 0.9, lambda k, f0=f0: f0 * (1 + 0.02 * np.sin(k * 30)), 2.5, 0.6)
                                    for i, f0 in enumerate((392, 370, 349, 330))]),
    'flap': lambda: noise(0.5, 12, 1.0, lambda k: np.abs(np.sin(k * 2 * np.pi * 9)) * np.exp(-k * 3)),
    'zip': lambda: tone(0.25, lambda k: 300 + 4000 * k, 8, 0.6),
    'tap': lambda: tone(0.08, lambda k: 220 - 600 * k, 40, 0.9) + noise(0.08, 4, 0.3, lambda k: np.exp(-k * 60)),
    'card': lambda: tone(0.12, lambda k: 500 + 3000 * k, 30, 0.6),
    'notif': lambda: np.concatenate([tone(0.12, lambda k: 1175 + 0 * k, 12, 0.5), tone(0.5, lambda k: 1568 + 0 * k, 7, 0.5)]),
}
for name, make in SFX.items():
    write_wav(os.path.join(SFX_DIR, f'{name}.wav'), make())

# Kenney's CC0 recordings (.cache/kenney/, tools/get-kenney.sh) in place of some synth sounds
KENNEY = {
    'tap': 'impact-sounds/Audio/footstep_grass_000.ogg',
    'pop': 'interface-sounds/Audio/pluck_001.ogg',
    'card': 'interface-sounds/Audio/maximize_006.ogg',
    'notif': 'interface-sounds/Audio/confirmation_002.ogg',
    'ding': 'music-jingles/Audio/Pizzicato jingles/jingles_PIZZI10.ogg',
    'fail': 'music-jingles/Audio/Pizzicato jingles/jingles_PIZZI01.ogg',
    'dun': 'music-jingles/Audio/Pizzicato jingles/jingles_PIZZI05.ogg',
}
if EP.get('sound') != 'synth':
    kdir = os.path.join(ROOT, 'public', 'audio', 'sfx-kenney')
    os.makedirs(kdir, exist_ok=True)
    for name, make in SFX.items():
        src = os.path.join(ROOT, '.cache', 'kenney', KENNEY[name]) if name in KENNEY else None
        if src and not os.path.exists(src):
            sys.exit(f'{src} missing: run tools/get-kenney.sh')
        if src:
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', str(SR), os.path.join(kdir, f'{name}.wav')], check=True)
        else:
            write_wav(os.path.join(kdir, f'{name}.wav'), make())

# ——— mouth opening per character, per frame ———
# how open the beak is for each Azure viseme id (0 silence … 21 p/b/m closed)
OPEN = [0, .7, 1, .8, .6, .5, .35, .3, .6, .9, .7, .9, .5, .35, .4, .2, .25, .25, .15, .3, .35, 0]
hop = SR // FPS
mouth = {}
for who, tr in voice_tracks.items():
    e = np.array([math.sqrt(float(np.mean(tr[f * hop:(f + 1) * hop] ** 2))) for f in range(N)])
    e = np.clip(e / (np.percentile(e[e > 0.005], 90) + 1e-6), 0, 1) if (e > 0.005).any() else e
    target = e.copy()
    for sh, tm, line, _, vis in shots:
        if sh['speaker'] != who or not vis:
            continue
        f0, f1 = int(tm['lineAt'] * FPS), min(N, int(math.ceil(tm['lineEnd'] * FPS)))
        for f in range(f0, f1):
            rel = f / FPS - tm['lineAt']
            cur = [v for v, at in vis if at <= rel]
            shape = OPEN[cur[-1]] if cur and cur[-1] < len(OPEN) else 0
            target[f] = shape * min(1.0, e[f] * 2.5)  # the viseme shape, closed when it is quiet
    sm = np.zeros_like(target)
    for f in range(N):
        p = sm[f - 1] if f else 0
        sm[f] = p + (target[f] - p) * (0.8 if target[f] > p else 0.55)
    mouth[who] = [round(float(x), 3) for x in sm]

timeline = dict(EP, id=EP_ID, fps=FPS, duration=round(TOTAL, 3), frames=N, mouth=mouth,
                shots=[dict(sh, timing={k: (round(v, 3) if not isinstance(v, list) else [[round(a, 3), round(b, 3)] for a, b in v])
                                        for k, v in tm.items()}) for sh, tm, _, _, _ in shots])
json.dump(timeline, open(os.path.join(OUT, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(f'{EP_ID}: {len(shots)} shots, {TOTAL:.1f}s -> public/audio/{EP_ID}/')
