import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, Sequence, Still, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT_UI, FPS, FontFaces, H, SceneProvider, TL, W, lerp} from './lib';
import {Subtitles} from './Subtitles';
import {CodexScene} from './scenes/CodexScene';
import {Result} from './scenes/Result';
import {EndScene} from './scenes/Vision';
import {HookIsland} from './promo/HookIsland';
import {WallScene} from './promo/WallScene';
import {PromoReveal} from './promo/PromoReveal';
import {DevScene} from './promo/DevScene';
import {ReadyScene} from './promo/ReadyScene';
import {MixDev} from './promo/MixDev';
import {MixReady} from './promo/MixReady';
import {HowToCover, HowToHook, Step1Scene} from './promo/HowTo';
import {Step2Codex} from './promo/Step2Codex';

type SceneMap = Record<string, {C: React.FC; chapter?: string}>;

/** A 版（PromoFull）：整稿重写，全部新画面 */
const SCENES_A: SceneMap = {
	hook: {C: HookIsland},
	wall: {C: WallScene, chapter: '为什么接不进来'},
	reveal: {C: PromoReveal, chapter: '银企通：接一次'},
	dev: {C: DevScene, chapter: '接入：文档 + AI 编程助手'},
	ready: {C: ReadyScene, chapter: '签约页现成 · 流水自动进'},
	cta: {C: EndScene},
};

/** B 版（PromoMix）：开头结尾同 A，中间复用原版的 Codex 演示和电脑/手机签约页（按新旁白重排时间） */
const SCENES_B: SceneMap = {
	...SCENES_A,
	dev: {C: MixDev, chapter: '接入：文档 + AI 编程助手'},
	ready: {C: MixReady, chapter: '签约页现成 · 流水自动进'},
};

/** 教程短版（PromoHowTo）：三步把银行流水接进 ERP。第三步复用 A 版的 ReadyScene */
const SCENES_H: SceneMap = {
	hook: {C: HowToHook},
	step1: {C: Step1Scene, chapter: '第 1 步 · 复制写好的提示词'},
	step2: {C: Step2Codex, chapter: '第 2 步 · 粘贴进 Codex'},
	step3: {C: ReadyScene, chapter: '第 3 步 · 客户授权，流水进系统'},
	cta: {C: EndScene},
};

void CodexScene;
void Result;

const TRANS = 10; // 转场帧数
const TAIL = 30; // 片尾在最后一句后多停的帧数

const SceneWrap: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
	const f = useCurrentFrame();
	const p = first ? 1 : lerp(f, 0, TRANS, 0, 1);
	return (
		<AbsoluteFill
			style={{
				opacity: p,
				transform: `scale(${1.08 - 0.08 * p})`,
				filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined,
			}}
		>
			{children}
		</AbsoluteFill>
	);
};

const Chapter: React.FC<{text: string; idx: number}> = ({text, idx}) => {
	const f = useCurrentFrame();
	const p = lerp(f, 4, 16, 0, 1);
	return (
		<div style={{position: 'absolute', left: 60, top: 150, display: 'flex', alignItems: 'center', gap: 14, opacity: p, transform: `translateX(${(1 - p) * -30}px)`, fontFamily: FONT_UI}}>
			<div style={{background: C.ink, color: C.marker, fontSize: 30, fontWeight: 700, padding: '6px 14px', borderRadius: 6, fontFamily: `'Segoe UI Web', ${FONT_UI}`}}>{String(idx + 1).padStart(2, '0')}</div>
			<div style={{background: 'rgba(255,255,255,.92)', color: C.ink, fontSize: 32, fontWeight: 700, padding: '6px 16px', borderRadius: 6, boxShadow: '0 4px 16px rgba(0,0,0,.12)'}}>{text}</div>
		</div>
	);
};

/** 右上角台标式水印：public/logo-crystal.png（scripts/crystal_logo.py 由官方 logo 的图标 + “银企通”生成，水晶半透明） */
const Watermark: React.FC = () => (
	<Img src={staticFile('logo-crystal.png')} style={{position: 'absolute', right: 48, top: 152, width: 220, opacity: 0.82}} />
);

/** 背景音乐：旁白时自动压低 */
const Bgm: React.FC = () => {
	const total = Math.round(TL.duration * FPS);
	return (
		<Audio
			src={staticFile('bgm.wav')}
			volume={(f) => {
				const t = f / FPS;
				const speaking = TL.scenes.some((s) => s.lines.some((l) => t >= l.start - 0.25 && t <= l.end + 0.35));
				const base = speaking ? 0.16 : 0.3;
				return base * interpolate(f, [0, 20, total - 60, total + 30], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
			}}
		/>
	);
};

export const Main: React.FC<{variant: 'A' | 'B' | 'H'}> = ({variant}) => {
	const SCENES = variant === 'A' ? SCENES_A : variant === 'B' ? SCENES_B : SCENES_H;
	let n = 0;
	return (
		<AbsoluteFill style={{background: C.paper}}>
			<FontFaces />
			{TL.scenes.map((sc, i) => {
				const S = SCENES[sc.id];
				if (!S) return null;
				const from = Math.round(sc.start * FPS);
				const end = Math.round(sc.end * FPS) + (i < TL.scenes.length - 1 ? TRANS : TAIL);
				return (
					<Sequence key={sc.id} from={from} durationInFrames={end - from} name={sc.id}>
						<SceneProvider value={sc}>
							<SceneWrap first={i === 0}>
								<S.C />
								{S.chapter && <Chapter text={S.chapter} idx={n++} />}
							</SceneWrap>
						</SceneProvider>
						{i > 0 && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />}
					</Sequence>
				);
			})}
			<Watermark />
			<Subtitles hideBefore={TL.scenes[0].end} />
			<Audio src={staticFile('voice.wav')} volume={1} />
			<Bgm />
		</AbsoluteFill>
	);
};

/** 封面（抖音/B站上传时用）：和视频第 0 帧同一套画面 */
const Cover: React.FC = () => (
	<AbsoluteFill>
		<FontFaces />
		<HowToCover still />
	</AbsoluteFill>
);

const DUR = Math.round(TL.duration * FPS) + TAIL;
export const RemotionRoot: React.FC = () => (
	<>
		{/* A/B 两版（PromoFull / PromoMix）用的是 audio/promoAB 那条配音，切回那条 timeline 才能看；当前 timeline 是教程版 */}
		<Composition id="PromoHowTo" component={Main} defaultProps={{variant: 'H' as const}} durationInFrames={DUR} fps={FPS} width={W} height={H} />
		<Still id="Cover" component={Cover} width={W} height={H} />
	</>
);
