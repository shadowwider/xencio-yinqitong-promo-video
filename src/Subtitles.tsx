import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_UI, FPS, TL} from './lib';

const MAX = 15; // 每条字幕最多字数（竖屏 1080 宽）

type Cue = {text: string; start: number; end: number};

const vlen = (s: string) => [...s].reduce((n, c) => n + (/[\x00-\x7f]/.test(c) ? 0.55 : 1), 0);

/** 把一句旁白按标点切成适合竖屏的若干条，时间按字数比例分配 */
const splitLine = (text: string, start: number, end: number): Cue[] => {
	const clauses = text.split(/(?<=[，。：；？！、,])/).map((s) => s.trim()).filter(Boolean);
	const chunks: string[] = [];
	for (const c of clauses) {
		const last = chunks[chunks.length - 1];
		if (last !== undefined && vlen(last + c) <= MAX) chunks[chunks.length - 1] = last + c;
		else if (vlen(c) > MAX) {
			// 太长：从中间切开
			const chars = [...c];
			const half = Math.ceil(chars.length / 2);
			chunks.push(chars.slice(0, half).join(''), chars.slice(half).join(''));
		} else chunks.push(c);
	}
	const total = chunks.reduce((n, c) => n + vlen(c), 0);
	let t = start;
	return chunks.map((c) => {
		const d = ((end - start) * vlen(c)) / total;
		const cue = {text: c.replace(/[，。：；、,]$/, ''), start: t, end: t + d};
		t += d;
		return cue;
	});
};

const CUES: Cue[] = TL.scenes.flatMap((s) => s.lines.flatMap((l) => splitLine(l.text, l.start, l.end)));
// 让每条字幕一直显示到下一条开始（间隔不超过 0.6s），避免闪烁
for (let i = 0; i < CUES.length; i++) {
	const next = CUES[i + 1];
	CUES[i].end = next ? Math.min(next.start, CUES[i].end + 0.6) : CUES[i].end + 0.8;
}

/** hideBefore：这个时间（秒）之前不出字幕（开场钩子的大字已经就是旁白） */
export const Subtitles: React.FC<{hideBefore?: number}> = ({hideBefore = 0}) => {
	const t = useCurrentFrame() / FPS;
	const cue = t < hideBefore ? undefined : CUES.find((c) => t >= c.start && t < c.end);
	if (!cue) return null;
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top: 1470, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
			<div
				style={{
					fontFamily: FONT_UI,
					fontWeight: 700,
					fontSize: 62,
					lineHeight: 1.3,
					color: '#fff',
					textAlign: 'center',
					WebkitTextStroke: '10px #111',
					paintOrder: 'stroke fill',
					textShadow: '0 4px 14px rgba(0,0,0,.35)',
					letterSpacing: 1,
				}}
			>
				{cue.text}
			</div>
		</div>
	);
};
