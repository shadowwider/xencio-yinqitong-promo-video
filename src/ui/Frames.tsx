import React from 'react';
import {FONT_UI, Icon} from '../lib';

/** Windows 11 风格的应用窗口 */
export const WinFrame: React.FC<{
	w: number;
	h: number;
	title: string;
	icon?: React.ReactNode;
	children: React.ReactNode;
	dark?: boolean;
	titleBg?: string;
	style?: React.CSSProperties;
}> = ({w, h, title, icon, children, dark, titleBg, style}) => (
	<div
		style={{
			position: 'absolute',
			width: w,
			height: h,
			borderRadius: 10,
			overflow: 'hidden',
			background: dark ? '#181818' : '#fff',
			boxShadow: '0 40px 90px rgba(0,0,0,.32), 0 0 0 1px rgba(0,0,0,.18)',
			fontFamily: FONT_UI,
			display: 'flex',
			flexDirection: 'column',
			...style,
		}}
	>
		<div
			style={{
				height: 38,
				flexShrink: 0,
				display: 'flex',
				alignItems: 'center',
				background: titleBg ?? (dark ? '#1f1f1f' : '#f3f3f3'),
				color: dark ? '#ddd' : '#222',
				fontSize: 13,
				paddingLeft: 12,
				gap: 8,
			}}
		>
			{icon}
			<span>{title}</span>
			<div style={{flex: 1}} />
			{['M5 12h14', 'M6 6h12v12H6z', 'M6 6l12 12M18 6L6 18'].map((d, i) => (
				<div key={i} style={{width: 46, height: 38, display: 'grid', placeItems: 'center'}}>
					<svg width="11" height="11" viewBox="0 0 24 24">
						<path d={d} stroke={dark ? '#ccc' : '#333'} strokeWidth="1.6" fill="none" />
					</svg>
				</div>
			))}
		</div>
		<div style={{flex: 1, position: 'relative', overflow: 'hidden'}}>{children}</div>
	</div>
);

/** 手机外框 */
export const Phone: React.FC<{children: React.ReactNode; style?: React.CSSProperties; time?: string}> = ({children, style, time = '10:24'}) => (
	<div
		style={{
			position: 'absolute',
			width: 760,
			height: 1560,
			borderRadius: 96,
			background: '#111',
			padding: 18,
			boxShadow: '0 50px 120px rgba(0,0,0,.35), inset 0 0 0 3px #3a3a3a',
			...style,
		}}
	>
		<div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 80, overflow: 'hidden', background: '#f5f6f7', fontFamily: FONT_UI}}>
			<div style={{height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 56px 0', fontSize: 26, fontWeight: 700, color: '#111'}}>
				<span>{time}</span>
				<div style={{width: 190, height: 50, borderRadius: 30, background: '#000', position: 'absolute', left: '50%', top: 16, transform: 'translateX(-50%)'}} />
				<span style={{display: 'flex', gap: 8, alignItems: 'center'}}>
					<svg width="34" height="22" viewBox="0 0 34 22">
						{[0, 1, 2, 3].map((i) => (
							<rect key={i} x={i * 8} y={16 - i * 5} width="6" height={6 + i * 5} rx="1.5" fill="#111" />
						))}
					</svg>
					<svg width="48" height="24" viewBox="0 0 48 24">
						<rect x="1" y="2" width="40" height="20" rx="6" stroke="#111" strokeWidth="2" fill="none" />
						<rect x="4" y="5" width="28" height="14" rx="3" fill="#111" />
						<rect x="43" y="8" width="3" height="8" rx="1.5" fill="#111" />
					</svg>
				</span>
			</div>
			{children}
		</div>
	</div>
);

export const Avatar: React.FC<{name: string; color: string; size?: number}> = ({name, color, size = 72}) => (
	<div
		style={{
			width: size,
			height: size,
			borderRadius: size * 0.22,
			background: color,
			color: '#fff',
			display: 'grid',
			placeItems: 'center',
			fontSize: size * 0.38,
			fontWeight: 700,
			flexShrink: 0,
		}}
	>
		{name}
	</div>
);

/** 企业 IM 聊天头部 */
export const ChatHeader: React.FC<{name: string; sub?: string}> = ({name, sub}) => (
	<div style={{height: 110, display: 'flex', alignItems: 'center', padding: '0 30px', background: '#f5f6f7', borderBottom: '1px solid #e3e5e8', gap: 16}}>
		<Icon n="back" s={40} c="#1f2329" w={2.2} />
		<div style={{flex: 1, textAlign: 'center', marginRight: 40}}>
			<div style={{fontSize: 32, fontWeight: 700, color: '#1f2329'}}>{name}</div>
			{sub && <div style={{fontSize: 21, color: '#8f959e', marginTop: 2}}>{sub}</div>}
		</div>
		<Icon n="dots" s={44} c="#1f2329" w={3} />
	</div>
);

export const Bubble: React.FC<{me?: boolean; children: React.ReactNode; name: string; color: string; avatar: string; style?: React.CSSProperties; hi?: boolean}> = ({me, children, name, color, avatar, style, hi}) => (
	<div style={{display: 'flex', flexDirection: me ? 'row-reverse' : 'row', gap: 18, padding: '14px 28px', alignItems: 'flex-start', ...style}}>
		<Avatar name={avatar} color={color} size={76} />
		<div style={{maxWidth: 500, display: 'flex', flexDirection: 'column', alignItems: me ? 'flex-end' : 'flex-start'}}>
			{!me && <div style={{fontSize: 21, color: '#8f959e', marginBottom: 6}}>{name}</div>}
			<div
				style={{
					background: me ? '#cfe2ff' : '#fff',
					color: '#1f2329',
					fontSize: 31,
					lineHeight: 1.5,
					padding: '18px 24px',
					borderRadius: 20,
					borderTopLeftRadius: me ? 20 : 6,
					borderTopRightRadius: me ? 6 : 20,
					boxShadow: hi ? '0 0 0 4px #16D97A, 0 10px 30px rgba(22,217,122,.35)' : '0 1px 2px rgba(0,0,0,.06)',
				}}
			>
				{children}
			</div>
		</div>
	</div>
);

export const ChatInput: React.FC<{text?: React.ReactNode}> = ({text}) => (
	<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: '#f5f6f7', borderTop: '1px solid #e3e5e8', padding: '20px 26px', display: 'flex', gap: 18, alignItems: 'flex-start'}}>
		<div style={{flex: 1, height: 76, borderRadius: 14, background: '#fff', fontSize: 30, color: '#1f2329', padding: '18px 22px'}}>{text}</div>
		<Icon n="smile" s={52} c="#1f2329" w={1.6} style={{marginTop: 12}} />
		<Icon n="plus" s={52} c="#1f2329" w={1.6} style={{marginTop: 12}} />
	</div>
);
