"""Records every line the coach can say, with Kokoro (Apache 2.0), into web/voice/<name>.bin and .json for the phone.
Run:  ~/AndroidBuild/voice/env/Scripts/python tools/voice.py am_michael 1.0  (add a number to try only that many lines)
Sound is 24 kHz, squeezed 4 to 1 (IMA ADPCM), which Clips.java unpacks."""
import sys, os, json, time, re, subprocess, wave
from concurrent.futures import ProcessPoolExecutor
import numpy as np, onnxruntime as ort, espeakng_loader
from phonemizer.backend import EspeakBackend
from phonemizer.backend.espeak.wrapper import EspeakWrapper
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M = os.path.expanduser('~/AndroidBuild/voice/model/'); R = 24000
_x = {}
def ready(name):  # one copy of the model per worker: sharing one between threads often gives silence
    if _x.get('name') != name:
        _x['name'] = name
        EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        _x['speak'] = EspeakBackend('en-gb' if name[0] == 'b' else 'en-us', preserve_punctuation=True, with_stress=True)
        _x['vocab'] = json.load(open(M + 'tokenizer.json', encoding='utf8'))['model']['vocab']; _x['style'] = np.fromfile(M + name + '.bin', np.float32).reshape(-1, 1, 256)
        o = ort.SessionOptions(); o.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_EXTENDED; o.log_severity_level = 3; o.intra_op_num_threads = 2; o.enable_cpu_mem_arena = False; o.enable_mem_pattern = False
        _x['net'] = ort.InferenceSession(M + 'model_fp16.onnx', o, providers=['CPUExecutionProvider'])
    return _x

def say(job):
    t, name, speed = job; x = ready(name)
    t = re.sub(r'\.$', '', t).replace('’', "'")
    p, q = [x['speak'].phonemize([t], strip=True)[0].replace('ʲ', 'j').replace('r', 'ɹ').replace('x', 'k').replace('ɬ', 'l') for t in (t + '!', t + '.')]  # called out, not read out
    # a few lines overflow this half-precision model and come back as nothing; asking a hair slower gets round it
    for tries in range(24):
        ids = [x['vocab'][c] for c in (q if tries % 4 == 3 else p) if c in x['vocab']]
        a = x['net'].run(None, {'input_ids': np.array([[0, *ids, 0]], np.int64), 'style': x['style'][len(ids)], 'speed': np.array([speed - .012 * tries], np.float32)})[0].reshape(-1).astype(np.float64)
        if np.isfinite(a).all(): break
    else: return job[0], None, tries + 1
    # cut the silence off both ends so the call starts when it is due, but keep the breath of an "h" or the hiss of an "s".
    # Only the overall volume is changed: squeezing loud and quiet together made "hook" and "step" hard to make out
    e = np.sqrt(np.convolve(a * a, np.ones(240) / 240, 'same')); on = np.flatnonzero(e > e.max() * .008); a = a[max(0, on[0] - 960):on[-1] + 1800]
    a *= .16 / np.sqrt(np.mean(a * a)); a *= min(1, .95 / np.abs(a).max())
    f = np.linspace(0, 1, 120); a[:120] *= f; a[-480:] *= np.linspace(1, 0, 480)
    return job[0], (a * 32767).astype(np.int16), tries

STEP = [int(x) for x in '7 8 9 10 11 12 13 14 16 17 19 21 23 25 28 31 34 37 41 45 50 55 60 66 73 80 88 97 107 118 130 143 157 173 190 209 230 253 279 307 337 371 408 449 494 544 598 658 724 796 876 963 1060 1166 1282 1411 1552 1707 1878 2066 2272 2499 2749 3024 3327 3660 4026 4428 4871 5358 5894 6484 7132 7845 8630 9493 10442 11487 12635 13899 15289 16818 18500 20350 22385 24623 27086 29794 32767'.split()]
IDX = [-1, -1, -1, -1, 2, 4, 6, 8]
def pack(a):
    v = i = 0; out = bytearray(); hold = None; back = np.empty(len(a), np.int16)
    for n, x in enumerate(a.tolist()):
        s = STEP[i]; d = x - v; c = 8 if d < 0 else 0; d = abs(d); q = s >> 3
        if d >= s: c |= 4; d -= s; q += s
        if d >= s >> 1: c |= 2; d -= s >> 1; q += s >> 1
        if d >= s >> 2: c |= 1; q += s >> 2
        v = max(-32768, min(32767, v - q if c & 8 else v + q)); i = max(0, min(88, i + IDX[c & 7])); back[n] = v
        if hold is None: hold = c
        else: out.append(hold | c << 4); hold = None
    if hold is not None: out.append(hold)
    return bytes(out), back

if __name__ == '__main__':
    name, speed = sys.argv[1], float(sys.argv[2]); few = int(sys.argv[3]) if len(sys.argv) > 3 else 0; t0 = time.time()
    js = "const vm=require('vm'),fs=require('fs'),x={Math};vm.createContext(x);vm.runInContext(fs.readFileSync('web/data.js','utf8')+fs.readFileSync('web/engine.js','utf8')+';this.o=JSON.stringify(Plan.lines())',x);console.log(x.o)"
    lines = json.loads(subprocess.check_output(['node', '-e', js], cwd=root, encoding='utf8'))
    if few: lines = lines[::max(1, len(lines) // few)][:few]
    test = os.path.expanduser('~/AndroidBuild/voice/check/' + name); os.makedirs(test, exist_ok=True); out = root + '/web/voice'; os.makedirs(out, exist_ok=True)
    idx, blob, long, again, lost = {}, bytearray(), [], 0, []
    with ProcessPoolExecutor(7) as ex:
        for n, (t, a, tries) in enumerate(ex.map(say, [(t, name, speed) for t in lines])):
            again += tries
            if a is None: lost.append(t); continue
            b, back = pack(a); idx[t] = [len(blob), len(a)]; blob += b; long.append(len(a) / R)
            with wave.open(f'{test}/{n:04d}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes(back.tobytes())
    open(test + '/lines.txt', 'w', encoding='utf8').write('\n'.join(lines))
    if not few and not lost:
        open(f'{out}/{name}.bin', 'wb').write(blob); json.dump(idx, open(f'{out}/{name}.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print(name, len(lines), 'lines', round(sum(long)), 's of speech, longest', round(max(long), 1), 's,', round(len(blob) / 1e6, 1), 'MB, took', round(time.time() - t0), 's, asked again', again, 'lost', lost)
