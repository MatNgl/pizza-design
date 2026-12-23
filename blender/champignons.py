"""Vingt champignons de Paris, vingt coupes : du talon au coeur, entiers ou cassés, chair claire à peine dorée.
   /home/user/bl/venv/bin/python blender/champignons.py && node blender/veg_pack.mjs mushroom:1024,1024,512
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import veg_core as C, veg_slices as V
import numpy as np

# La palette d'origine est celle d'un champignon rôti longtemps ; ici il sort juste du four à bois : crème, blond, lamelles noisette.
CLAIR = {'d6b782': 'ead9b8', 'efdab0': 'fbf2dc', 'a67a46': 'd9ba88', '744b27': 'b98a55', '7d5026': 'bd9058', '40250f': '7d5630', '26160c': '4e3420',
         '241509': '5b3f29', '74502f': 'b08d68', '6b4626': 'b7936a', '6e4a28': 'b8925f', '1f130c': '5b3f29', '66442a': 'a98660', 'b58f5c': 'e2cda4', '8d6638': 'd2b27c'}
_rgb = V.rgb
V.rgb = lambda h: _rgb(CLAIR.get(h, h))

def coupe(i):
    r = np.random.default_rng(700 + i); u = r.uniform
    ch = C.__dict__.get('crimp') or V.crimp
    mid = lambda w: ch(40 + i, w, .009, 8, .011, 16, u(-1.4, 1.4), u(-1, 1), u(0, 3), 0.)
    cook = float(u(.08, .5)); lop = float(u(-.2, .2)); g = float(u(.82, 1.12))
    genre = ['coeur', 'coeur', 'bord', 'sans', 'demi', 'talon', 'coeur', 'petit', 'bord', 'coeur', 'sans', 'demi', 'coeur', 'talon', 'bord', 'petit', 'coeur', 'sans', 'demi', 'coeur'][i]
    if genre == 'coeur': w = u(.112, .150) * g; return V.mushroom_slice(w, w * u(.80, 1.02), w * u(.24, .36), w * u(.65, 1.0), 100 + i, mid(w), cook=cook, lop=lop, th=u(.016, .021), curl=u(.75, 1.15), nicks=int(u(1, 4)))
    if genre == 'bord': w = u(.105, .130) * g; return V.mushroom_slice(w, w * u(.70, .86), w * u(.18, .24), w * u(.28, .45), 100 + i, mid(w), cook=cook, lop=lop, th=.014, gd=.85, puff=.012)
    if genre == 'sans': w = u(.090, .118) * g; return V.mushroom_slice(w, w * u(.66, .84), w * .22, 0., 100 + i, mid(w), cook=cook, lop=lop, th=.013, kidney=1, curl=u(.7, 1.1), gd=.85, puff=.012)
    if genre == 'demi': w = u(.112, .135) * g; return V.mushroom_slice(w, w * u(.8, .95), w * u(.26, .34), w * u(.5, .85), 100 + i, mid(w), cook=cook, half=1, th=.018, nicks=4, warp=.016)
    if genre == 'petit': w = u(.060, .076); return V.mushroom_slice(w, w * u(.8, .95), w * .28, w * u(.5, .9), 100 + i, mid(w), cook=cook, lop=lop, th=.012, curl=.7, puff=.010, warp=.005, nicks=1)
    rr = u(.060, .080); return V.mushroom_round(rr, 100 + i, mid(rr), cook=cook * .6, sx=u(1.0, 1.35), th=.012)

if __name__ == '__main__':
    os.makedirs(C.WORK, exist_ok=True); os.makedirs(C.SRC, exist_ok=True)
    print(C.bake('mushroom', {chr(97 + i): [coupe(i)] for i in range(20)}, ao_dist=.06, ao_mul=.35))
