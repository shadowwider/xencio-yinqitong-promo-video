"""把 public/logo.png 的核心部分（图标 + “银企通”三字）做成 CCTV 台标式的水晶 3D 半透明水印 -> public/logo-crystal.png
  python3 scripts/crystal_logo.py   # needs numpy, scipy, pillow
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = np.array(Image.open(os.path.join(ROOT, 'public', 'logo.png')).convert('RGBA')).astype(float) / 255
a = src[..., 3].copy()
a[136:, 180:] = 0                       # 去掉“见知旗下直联产品”
a = a[8:146, 8:552]                     # 只留图标 + 银企通（去掉 TM / API）
S = 3                                   # 超采样
a = np.array(Image.fromarray((a * 255).astype(np.uint8)).resize((a.shape[1] * S, a.shape[0] * S), Image.LANCZOS)).astype(float) / 255
P = 24 * S
a = np.pad(a, P)
H, W = a.shape
m = a

# 高度图 -> 法线 -> 光照（左上来光），做出圆润的倒角
h = nd.gaussian_filter(m, 3.2 * S)
gy, gx = np.gradient(h)
k = 9.0 * S
nx, ny, nz = -gx * k, -gy * k, np.ones_like(h)
n = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
L = np.array([-0.45, -0.65, 0.62]); L /= np.linalg.norm(L)
diff = (nx * L[0] + ny * L[1] + nz * L[2]) / n
spec = np.clip(diff, 0, 1) ** 18

# 字形内部：上亮下暗的玻璃渐变 + 上半部分高光带
yy = np.linspace(0, 1, H)[:, None] * np.ones((1, W))
inner = nd.gaussian_filter(m, 1.0 * S)
gloss = np.clip(1 - (yy - 0.18) / 0.32, 0, 1) * 0.35
rim = np.clip(m - nd.grey_erosion(m, size=(2 * S + 1, 2 * S + 1)), 0, 1)  # 外沿亮边

white_a = inner * (0.30 + gloss) + spec * 0.75 * m + rim * 0.55
white_a = np.clip(white_a, 0, 0.95)
shade = np.clip(0.55 - diff, 0, 1) * m * 0.45            # 背光面略暗，增加立体感
# 投影（让白色水印在浅底上也看得见）
sh = nd.gaussian_filter(nd.shift(m, (2.5 * S, 2.0 * S), order=1), 3.0 * S) * 0.30

rgb = np.ones((H, W, 3))
tint = np.array([0.93, 0.92, 1.0])                        # 微微带一点品牌紫的冷白
col = rgb * tint
# 合成：先投影(黑)，再暗面(深紫灰)，再白色玻璃
out_a = sh
out_rgb = np.zeros((H, W, 3))
def over(c, al):
    global out_rgb, out_a
    na = al + out_a * (1 - al)
    out_rgb = (c * al[..., None] + out_rgb * (out_a * (1 - al))[..., None]) / np.maximum(na, 1e-6)[..., None]
    out_a = na
over(np.array([0.16, 0.12, 0.30]) * np.ones((H, W, 3)), shade)
over(col, white_a)
img = np.dstack([out_rgb, out_a])
im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8), 'RGBA')
im = im.resize((W // S, H // S), Image.LANCZOS)
im = im.crop(im.getbbox())
im.save(os.path.join(ROOT, 'public', 'logo-crystal.png'))
print(im.size)
