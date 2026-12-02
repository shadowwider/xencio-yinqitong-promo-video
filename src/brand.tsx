import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, FONT_UI} from './lib';

/**
 * 可快速对接（云直联：网银线上签约 · 无需前置机 · 预计 3 分钟）的 15 家银行。
 * 来源：bank.xencio.com/map/ 中国内地列表里 recommend 含 cloudapi 的全部银行；logo 同源下载到 public/banks/。
 * 视频里出现的银行只用这 15 家，不要加别的，避免误导客户。
 */
export const BANKS15: {name: string; code: string}[] = [
	{name: '中国银行', code: 'BOC'},
	{name: '工商银行', code: 'ICBC'},
	{name: '建设银行', code: 'CCB'},
	{name: '交通银行', code: 'BCM'},
	{name: '平安银行', code: 'PAB'},
	{name: '招商银行', code: 'CMB'},
	{name: '广发银行', code: 'CGB'},
	{name: '民生银行', code: 'CMBC'},
	{name: '中信银行', code: 'CITIC'},
	{name: '浦发银行', code: 'SPDB'},
	{name: '上海银行', code: 'BOSH'},
	{name: '宁波银行', code: 'NINGBO'},
	{name: '邮储银行', code: 'PSBC'},
	{name: '兴业银行', code: 'CIB'},
	{name: '微众银行', code: 'WEB'},
];
export const bank = (name: string) => BANKS15.find((b) => b.name === name)!;

export const BankLogo: React.FC<{code: string; s?: number; style?: React.CSSProperties}> = ({code, s = 40, style}) => (
	<Img src={staticFile(`banks/${code}.svg`)} style={{width: s, height: s, objectFit: 'contain', flexShrink: 0, ...style}} />
);

/** 浅色底的银行卡片：logo + 名称 */
export const BankChip: React.FC<{name: string; w?: number; h?: number; fs?: number; style?: React.CSSProperties; dim?: number; dark?: boolean}> = ({name, w = 300, h = 96, fs = 30, style, dim = 1, dark}) => (
	<div
		style={{
			width: w,
			height: h,
			borderRadius: h / 6,
			background: dark ? '#1b1e1c' : '#fff',
			display: 'flex',
			alignItems: 'center',
			gap: fs * 0.5,
			padding: `0 ${fs * 0.7}px`,
			fontFamily: FONT_UI,
			fontSize: fs,
			fontWeight: 700,
			color: dark ? '#fff' : C.ink,
			boxShadow: dark ? undefined : '0 10px 30px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.05)',
			opacity: dim,
			whiteSpace: 'nowrap',
			...style,
		}}
	>
		<BankLogo code={bank(name).code} s={fs * 1.35} style={dark ? {background: '#fff', borderRadius: fs * 0.3, padding: fs * 0.12} : undefined} />
		{name}
	</div>
);

/** 银企通官方 logo（public/logo.png 彩色，用于浅底；logo-white.png 白色，用于深底）。原图 800×195 */
export const BrandLogo: React.FC<{w?: number; white?: boolean; style?: React.CSSProperties}> = ({w = 700, white, style}) => (
	<Img src={staticFile(white ? 'logo-white.png' : 'logo.png')} style={{width: w, height: (w * 195) / 800, display: 'block', ...style}} />
);
