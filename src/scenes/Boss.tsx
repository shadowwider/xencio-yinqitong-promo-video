import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Camera, FONT_UI, Icon, Paper, Sfx, useScene, useSpring} from '../lib';
import {Avatar, Bubble, ChatHeader, ChatInput, Phone} from '../ui/Frames';

export const LinkCard: React.FC = () => (
	<div style={{width: 470, background: '#fff', borderRadius: 18, padding: '20px 22px', boxShadow: '0 0 0 4px #16D97A, 0 10px 30px rgba(22,217,122,.3)'}}>
		<div style={{fontSize: 29, fontWeight: 700, color: '#1f2329', lineHeight: 1.4}}>银企通™ API - 快速开始</div>
		<div style={{fontSize: 23, color: '#646a73', marginTop: 8, lineHeight: 1.45}}>通过本指南，您将了解如何快速接入银企通™ API平台，实现银行流水数据的自动化获取</div>
		<div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, paddingTop: 12, borderTop: '1px solid #eee', fontSize: 21, color: '#8f959e'}}>
			<Icon n="link" s={22} c="#8f959e" />
			go.nexbankapi.com
		</div>
	</div>
);

export const Boss: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E} = useScene();
	const span = E(0) - L(0);
	const card = L(0) + Math.round(span * 0.5);
	const msg = L(0) + Math.round(span * 0.68);
	const reply = E(0) - 2;
	const s1 = useSpring(card);
	const s2 = useSpring(msg);
	const s3 = useSpring(reply);
	return (
		<Paper>
			<Camera
				keys={[
					{f: 0, x: 380, y: 760, s: 0.8, ry: 14, rx: 4},
					{f: 120, x: 380, y: 820, s: 0.9, ry: 4, rx: 0},
				]}
			>
				<Phone time="10:31">
					<ChatHeader name="陈工 · 技术负责人" sub="云帆软件 | 研发部" />
					<div style={{fontSize: 22, color: '#8f959e', textAlign: 'center', margin: '26px 0 6px'}}>上午 10:30</div>
					{f >= card && (
						<div style={{display: 'flex', flexDirection: 'row-reverse', gap: 18, padding: '14px 28px', opacity: s1, transform: `translateY(${(1 - s1) * 40}px)`}}>
							<Avatar name="王" color="#3370ff" size={76} />
							<LinkCard />
						</div>
					)}
					{f >= msg && (
						<div style={{opacity: s2, transform: `translateY(${(1 - s2) * 40}px)`}}>
							<Bubble me name="王总" avatar="王" color="#3370ff">
								这个看下，把银行流水接进咱们 ERP，客户一直在催
							</Bubble>
						</div>
					)}
					{f >= reply && (
						<div style={{opacity: s3, transform: `translateY(${(1 - s3) * 40}px)`}}>
							<Bubble name="陈工" avatar="陈" color="#00b578">
								收到，我用 Codex 试试 👌
							</Bubble>
						</div>
					)}
					<ChatInput />
				</Phone>
			</Camera>
			<div style={{position: 'absolute', right: 70, top: 300, fontFamily: FONT_UI, fontSize: 40, fontWeight: 700, color: C.ink, background: C.marker, padding: '8px 20px', borderRadius: 10, opacity: f >= card ? 1 : 0, transform: 'rotate(4deg)'}}>
				转发给技术 →
			</div>
			<Sfx at={card} s="pop" v={0.5} />
			<Sfx at={msg} s="pop" v={0.4} />
			<Sfx at={reply} s="pop" v={0.4} />
		</Paper>
	);
};
