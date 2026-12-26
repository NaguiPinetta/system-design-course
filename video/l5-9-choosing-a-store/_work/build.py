import sys, glob, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
HEAD = '''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../lib/base.css"><link rel="stylesheet" href="../lib/wb.css"></head><body><div class="stage" id="stage"></div><script src="../lib/mg.js"></script><script src="../lib/narration-times.js"></script><script src="../lib/narration.js"></script><script src="../lib/wb.js"></script><script src="../lib/draw.js"></script><script src="../lib/scene.js"></script><script src="../lib/marks.js"></script><script>
const { prog, $ } = MG; const A = (p, f) => NARR.at('KEY', p, f);
// word index of `phrase` in this scene's text (start point for A(word, I(phrase)) on repeated words)
const I = (p) => { const n = (s) => s.toLowerCase().replace(/[^a-z']/g, ''), W = NARR.NARR.KEY.text.split(/\\s+/).map(n), q = p.split(/\\s+/).map(n);
  for (let i = 0; i <= W.length - q.length; i++) if (q.every((x, j) => W[i + j] === x)) return i; throw new Error('not found: ' + p); };
WB.init($('#stage')); WB.seed(SEED);
const T = NARR.words('KEY').duration, mu = S.mu, ac = S.ac, F = S.fader(); MARK.T = T;
'''
TAIL = '\n</script></body></html>\n'
for f in sorted(glob.glob('_work/b/*.js')) if len(sys.argv) < 2 else ['_work/b/%s.js' % a for a in sys.argv[1:]]:
    nn = os.path.basename(f)[:2]; key = 's' + nn
    body = open(f).read()
    out = HEAD.replace('KEY', key).replace('SEED', str(int(nn) * 10 + 1)) + body.strip() + TAIL
    open('shots/%s-%s.html' % (nn, key), 'w').write(out)
    print('built', nn)
