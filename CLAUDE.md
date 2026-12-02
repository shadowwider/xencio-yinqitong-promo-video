# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

银企通竖屏宣传片（1080×1920 / 30fps / 约 2 分 14 秒），用 Remotion 写成，配音由 Gemini TTS 生成。成品是 `out/yinqitong.mp4`。操作细节和"想改什么 → 改哪里"对照表见 `README.md`，不在此重复。目录不是 git 仓库，没有测试和 lint，唯一的静态检查是 `npx tsc`（`noEmit`）。

## 常用命令

```bash
npm run studio     # 实时预览，拖时间轴
npm run render     # 只改画面时出片（不需要 key，约 2 分钟）：remotion render → loudnorm -14 LUFS → out/yinqitong.mp4
GEMINI_TTS_KEY=... npm run build   # voice → sfx → render，整稿重配音再出片（消耗 1 次 TTS 额度）
npm run align      # 只重新对齐时间轴（改了标点/断句但没改字）
npx remotion still Cover out/cover.png   # 封面，等同视频第 0 帧
npx tsc            # 类型检查
```

- 只改了几句文案：`GEMINI_TTS_KEY=... python3 scripts/splice.py --tts && npm run render`（只给改过的句子配音，其余复用 `audio/base/` 旧录音）。
- 对比多个音色：`TAG=xxx VOICE=... python3 scripts/voice.py` 输出到 `audio/xxx/`，再 `python3 scripts/use_take.py xxx` 选用。
- 单句换录音：`scripts/replace_line.py`。
- Python 依赖见 `requirements.txt`（numpy、scipy、pillow、requests、faster-whisper）。`npm run sfx` 用 `$PYTHON`（默认 python3），对齐脚本用 `$WHISPER_PY`（默认当前 python）；系统 python 没装这些包，作者本机用 `~/fun/GPT-SoVITS/venv/bin/python`，即 `PYTHON=~/fun/GPT-SoVITS/venv/bin/python npm run sfx`。需要带 rubberband 的 ffmpeg。
- 整条管线跑配音/对齐（whisper 在 CPU 上约 5 分钟）时，按全局规则放后台并写日志。

## 架构：旁白是时间轴的唯一来源

数据流：`script/narration.json`（文案，每个场景的 `lines` 既是旁白也是字幕）→ `scripts/voice.py`（Gemini TTS 整稿一条 take）→ `scripts/align.py`（whisper 词级时间戳对齐到文稿，只取时间、文本以文稿为准）→ `scripts/holds.py`（压缩句内长停顿、按 `_holds` 加画面停留）→ 产出 `public/voice.wav` + `src/timeline.json`。`scripts/sfx.py` 用 numpy 合成 `public/bgm.wav` 和 `public/sfx/*`。

画面层（`src/`）只读 `timeline.json`，没有任何写死的秒数：
- `src/lib.tsx` 的 `TL` 是时间轴；`SceneProvider` 把当前场景注入，场景内用 `useScene()` 得到 `L(i)` / `E(i)`（第 i 句开始 / 结束帧，相对场景开头）和 `D`。**场景里的动画一律挂在 `L()/E()` 上**，这样文案变长变短画面自动跟着对齐。
- `src/Root.tsx` 的 `SCENES` 把 timeline 里的场景 id（hook / pain / reveal / values / boss / codex / result / vision）映射到 `src/scenes/*.tsx` 的组件和左上角章节标题；`Main` 按场景起止帧排 `Sequence`，叠加水印、字幕（`Subtitles.tsx`）、人声、BGM（旁白时自动压低）。
- 新增或改名场景需要同时改三处：`narration.json` 的场景 id、`SCENES`、`src/scenes/` 下的组件。
- `lib.tsx` 里的 `Camera`（关键帧虚拟镜头）、`Cursor`、`Typed`、`Pop`、`Marker`、`Sfx`、`useSpring` 是各场景共用的动画积木；`src/ui/`（`Codex.tsx`、`Erp.tsx`、`Frames.tsx`）是仿真软件界面（Codex、ERP、手机 IM、窗口框）。
- `audio/` 是配音的各版本存档和中间产物（`base/` 是 splice 的基准、`new/`、各音色目录），`src/timeline.json` 和 `public/voice.wav` 始终是当前选用的那一版；整稿重配后 `audio/base` 即过时。

## 内容约束（来自项目约定，改动时必须遵守）

- 画面里的银行只能用 `src/brand.tsx` 的 `BANKS15`（15 家云直联银行，logo 在 `public/banks/`），不能出现其他银行，也不能说"所有银行"。
- 银企通 logo 用 `public/logo.png`（浅底）/ `logo-white.png`（深底）；右上角水印是 `public/logo-crystal.png`，由 `scripts/crystal_logo.py` 生成。
- 画面里的接口、域名、状态码取自 sandbox.nexbankapi.com/docs/v2；画面域名统一 `go.nexbankapi.com`。视频里不出现价格；ERP、网银、聊天里的公司名和金额都是演示数据。
- 签约环节：电脑和手机都是点「授权银行账户」直接打开授权页，不出现"复制链接/发送链接"；桌面端授权弹窗必须是宽版双栏的真桌面设计。
- Codex 界面的模型名只写 GPT-Pro，不写具体版本。
- Gemini key 向用户要，不要存放。用户的 key 所属项目是 Free Tier，TTS 每天只有 10 次，慎用整稿重配。单句重配要带前后句一起读再切出中间句，音色才连贯。
