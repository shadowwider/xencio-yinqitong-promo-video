import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, Sequence, Still, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT_UI, FPS, FontFaces, H, SceneProvider, TL, W, lerp} from './lib';
import {Subtitles} from './Subtitles';
import {Hook} from './scenes/Hook';
import {PromoCover, PromoHook} from './scenes/PromoHook';
import {Pain} from './scenes/Pain';
import {Reveal} from './scenes/Reveal';
import {Values} from './scenes/Values';
import {Boss} from './scenes/Boss';
import {CodexScene} from './scenes/CodexScene';
import {Result} from './scenes/Result';
import {EndScene, Vision} from './scenes/Vision';

const SCENES: Record<string, {C: React.FC; chapter: string}> = {
	// 营销短版（crm-access-promo 分支）用到的场景：hook / codex / result / end
	hook: {C: PromoHook, chapter: 'ERP / SaaS 接银行流水'},
	pain: {C: Pain, chapter: '过去：一家一家银行去谈'},
	reveal: {C: Reveal, chapter: '银企通 = 银行流水的 API 中转站'},
	values: {C: Values, chapter: '对接入方的三点价值'},
	boss: {C: Boss, chapter: '老板：转给技术'},
	codex: {C: CodexScene, chapter: '接入：在 Codex 里说几句话'},
	result: {C: Result, chapter: '电脑、手机签约页现成'},
	vision: {C: Vision, chapter: '流水层的基础设施'},
	end: {C: EndScene, chapter: '搜索银企通'},
	// 主线完整版的开场
	hookFull: {C: Hook, chapter: '客户的需求'},
};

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

export const Main: React.FC = () => {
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
								<Chapter text={S.chapter} idx={i} />
							</SceneWrap>
						</SceneProvider>
						{i > 0 && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />}
					</Sequence>
				);
			})}
			<Watermark />
			<Subtitles />
			<Audio src={staticFile('voice.wav')} volume={1} />
			<Bgm />
		</AbsoluteFill>
	);
};

/** 封面（抖音/B站上传时用）：和视频第 0 帧同一套画面，去掉动效 */
const Cover: React.FC = () => (
	<AbsoluteFill>
		<FontFaces />
		<PromoCover strike={0} stamp={0} still />
	</AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="YinQiTong" component={Main} durationInFrames={Math.round(TL.duration * FPS) + TAIL} fps={FPS} width={W} height={H} />
		<Still id="Cover" component={Cover} width={W} height={H} />
	</>
);
