import assert from "node:assert/strict";
// client/src/world/constants.ts
let coreLayout = "full";
function getCoreLayout() {
	return coreLayout;
}
// client/src/world/sim/bspa.ts
function team(a) {
	if (a.kind === "sub" || a.account.includes("bspa-aux")) return 3;
	if (a.account.includes("bspa-t3") || a.provider === "opencode" || a.provider === "grok") return 2;
	if (a.account.includes("bspa-t2") || a.provider === "codex") return 1;
	return 0;
}
function wings(s, hidden) {
	const capacity = getCoreLayout() === "individual" ? 3 : 6;
	const rooms = [...s.rooms], moved = /* @__PURE__ */ new Map();
	let slot = rooms.reduce((n, r) => Math.max(n, r.slot + 1), 0);
	for (const room of s.rooms) {
		if (hidden.has(room.id)) continue;
		const active = s.agents.filter((a) => a.roomId === room.id && a.status !== "offline" && a.status !== "done");
		for (let offset = capacity; offset < active.length; offset += capacity) {
			const n = offset / capacity + 1, id = room.id + "::bspa:" + n;
			rooms.push({
				...room,
				id,
				slot: slot++,
				name: room.name + " · " + n,
				seed: room.seed + n
			});
			for (const a of active.slice(offset, offset + capacity)) moved.set(a.id, id);
		}
	}
	return moved.size ? {
		...s,
		rooms,
		agents: s.agents.map((a) => moved.has(a.id) ? {
			...a,
			roomId: moved.get(a.id)
		} : a)
	} : s;
}
// client/src/art/core/color.ts
const parseCache = /* @__PURE__ */ new Map();
const MAGENTA = [
	255,
	0,
	255,
	255
];
const HEX_DIGITS = /^[0-9a-f]+$/;
/** Converte '#rgb', '#rrggbb', '#rrggbbaa', 'rgb()/rgba()' e 'hsl()/hsla()' em RGBA (0–255). */
function parseColor(c) {
	let v = parseCache.get(c);
	if (!v) {
		v = parseUncached(c);
		parseCache.set(c, v);
	}
	return v;
}
function parseUncached(c) {
	const s = c.trim().toLowerCase();
	if (s === "transparent") return [
		0,
		0,
		0,
		0
	];
	if (s.startsWith("#")) {
		const hex = s.slice(1);
		if (!HEX_DIGITS.test(hex)) return MAGENTA;
		if (hex.length === 3 || hex.length === 4) {
			const n = [...hex].map((ch) => parseInt(ch + ch, 16));
			return [
				n[0],
				n[1],
				n[2],
				hex.length === 4 ? n[3] : 255
			];
		}
		if (hex.length === 6 || hex.length === 8) {
			const n = (i) => parseInt(hex.slice(i, i + 2), 16);
			return [
				n(0),
				n(2),
				n(4),
				hex.length === 8 ? n(6) : 255
			];
		}
		return MAGENTA;
	}
	const fn = /^(rgba?|hsla?)\(([^)]*)\)$/.exec(s);
	if (!fn) return MAGENTA;
	const parts = fn[2].split(/[\s,/]+/).filter(Boolean);
	const num = (p, scale) => {
		if (p === void 0) return 1;
		return p.endsWith("%") ? parseFloat(p) / 100 * scale : parseFloat(p);
	};
	const alphaOf = (p) => {
		if (p === void 0) return 255;
		const a = p.endsWith("%") ? parseFloat(p) / 100 : parseFloat(p);
		return Math.round(clamp01(a) * 255);
	};
	if (fn[1].startsWith("rgb")) {
		const rgba = [
			Math.round(num(parts[0], 255)),
			Math.round(num(parts[1], 255)),
			Math.round(num(parts[2], 255)),
			alphaOf(parts[3])
		];
		return rgba.every(Number.isFinite) ? rgba : MAGENTA;
	}
	const [r, g, b] = hslToRgb(parseFloat(parts[0] ?? "0"), num(parts[1], 1), num(parts[2], 1));
	const rgba = [
		r,
		g,
		b,
		alphaOf(parts[3])
	];
	return rgba.every(Number.isFinite) ? rgba : MAGENTA;
}
function clamp01(v) {
	return v < 0 ? 0 : v > 1 ? 1 : v;
}
const hex2 = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
function toHex(r, g, b, a = 255) {
	return a >= 255 ? `#${hex2(r)}${hex2(g)}${hex2(b)}` : `#${hex2(r)}${hex2(g)}${hex2(b)}${hex2(a)}`;
}
function rgbToHsl(r, g, b) {
	const rn = r / 255;
	const gn = g / 255;
	const bn = b / 255;
	const max = Math.max(rn, gn, bn);
	const min = Math.min(rn, gn, bn);
	const l = (max + min) / 2;
	if (max === min) return [
		0,
		0,
		l
	];
	const d = max - min;
	const s = l > .5 ? d / (2 - max - min) : d / (max + min);
	let h;
	if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
	else if (max === gn) h = (bn - rn) / d + 2;
	else h = (rn - gn) / d + 4;
	return [
		h * 60,
		s,
		l
	];
}
function hslToRgb(h, s, l) {
	const hh = (h % 360 + 360) % 360 / 360;
	if (s === 0) {
		const v = Math.round(l * 255);
		return [
			v,
			v,
			v
		];
	}
	const q = l < .5 ? l * (1 + s) : l + s - l * s;
	const p = 2 * l - q;
	const ch = (t) => {
		let x = t;
		if (x < 0) x += 1;
		if (x > 1) x -= 1;
		if (x < 1 / 6) return p + (q - p) * 6 * x;
		if (x < 1 / 2) return q;
		if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
		return p;
	};
	return [
		Math.round(ch(hh + 1 / 3) * 255),
		Math.round(ch(hh) * 255),
		Math.round(ch(hh - 1 / 3) * 255)
	];
}
/** Move a matiz `h` em direção a `target` por até `deg` graus (caminho mais curto). */
function towardHue(h, target, deg) {
	let d = (target - h + 540) % 360 - 180;
	if (Math.abs(d) < deg) return target;
	d = Math.sign(d) * deg;
	return (h + d + 360) % 360;
}
const shadeCache = /* @__PURE__ */ new Map();
/**
* Clareia (k > 0) ou escurece (k < 0) uma cor em `k` de luminosidade HSL, com deslocamento de matiz:
* sombras vão para o azul-violeta e luzes para o amarelo. Mantém o alfa.
*/
function shade(c, k) {
	if (k === 0) return c;
	const key = `${c}|${k}`;
	const hit = shadeCache.get(key);
	if (hit) return hit;
	const [r, g, b, a] = parseColor(c);
	let [h, s, l] = rgbToHsl(r, g, b);
	const amt = Math.abs(k);
	if (k < 0) {
		h = towardHue(h, 235, amt * 55 * Math.min(1, s * 2 + .2));
		s = clamp01(s + amt * .12);
	} else {
		h = towardHue(h, 48, amt * 35 * Math.min(1, s * 2 + .2));
		s = clamp01(s - amt * .05);
	}
	l = clamp01(l + k);
	const [nr, ng, nb] = hslToRgb(h, s, l);
	const out = toHex(nr, ng, nb, a);
	shadeCache.set(key, out);
	return out;
}
/** Mistura linear entre duas cores (t = 0 → a, t = 1 → b). */
function mix(a, b, t) {
	const ca = parseColor(a);
	const cb = parseColor(b);
	const u = clamp01(t);
	return toHex(ca[0] + (cb[0] - ca[0]) * u, ca[1] + (cb[1] - ca[1]) * u, ca[2] + (cb[2] - ca[2]) * u, ca[3] + (cb[3] - ca[3]) * u);
}
/** Luminância relativa aproximada (0–1). */
function luminance(c) {
	const [r, g, b] = parseColor(c);
	return (.2126 * r + .7152 * g + .0722 * b) / 255;
}
const rampCache = /* @__PURE__ */ new Map();
function ramp(base, step = .08) {
	const key = `${base}|${step}`;
	let r = rampCache.get(key);
	if (!r) {
		r = {
			hi: shade(base, step * 2),
			lt: shade(base, step),
			base,
			dk: shade(base, -step),
			dd: shade(base, -step * 2)
		};
		rampCache.set(key, r);
	}
	return r;
}
/** Cor de contorno: versão bem escura da cor vizinha, puxada para o cinza-azulado padrão. */
const OUTLINE = "#272b3b";
const outlineCache = /* @__PURE__ */ new Map();
function outlineFor(r, g, b) {
	const key = r << 16 | g << 8 | b;
	let v = outlineCache.get(key);
	if (!v) {
		v = mix(shade(toHex(r, g, b), -.45), OUTLINE, .7);
		outlineCache.set(key, v);
	}
	return v;
}
// client/src/art/core/pixbuf.ts
var PixelBuf = class PixelBuf {
	w;
	h;
	data;
	/**
	* Origem de desenho: todas as operações de pintura (set, rect, stamp, draw, shadow...) somam
	* (ox, oy). Operações globais (outline, bounds, crop) usam coordenadas absolutas.
	*/
	ox = 0;
	oy = 0;
	constructor(w, h) {
		this.w = w;
		this.h = h;
		this.data = new Uint8ClampedArray(w * h * 4);
	}
	inside(x, y) {
		return x >= 0 && y >= 0 && x < this.w && y < this.h;
	}
	alpha(x, y) {
		const xi = x + this.ox;
		const yi = y + this.oy;
		if (!this.inside(xi, yi)) return 0;
		return this.data[(yi * this.w + xi) * 4 + 3];
	}
	/** Pinta um pixel; cores com alfa < 1 são compostas por cima (source-over). */
	set(x, y, c) {
		if (!c) return;
		const xi = Math.floor(x) + this.ox;
		const yi = Math.floor(y) + this.oy;
		if (!this.inside(xi, yi)) return;
		const [r, g, b, a] = parseColor(c);
		this.blend(xi, yi, r, g, b, a);
	}
	/** Escrita rápida de cor opaca já convertida (sem parse nem mistura); respeita a origem. */
	put(x, y, c) {
		const xi = x + this.ox;
		const yi = y + this.oy;
		if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
		const i = (yi * this.w + xi) * 4;
		this.data[i] = c[0];
		this.data[i + 1] = c[1];
		this.data[i + 2] = c[2];
		this.data[i + 3] = c[3];
	}
	blend(x, y, r, g, b, a) {
		const i = (y * this.w + x) * 4;
		const d = this.data;
		if (a >= 255) {
			d[i] = r;
			d[i + 1] = g;
			d[i + 2] = b;
			d[i + 3] = 255;
			return;
		}
		if (a <= 0) return;
		const sa = a / 255;
		const da = d[i + 3] / 255;
		const oa = sa + da * (1 - sa);
		d[i] = (r * sa + d[i] * da * (1 - sa)) / oa;
		d[i + 1] = (g * sa + d[i + 1] * da * (1 - sa)) / oa;
		d[i + 2] = (b * sa + d[i + 2] * da * (1 - sa)) / oa;
		d[i + 3] = oa * 255;
	}
	/** Pinta POR BAIXO do que já existe (destination-over) — usado em sombras de contato. */
	under(x, y, c) {
		const xi = Math.floor(x) + this.ox;
		const yi = Math.floor(y) + this.oy;
		if (!this.inside(xi, yi)) return;
		const i = (yi * this.w + xi) * 4;
		const d = this.data;
		const [r, g, b, a] = parseColor(c);
		const da = d[i + 3] / 255;
		if (da >= 1) return;
		const sa = a / 255 * (1 - da);
		const oa = da + sa;
		if (oa <= 0) return;
		d[i] = (d[i] * da + r * sa) / oa;
		d[i + 1] = (d[i + 1] * da + g * sa) / oa;
		d[i + 2] = (d[i + 2] * da + b * sa) / oa;
		d[i + 3] = oa * 255;
	}
	clear(x, y) {
		const xi = x + this.ox;
		const yi = y + this.oy;
		if (!this.inside(xi, yi)) return;
		this.data.fill(0, (yi * this.w + xi) * 4, (yi * this.w + xi) * 4 + 4);
	}
	clearRect(x, y, w, h) {
		for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.clear(xx, yy);
	}
	rect(x, y, w, h, c) {
		if (!c || w <= 0 || h <= 0) return;
		for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.set(xx, yy, c);
	}
	/** Linha horizontal inclusiva de x0 a x1. */
	hline(x0, x1, y, c) {
		const a = Math.min(x0, x1);
		const b = Math.max(x0, x1);
		for (let x = a; x <= b; x++) this.set(x, y, c);
	}
	/** Linha vertical inclusiva de y0 a y1. */
	vline(x, y0, y1, c) {
		const a = Math.min(y0, y1);
		const b = Math.max(y0, y1);
		for (let y = a; y <= b; y++) this.set(x, y, c);
	}
	/** Linha de Bresenham (com pincel quadrado opcional de `size` px). */
	line(x0, y0, x1, y1, c, size = 1) {
		let x = Math.round(x0);
		let y = Math.round(y0);
		const xe = Math.round(x1);
		const ye = Math.round(y1);
		const dx = Math.abs(xe - x);
		const dy = -Math.abs(ye - y);
		const sx = x < xe ? 1 : -1;
		const sy = y < ye ? 1 : -1;
		let err = dx + dy;
		for (;;) {
			if (size <= 1) this.set(x, y, c);
			else this.rect(x, y, size, size, c);
			if (x === xe && y === ye) break;
			const e2 = 2 * err;
			if (e2 >= dy) {
				err += dy;
				x += sx;
			}
			if (e2 <= dx) {
				err += dx;
				y += sy;
			}
		}
	}
	/** Elipse preenchida com centro (cx, cy) e raios rx, ry (aceita meios pixels). */
	ellipse(cx, cy, rx, ry, c) {
		if (!c) return;
		for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
			const nx = (x + .5 - cx) / rx;
			const ny = (y + .5 - cy) / ry;
			if (nx * nx + ny * ny <= 1) this.set(x, y, c);
		}
	}
	/** Sombra de contato (elipse) composta por baixo do sprite. */
	shadow(cx, cy, rx, ry, c = "#1c2034", alpha = .22) {
		const [r, g, b] = parseColor(c);
		const col = `rgba(${r},${g},${b},${alpha})`;
		const inner = `rgba(${r},${g},${b},${Math.min(1, alpha * 1.35)})`;
		for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
			const nx = (x + .5 - cx) / rx;
			const ny = (y + .5 - cy) / ry;
			const d = nx * nx + ny * ny;
			if (d <= 1) this.under(x, y, d < .45 ? inner : col);
		}
	}
	/**
	* Carimba um template ASCII: cada caractere é procurado na paleta; '.' e ' ' (ou ausentes) são
	* ignorados. `flip` espelha horizontalmente dentro da largura do template.
	*/
	stamp(rows, x, y, pal, flip = false) {
		for (let r = 0; r < rows.length; r++) {
			const row = rows[r];
			for (let i = 0; i < row.length; i++) {
				const ch = row[i];
				if (ch === "." || ch === " ") continue;
				const col = pal[ch];
				if (!col) continue;
				const cx = flip ? row.length - 1 - i : i;
				this.set(x + cx, y + r, col);
			}
		}
	}
	/** Copia outro buffer por cima deste (com alfa), opcionalmente espelhado. */
	draw(src, dx, dy, flip = false) {
		for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
			const i = (y * src.w + x) * 4;
			const a = src.data[i + 3];
			if (!a) continue;
			const tx = dx + this.ox + (flip ? src.w - 1 - x : x);
			const ty = dy + this.oy + y;
			if (!this.inside(tx, ty)) continue;
			this.blend(tx, ty, src.data[i], src.data[i + 1], src.data[i + 2], a);
		}
	}
	flipped() {
		const out = new PixelBuf(this.w, this.h);
		out.draw(this, 0, 0, true);
		return out;
	}
	/** Recorta uma região em um novo buffer. */
	crop(x, y, w, h) {
		const out = new PixelBuf(w, h);
		for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
			if (!this.inside(x + xx, y + yy)) continue;
			const si = ((y + yy) * this.w + (x + xx)) * 4;
			const di = (yy * w + xx) * 4;
			out.data[di] = this.data[si];
			out.data[di + 1] = this.data[si + 1];
			out.data[di + 2] = this.data[si + 2];
			out.data[di + 3] = this.data[si + 3];
		}
		return out;
	}
	/**
	* Contorno automático de 1px (vizinhança 4) ao redor dos pixels opacos: usa uma versão escura da
	* cor vizinha mais escura, puxada para o cinza-azulado padrão (nunca preto puro).
	* `only` restringe a uma região (x, y, w, h).
	*/
	outline(only) {
		const { w, h } = this;
		const src = this.data.slice();
		const x0 = only ? Math.max(0, only.x) : 0;
		const y0 = only ? Math.max(0, only.y) : 0;
		const x1 = only ? Math.min(w, only.x + only.w) : w;
		const y1 = only ? Math.min(h, only.y + only.h) : h;
		const opaque = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] >= 160;
		for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
			const i = (y * w + x) * 4;
			if (src[i + 3] >= 160) continue;
			let best = -1;
			let bestLum = 1e9;
			const tryN = (nx, ny) => {
				if (!opaque(nx, ny)) return;
				const j = (ny * w + nx) * 4;
				const lum = src[j] * .3 + src[j + 1] * .59 + src[j + 2] * .11;
				if (lum < bestLum) {
					bestLum = lum;
					best = j;
				}
			};
			tryN(x, y - 1);
			tryN(x - 1, y);
			tryN(x + 1, y);
			tryN(x, y + 1);
			if (best < 0) continue;
			const [r, g, b] = parseColor(outlineFor(src[best], src[best + 1], src[best + 2]));
			this.data[i] = r;
			this.data[i + 1] = g;
			this.data[i + 2] = b;
			this.data[i + 3] = 255;
		}
	}
	/** Caixa delimitadora dos pixels visíveis, ou null se vazio. */
	bounds() {
		let minX = this.w;
		let minY = this.h;
		let maxX = -1;
		let maxY = -1;
		for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
			if (this.data[(y * this.w + x) * 4 + 3] === 0) continue;
			if (x < minX) minX = x;
			if (x > maxX) maxX = x;
			if (y < minY) minY = y;
			if (y > maxY) maxY = y;
		}
		return maxX < 0 ? null : {
			x: minX,
			y: minY,
			w: maxX - minX + 1,
			h: maxY - minY + 1
		};
	}
	/** Quantidade de pixels visíveis (alfa > 0). */
	countOpaque() {
		let n = 0;
		for (let i = 3; i < this.data.length; i += 4) if (this.data[i]) n++;
		return n;
	}
};
/** Origem da grade da cabeça (coluna 0, linha 0) em pé. */
const HX = 5;
const HY = 3;
const POSE_FRAMES = {
	stand: 2,
	walk: 4,
	run: 4,
	sit: 2,
	type: 4,
	sleep: 2,
	drink: 2,
	use: 2,
	raise_hand: 2,
	talk: 2,
	stretch: 2,
	read: 2,
	play: 2,
	wait: 2,
	cheer: 2,
	laugh: 2,
	game: 2,
	rps: 2,
	groom: 2,
	sulk: 2
};
const SEATED_ONLY = /* @__PURE__ */ new Set([
	"sit",
	"type",
	"sleep",
	"wait"
]);
const NEVER_SEATED = /* @__PURE__ */ new Set([
	"walk",
	"run",
	"stretch",
	"play",
	"groom"
]);
/** Poses que posicionam as mãos (e o item) por conta própria: a lógica genérica de itens não mexe nelas. */
const OWN_HANDS = /* @__PURE__ */ new Set([
	"play",
	"drink",
	"raise_hand",
	"stretch",
	"cheer",
	"laugh",
	"game",
	"rps",
	"groom",
	"sulk"
]);
/** Gestos do jokenpô (a mão vira pedra, papel ou tesoura). */
const GESTURES = /* @__PURE__ */ new Set([
	"rock",
	"paper",
	"scissors"
]);
function isSeated(pose, seated) {
	return SEATED_ONLY.has(pose) || !!seated && !NEVER_SEATED.has(pose);
}
const palCache = /* @__PURE__ */ new Map();
function paletteOf(a) {
	let p = palCache.get(a);
	if (p) return p;
	const skin = ramp(a.skin, .07);
	const dark = luminance(a.skin) < .38;
	p = {
		skin,
		hair: ramp(a.hair, .09),
		top: ramp(a.top, .08),
		acc: ramp(a.topAccent, .08),
		bottom: ramp(a.bottom, .07),
		shoes: ramp(a.shoes, .08),
		item: ramp(a.accessoryColor, .1),
		eyeTop: dark ? "#ece8f2" : "#1d1826",
		eyeBot: dark ? mix(a.eyes, "#0c0910", .55) : mix(a.eyes, "#1d1826", .25),
		blush: mix(a.skin, "#ff7a7a", .32),
		mouth: shade(a.skin, -.2),
		mouthOpen: "#7a2e35",
		shaved: mix(a.skin, a.hair, .42),
		stubble: mix(a.skin, a.hair, .3)
	};
	if (palCache.size > 4096) palCache.clear();
	palCache.set(a, p);
	return p;
}
/** Braços retos ao lado do corpo (frente/costas). */
const DOWN_A = { pts: [[6, 18], [6, 22]] };
const DOWN_B = { pts: [[16, 18], [16, 22]] };
function arm(...pts) {
	return { pts };
}
const TWO_HANDED = /* @__PURE__ */ new Set([
	"box",
	"laptop",
	"papers",
	"book"
]);
function makeRig(req, view) {
	const pose = req.pose;
	const n = POSE_FRAMES[pose];
	const f = (Math.floor(req.frame) % n + n) % n;
	const seated = isSeated(pose, req.seated);
	const held = req.held ?? "none";
	const rig = {
		view,
		seated,
		ub: seated ? 4 : 0,
		hd: 0,
		lean: 0,
		legA: {
			dx: 0,
			dy: 0
		},
		legB: {
			dx: 0,
			dy: 0
		},
		armA: view === "side" ? arm([12, 18], [12, 22]) : DOWN_A,
		armB: view === "side" ? arm([10, 18], [10, 22]) : DOWN_B,
		eyes: "open",
		mouth: "none",
		held,
		itemBehind: view === "up",
		twoHands: false,
		itemAt: null,
		toeTap: false,
		tapAt: null,
		kernelAt: null,
		crossFront: null
	};
	const side = view === "side";
	switch (pose) {
		case "stand":
		case "sit":
			if (f === 1) rig.hd = 1;
			break;
		case "walk":
		case "run": {
			const run = pose === "run";
			const amp = run ? 2 : 1;
			if (f === 1 || f === 3) rig.ub -= 1;
			if (side) {
				const sw = [
					amp + 2,
					0,
					-(amp + 2),
					0
				][f];
				rig.legB = {
					dx: -sw,
					dy: f === 3 ? -2 : 0
				};
				rig.legA = {
					dx: sw,
					dy: f === 1 ? -2 : 0
				};
				const hs = [
					-2 - (run ? 1 : 0),
					0,
					2 + (run ? 1 : 0),
					0
				][f];
				rig.armB = arm([10, 18], [10 + hs, run ? 21 : 22]);
				rig.armA = arm([12, 18], [12 - hs, run ? 21 : 22]);
				if (run) rig.lean = -1;
			} else {
				rig.legA.dy = [
					1,
					0,
					0,
					-amp
				][f];
				rig.legB.dy = [
					0,
					-amp,
					1,
					0
				][f];
				const sA = [
					-1,
					0,
					1,
					0
				][f] * (run ? 2 : 1);
				rig.armA = arm([6, 18], [6 - (run ? 1 : 0), 22 + sA]);
				rig.armB = arm([16, 18], [16 + (run ? 1 : 0), 22 - sA]);
			}
			break;
		}
		case "type": {
			const up = f % 2 === 0;
			if (view === "up") {
				rig.armA = arm([7, 19], [5, 21], [6, 18 + (up ? -1 : 0)]);
				rig.armB = arm([15, 19], [17, 21], [16, 18 + (up ? 0 : -1)]);
			} else if (view === "down") {
				rig.armA = arm([6, 18], [6, 21], [8, 22 + (up ? 0 : 1)]);
				rig.armB = arm([16, 18], [16, 21], [14, 22 + (up ? 1 : 0)]);
			} else {
				rig.armB = arm([10, 18], [9, 21], [6, 21 + (up ? 0 : -1)]);
				rig.armA = arm([12, 18], [11, 21], [7, 21 + (up ? -1 : 0)]);
			}
			break;
		}
		case "sleep":
			rig.hd = f === 0 ? 2 : 3;
			rig.eyes = "closed";
			if (view === "down") {
				rig.armA = arm([6, 18], [7, 21], [9, 22]);
				rig.armB = arm([16, 18], [15, 21], [13, 22]);
			}
			break;
		case "raise_hand": {
			const wave = f === 1 ? 1 : 0;
			if (side) rig.armB = arm([10, 18], [4, 14], [3 - wave, 6]);
			else rig.armB = arm([16, 18], [19, 14], [19 + wave, 7 + wave]);
			rig.mouth = view === "down" && f === 0 ? "open" : "none";
			break;
		}
		case "talk":
			rig.mouth = f === 0 ? "open" : "none";
			if (side) rig.armB = arm([10, 18], [9, 21], f === 0 ? [6, 19] : [7, 21]);
			else if (f === 0) rig.armB = arm([16, 18], [17, 21], [18, 19]);
			else rig.armA = arm([6, 18], [5, 21], [4, 19]);
			break;
		case "stretch":
			rig.eyes = "closed";
			rig.mouth = view === "down" ? "open" : "none";
			if (f === 1) rig.ub -= 1;
			if (side) {
				rig.armB = arm([10, 18], [5, 13], [5, f === 0 ? 4 : 3]);
				rig.armA = arm([12, 18], [17, 12], [16, f === 0 ? 4 : 3]);
			} else {
				rig.armA = arm([6, 18], [4, 13], f === 0 ? [5, 5] : [4, 4]);
				rig.armB = arm([16, 18], [18, 13], f === 0 ? [17, 5] : [18, 4]);
			}
			break;
		case "read":
			rig.held = held === "none" ? "book" : held;
			if (f === 1) rig.hd = 1;
			break;
		case "play":
			rig.held = "paddle";
			if (side) rig.armB = f === 0 ? arm([10, 18], [13, 20], [15, 18]) : arm([10, 18], [8, 19], [5, 18]);
			else rig.armB = f === 0 ? arm([16, 18], [18, 20], [19, 18]) : arm([16, 18], [18, 17], [19, 14]);
			break;
		case "use": {
			const p = f === 1 ? 1 : 0;
			if (view === "up") rig.armB = arm([16, 18], [17, 15], [16, 12 - p]);
			else if (view === "down") rig.armB = arm([16, 18], [16, 21], [14, 23 + p]);
			else rig.armB = arm([10, 18], [8, 20], [5 - p, 20]);
			break;
		}
		case "wait":
			waitRig(rig, view, f, held);
			break;
		case "drink": {
			if (held === "none") rig.held = "coffee";
			const up = f === 1;
			if (side) rig.armB = up ? arm([10, 18], [8, 19], [6, 15]) : arm([10, 18], [10, 21], [8, 21]);
			else if (view === "down") rig.armB = up ? arm([16, 18], [16, 19], [13, 15]) : arm([16, 18], [17, 21], [16, 21]);
			else rig.armB = up ? arm([16, 18], [18, 17], [16, 14]) : arm([16, 18], [17, 21], [16, 21]);
			break;
		}
		case "cheer":
			cheerRig(rig, view, f);
			break;
		case "laugh":
			laughRig(rig, view, f);
			break;
		case "game":
			gameRig(rig, view, f);
			break;
		case "rps":
			rpsRig(rig, view, f, held);
			break;
		case "groom":
			groomRig(rig, view, f, held);
			break;
		case "sulk": sulkRig(rig, view, f);
	}
	const h = rig.held;
	if (h !== "none" && !rig.itemAt && !OWN_HANDS.has(pose)) {
		if (TWO_HANDED.has(h) || pose === "read") {
			rig.twoHands = true;
			if (side) {
				rig.armB = arm([10, 18], [10, 21], [7, 21]);
				rig.armA = arm([12, 18], [12, 21], [8, 20]);
			} else {
				rig.armA = arm([6, 18], [6, 20], [8, 21]);
				rig.armB = arm([16, 18], [16, 20], [14, 21]);
			}
		} else if (pose !== "type" && pose !== "use" && pose !== "sleep" && pose !== "talk") {
			if (side) rig.armB = arm([10, 18], [10, 21], [8, 21]);
			else rig.armB = arm([16, 18], [17, 21], [16, 21]);
		}
	}
	if (h === "paddle" && pose !== "play") rig.held = pose === "stand" || pose === "walk" || pose === "run" ? "paddle" : "none";
	return rig;
}
/**
* Pose 'wait' (esperando um shell terminar): sentado e recostado 1px para trás — para cima de frente
* (o encosto fica ao norte), para baixo de costas (encosto ao sul) e para trás no perfil.
* - Com pipoca: balde no colo/abraçado e a mão alternando entre o balde (quadro 0) e a boca (1).
*   De costas o balde fica apoiado ao lado do quadril (fora do encosto) para continuar legível.
* - Sem item: braços cruzados, dedos batendo no braço e a ponta do pé batendo; olhar entediado.
* - Outros itens: como 'sit' segurando o item (a lógica genérica de itens cuida dos braços).
*/
function waitRig(rig, view, f, held) {
	if (view === "down") rig.ub -= 1;
	else if (view === "up") rig.ub += 1;
	else rig.lean = 1;
	const eat = f === 1;
	if (held === "popcorn") {
		rig.itemBehind = false;
		if (view === "down") {
			rig.itemAt = [9, 17];
			rig.armA = arm([6, 18], [6, 21], [9, 21]);
			rig.armB = eat ? arm([16, 18], [17, 19], [11, 15]) : arm([16, 18], [16, 20], [15, 20]);
			rig.mouth = eat ? "none" : "open";
			if (eat) rig.kernelAt = [11, 14];
		} else if (view === "up") {
			rig.itemAt = [0, 18];
			rig.armB = arm([16, 18], [16, 22]);
			rig.armA = eat ? arm([6, 18], [3, 16], [6, 13]) : arm([6, 18], [4, 20], [3, 18]);
		} else {
			rig.itemAt = [3, 18];
			rig.armA = arm([12, 18], [12, 21], [8, 22]);
			rig.armB = eat ? arm([10, 18], [9, 21], [5, 16]) : arm([10, 18], [10, 21], [6, 19]);
			rig.mouth = eat ? "none" : "open";
			if (eat) rig.kernelAt = [5, 15];
		}
		return;
	}
	if (held !== "none") return;
	const lifted = f === 1;
	rig.eyes = "half";
	rig.toeTap = lifted;
	const tap = lifted ? -1 : 0;
	if (view === "down") rig.crossFront = lifted ? 1 : 0;
	else if (view === "up") {
		rig.armA = arm([6, 18], [4, 20], [6, 22]);
		rig.armB = arm([16, 18], [18, 20], [16, 22]);
		rig.tapAt = [3, 19 + tap];
	} else {
		rig.armA = arm([12, 18], [12, 21], [9, 21]);
		rig.armB = arm([10, 18], [10, 21], [7, 20 + tap]);
	}
}
/**
* 'cheer' (comemorando): os dois braços para o alto em V com os punhos fechados e a boca aberta.
* No quadro 1, pulinho (o corpo inteiro sobe 2 px; sentado, só um quique) e olhos de alegria.
* De perfil o braço de trás passa por trás da cabeça e aparece acima dela.
*/
function cheerRig(rig, view, f) {
	const jump = f === 1;
	rig.mouth = "open";
	if (jump) rig.eyes = "happy";
	if (jump) {
		if (rig.seated) rig.ub -= 1;
		else {
			rig.ub -= 2;
			rig.legA = {
				dx: 0,
				dy: -2
			};
			rig.legB = {
				dx: 0,
				dy: -2
			};
		}
	}
	if (view === "side") {
		rig.armB = jump ? arm([10, 18], [5, 13], [3, 3]) : arm([10, 18], [6, 13], [4, 4]);
		rig.armA = jump ? arm([12, 18], [17, 12], [18, 2]) : arm([12, 18], [16, 12], [17, 3]);
		return;
	}
	rig.armA = jump ? arm([6, 18], [3, 12], [2, 3]) : arm([6, 18], [4, 12], [3, 4]);
	rig.armB = jump ? arm([16, 18], [19, 12], [20, 3]) : arm([16, 18], [18, 12], [19, 4]);
}
/**
* 'laugh' (gargalhando): olhos fechados em arco, boca larga, uma mão na barriga e o corpo
* sacudindo 1 px; no quadro 1 a outra mão bate na coxa e, de perfil, o corpo dobra para a frente.
*/
function laughRig(rig, view, f) {
	rig.eyes = "happy";
	rig.mouth = f === 0 ? "wide" : "open";
	if (f === 0) rig.ub -= 1;
	if (view === "side") {
		rig.lean = f === 0 ? 1 : -1;
		rig.armB = arm([10, 18], [10, 21], [7, 22]);
		rig.armA = f === 0 ? arm([12, 18], [12, 22]) : arm([12, 18], [11, 21], [9, 23]);
		return;
	}
	if (view === "up") {
		rig.armA = arm([6, 18], [4, 21], [7, 22]);
		rig.armB = arm([16, 18], [18, 21], [15, 22]);
		return;
	}
	rig.armB = arm([16, 18], [17, 21], [14, 22]);
	rig.armA = f === 0 ? arm([6, 18], [6, 22]) : arm([6, 18], [5, 21], [4, 23]);
}
/**
* 'game' (videogame): controle nas duas mãos à frente do peito, polegares alternando (uma mão sobe
* 1 px a cada quadro). De perfil o corpo inclina para a tela; de costas só os cotovelos para fora,
* mexendo — o controle fica escondido pelo corpo.
*/
function gameRig(rig, view, f) {
	rig.held = "controller";
	rig.twoHands = true;
	const a = f === 0 ? 0 : 1;
	const b = 1 - a;
	if (view === "down") {
		rig.itemAt = [9, 20];
		rig.armA = arm([6, 18], [6, 20], [8, 20 + a]);
		rig.armB = arm([16, 18], [16, 20], [15, 20 + b]);
		return;
	}
	if (view === "side") {
		rig.lean = -1;
		rig.itemAt = [4, 19];
		rig.armA = arm([12, 18], [11, 21], [7, 20 + a]);
		rig.armB = arm([10, 18], [10, 21], [6, 20 + b]);
		return;
	}
	rig.held = "none";
	rig.twoHands = false;
	rig.armA = arm([6, 18], [4, 20], [7, 21 + a]);
	rig.armB = arm([16, 18], [18, 20], [15, 21 + b]);
}
/**
* 'rps' (pedra-papel-tesoura). Sem gesto: o punho sobe (quadro 0, gritando) e desce (1) na
* contagem. Com gesto: braço estendido para o adversário mostrando a mão — de perfil para a frente,
* de frente diante do peito e de costas para o lado (para continuar legível).
*/
function rpsRig(rig, view, f, held) {
	const reveal = GESTURES.has(held);
	rig.held = reveal ? held : "rock";
	rig.itemBehind = false;
	if (!reveal) {
		const up = f === 0;
		if (view !== "up") rig.mouth = up ? "open" : "none";
		if (view === "side") {
			rig.armB = up ? arm([10, 18], [6, 16], [3, 12]) : arm([10, 18], [6, 18], [3, 16]);
			rig.armA = arm([12, 18], [12, 22]);
		} else if (view === "down") {
			rig.armB = up ? arm([16, 18], [18, 15], [18, 11]) : arm([16, 18], [18, 18], [18, 15]);
			rig.armA = arm([6, 18], [5, 21], [6, 22]);
		} else {
			rig.armB = up ? arm([16, 18], [19, 15], [20, 11]) : arm([16, 18], [19, 18], [20, 15]);
			rig.armA = arm([6, 18], [6, 22]);
		}
		return;
	}
	const bob = f === 1 ? -1 : 0;
	if (view === "side") {
		rig.armB = arm([10, 18], [7, 19], [4, 19 + bob]);
		rig.armA = arm([12, 18], [12, 22]);
	} else if (view === "down") {
		rig.armB = arm([16, 18], [16, 20], [13, 20 + bob]);
		rig.armA = arm([6, 18], [6, 22]);
	} else {
		rig.armB = arm([16, 18], [19, 18], [21, 17 + bob]);
		rig.armA = arm([6, 18], [6, 22]);
	}
}
/**
* 'groom' (diante do espelho): uma mão perto do rosto/cabelo indo e voltando. De costas (o normal,
* virado para o espelho) o cotovelo fica levantado para fora e a mão aparece na lateral da cabeça;
* de frente a mão passa o batom/pente na altura da boca/cabelo.
*/
function groomRig(rig, view, f, held) {
	rig.itemBehind = false;
	const comb = held === "comb";
	if (view === "up") {
		rig.armB = f === 0 ? arm([16, 18], [20, 15], [18, 11]) : arm([16, 18], [20, 14], [17, 9]);
		return;
	}
	if (view === "side") {
		rig.armB = comb ? f === 0 ? arm([10, 18], [8, 15], [9, 9]) : arm([10, 18], [8, 14], [11, 8]) : f === 0 ? arm([10, 18], [9, 17], [6, 15]) : arm([10, 18], [9, 16], [6, 14]);
		return;
	}
	rig.armB = comb ? f === 0 ? arm([16, 18], [19, 14], [18, 9]) : arm([16, 18], [19, 13], [16, 8]) : f === 0 ? arm([16, 18], [18, 17], [14, 15]) : arm([16, 18], [18, 17], [13, 15]);
	if (!comb) rig.mouth = "none";
}
/** 'sulk' (chateado): ombros caídos, cabeça baixa, olhos semicerrados e braços pendurados. */
function sulkRig(rig, view, f) {
	rig.eyes = "half";
	rig.mouth = "frown";
	rig.hd = f === 0 ? 1 : 2;
	if (!rig.seated) rig.ub += 1;
	if (view === "side") {
		rig.lean = -1;
		rig.armB = arm([10, 18], [10, 22]);
		rig.armA = arm([12, 18], [12, 22]);
		return;
	}
	rig.armA = arm([6, 18], [7, 22]);
	rig.armB = arm([16, 18], [15, 22]);
}
/**
* Braços cruzados de frente (pixel a pixel: com mangas compridas o pincel 2x2 some na blusa).
* O antebraço direito da tela passa por cima (linha clara + base), o outro aparece por baixo
* (linha escura); a mão de cima segura o braço esquerdo e bate os dedos; a de baixo espia à direita.
*/
function drawCrossedArms(dc, sleeveCol, sleeve, fingersUp) {
	const { b, p, r } = dc;
	const y = r.ub;
	const sl = sleeveCol;
	const fa = sleeve < 4 ? p.skin : sl;
	const sk = p.skin;
	for (let yy = 18; yy <= 20; yy++) {
		b.set(6, yy + y, yy === 20 ? sl.dk : sl.base);
		b.set(7, yy + y, sl.dk);
		b.set(16, yy + y, sl.base);
		b.set(17, yy + y, yy === 20 ? sl.dd : sl.dk);
	}
	b.hline(8, 15, 21 + y, fa.dk);
	b.set(16, 21 + y, sk.base);
	b.set(17, 21 + y, sk.dk);
	b.hline(8, 17, 19 + y, fa.lt);
	b.hline(8, 17, 20 + y, fa.base);
	b.set(17, 20 + y, fa.dk);
	b.set(12, 20 + y, fa.dk);
	const hy = fingersUp ? 18 : 19;
	b.set(5, hy + y, sk.lt);
	b.set(6, hy + y, sk.base);
	b.set(5, hy + 1 + y, sk.base);
	b.set(6, hy + 1 + y, sk.dk);
	b.set(7, 19 + y, sk.base);
	b.set(7, 20 + y, sk.dk);
}
/** Pincel 2x2 ao longo do caminho do braço: manga até `sleeve` pontos, depois pele; mão no fim. */
function drawArm(dc, a, sleeveCol, sleeve, dim = 0, backShadow = false) {
	const { b, p, r } = dc;
	const pts = [];
	for (let i = 0; i < a.pts.length - 1; i++) {
		const [x0, y0] = a.pts[i];
		const [x1, y1] = a.pts[i + 1];
		const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
		for (let s = i === 0 ? 0 : 1; s <= steps; s++) pts.push([Math.round(x0 + (x1 - x0) * s / Math.max(1, steps)), Math.round(y0 + (y1 - y0) * s / Math.max(1, steps))]);
	}
	if (a.pts.length === 1) pts.push([a.pts[0][0], a.pts[0][1]]);
	const dy = r.ub;
	const lean = r.lean;
	const sk = dim ? ramp(shade(p.skin.base, -dim), .07) : p.skin;
	const sl = dim ? ramp(shade(sleeveCol.base, -dim), .08) : sleeveCol;
	if (backShadow) {
		const sep = shade(sleeveCol.dd, -.06);
		for (const [x, y] of pts) if (b.alpha(x + 2 + lean, y + dy) > 0) b.set(x + 2 + lean, y + dy, sep);
	}
	pts.forEach(([x, y], i) => {
		const last = i === pts.length - 1;
		const isSleeve = i < sleeve && !last;
		const c = isSleeve ? sl : sk;
		b.set(x + lean, y + dy, c.base);
		b.set(x + 1 + lean, y + dy, c.dk);
		b.set(x + lean, y + 1 + dy, isSleeve && i === sleeve - 1 ? c.dk : c.base);
		b.set(x + 1 + lean, y + 1 + dy, c.dk);
	});
	const [hx, hy] = pts[pts.length - 1];
	b.set(hx + lean, hy + dy, sk.lt);
	b.set(hx + 1 + lean, hy + dy, sk.base);
	b.set(hx + lean, hy + 1 + dy, sk.base);
	b.set(hx + 1 + lean, hy + 1 + dy, sk.dk);
}
function sleeveLength(a) {
	switch (a.topStyle) {
		case "tshirt":
		case "polo": return 2;
		case "blouse": return 3;
		default: return 99;
	}
}
function drawLegs(dc) {
	const { b, p, r, a } = dc;
	const pants = p.bottom;
	const sh = p.shoes;
	const style = a.bottomStyle ?? "pants";
	const skinLeg = style !== "pants";
	if (r.view === "side") {
		drawLegsSide(dc, pants, sh, skinLeg);
		return;
	}
	if (r.seated) {
		if (r.view === "down") {
			const y0 = 24 + r.ub;
			const lapTop = style === "skirt" ? p.bottom : pants;
			b.rect(8, y0, 8, 1, lapTop.lt);
			b.rect(8, y0 + 1, 8, 1, lapTop.base);
			b.set(15, y0, lapTop.base);
			b.set(15, y0 + 1, lapTop.dk);
			b.set(11, y0 + 1, lapTop.dk);
			if (skinLeg) {
				b.rect(9, y0 + 2, 2, 1, p.skin.base);
				b.rect(13, y0 + 2, 2, 1, p.skin.dk);
			} else {
				b.rect(8, y0 + 2, 3, 1, pants.dk);
				b.rect(13, y0 + 2, 3, 1, pants.dk);
			}
			b.rect(8, 30, 3, 1, sh.base);
			b.set(8, 30, sh.lt);
			if (r.toeTap) {
				b.rect(13, 29, 3, 1, sh.base);
				b.set(13, 29, sh.lt);
				b.set(14, 30, sh.dk);
			} else {
				b.rect(13, 30, 3, 1, sh.base);
				b.set(13, 30, sh.lt);
			}
		} else {
			const y0 = 24 + r.ub;
			b.rect(8, y0, 8, 2, pants.base);
			b.rect(8, y0 + 1, 8, 1, pants.dk);
			b.set(11, y0, pants.dk);
			b.set(12, y0, pants.dk);
		}
		return;
	}
	const top = 24 + r.ub;
	b.rect(8, top, 8, 2, pants.base);
	b.set(15, top, pants.dk);
	b.set(15, top + 1, pants.dk);
	if (style === "skirt") {
		b.rect(7, top + 2, 10, 1, pants.base);
		b.set(16, top + 2, pants.dk);
		b.rect(8, top + 2, 1, 1, pants.lt);
		b.set(11, top + 1, pants.dk);
		b.set(12, top + 2, pants.dk);
	}
	const leg = (x, dyFoot, shadeRight) => {
		const y1 = 28 + dyFoot;
		for (let y = top + 2; y <= y1; y++) {
			const c = skinLeg && y >= top + 3 ? p.skin : pants;
			b.set(x, y, c.base);
			b.set(x + 1, y, c.base);
			b.set(x + 2, y, shadeRight ? c.dk : c.base);
		}
		b.rect(x, y1 + 1, 3, 1, sh.base);
		b.set(x, y1 + 1, sh.lt);
		b.rect(x, y1 + 2, 3, 1, sh.dk);
	};
	const a1 = r.view === "up" ? r.legB.dy : r.legA.dy;
	const b1 = r.view === "up" ? r.legA.dy : r.legB.dy;
	leg(8, a1, true);
	leg(13, b1, true);
	if (!skinLeg || style === "shorts") {
		b.set(10, top + 2, pants.dk);
		b.set(13, top + 2, pants.base);
	}
}
function drawLegsSide(dc, pants, sh, skinLeg) {
	const { b, p, r, a } = dc;
	const style = a.bottomStyle ?? "pants";
	if (r.seated) {
		const y0 = 24 + r.ub;
		b.rect(7, y0 - 1, 7, 2, pants.base);
		b.rect(7, y0 - 1, 6, 1, pants.lt);
		b.set(13, y0, pants.dk);
		const shin = skinLeg ? p.skin : pants;
		b.rect(7, y0 + 1, 2, 30 - (y0 + 1), shin.base);
		b.set(8, y0 + 1, shin.dk);
		if (r.toeTap) {
			b.rect(5, 29, 2, 1, sh.base);
			b.set(5, 29, sh.lt);
			b.rect(7, 30, 2, 1, sh.base);
		} else {
			b.rect(5, 30, 4, 1, sh.base);
			b.set(5, 30, sh.lt);
		}
		return;
	}
	const top = 24 + r.ub;
	b.rect(9, top, 5, 2, pants.base);
	b.set(9, top, pants.lt);
	b.set(13, top, pants.dk);
	b.set(13, top + 1, pants.dk);
	if (style === "skirt") {
		b.rect(8, top + 1, 7, 2, pants.base);
		b.set(8, top + 1, pants.lt);
		b.set(14, top + 2, pants.dk);
	}
	const leg = (dx, lift, dim) => {
		const pc = dim ? ramp(pants.dk, .07) : pants;
		const sc = dim ? ramp(p.skin.dk, .07) : p.skin;
		const shc = dim ? ramp(sh.dk, .08) : sh;
		const y0 = top + 2;
		const y1 = 28 - lift;
		for (let y = y0; y <= y1; y++) {
			const tt = (y - y0) / Math.max(1, y1 - y0);
			const x = Math.round(10 + dx * tt);
			const c = skinLeg && y >= top + 3 ? sc : pc;
			b.set(x, y, c.lt);
			b.set(x + 1, y, c.base);
			b.set(x + 2, y, c.dk);
		}
		const fx = Math.round(10 + dx);
		b.rect(fx - 1, y1 + 1, 4, 1, shc.base);
		b.set(fx - 1, y1 + 1, shc.lt);
		b.rect(fx - 1, y1 + 2, 4, 1, shc.dk);
	};
	leg(r.legA.dx, -r.legA.dy, true);
	leg(r.legB.dx, -r.legB.dy, false);
}
const MUG = [
	"wwwo",
	"cccw",
	"rrrh",
	"wwwh",
	"www."
];
const CUP = [
	"bbb",
	"www",
	"www",
	".w."
];
function drawItem(dc, x, y) {
	const { b, r } = dc;
	const it = r.held;
	const side = r.view === "side";
	switch (it) {
		case "coffee":
			b.stamp(MUG, x, y, {
				w: "#f4f2ee",
				c: "#6b4226",
				r: "#e2604f",
				h: "#cfcac0",
				o: "#f4f2ee"
			}, side);
			break;
		case "water":
			b.stamp(CUP, x, y, {
				b: "#9ad4f5",
				w: "#eef6fb"
			});
			break;
		case "papers":
			if (side) {
				b.rect(x, y, 2, 6, "#f6f4ee");
				b.vline(x + 1, y, y + 5, "#d9d5cb");
			} else {
				b.rect(x + 1, y - 1, 6, 6, "#e7e3d8");
				b.rect(x, y, 6, 6, "#f8f6f0");
				for (let i = 0; i < 3; i++) b.hline(x + 1, x + 3 + i % 2, y + 1 + i * 2, "#a6b0c0");
			}
			break;
		case "book":
			if (side) {
				b.rect(x, y, 2, 6, "#3f63a8");
				b.vline(x + 1, y + 1, y + 4, "#f2efe6");
			} else if (r.view === "down" && r.twoHands) {
				b.rect(x, y, 8, 5, "#f6f3ea");
				b.vline(x + 3, y, y + 4, "#cfc8b8");
				b.vline(x + 4, y, y + 4, "#e2dccd");
				for (let i = 0; i < 2; i++) {
					b.hline(x + 1, x + 2, y + 1 + i * 2, "#a8b0bf");
					b.hline(x + 5, x + 6, y + 1 + i * 2, "#a8b0bf");
				}
				b.hline(x, x + 7, y + 5, "#3f63a8");
			} else {
				b.rect(x, y, 5, 6, "#3f63a8");
				b.rect(x + 1, y + 1, 3, 1, "#f2c14e");
				b.vline(x + 4, y, y + 5, "#2d4a85");
			}
			break;
		case "laptop":
			if (side) {
				b.rect(x, y, 2, 7, "#aeb6c2");
				b.vline(x, y, y + 6, "#d3d8df");
			} else {
				b.rect(x, y, 8, 5, "#b9c0cb");
				b.hline(x, x + 7, y, "#d9dee5");
				b.rect(x + 3, y + 2, 2, 1, "#eef1f5");
				b.hline(x, x + 7, y + 4, "#8d96a5");
			}
			break;
		case "box": {
			const w = side ? 6 : 10;
			b.rect(x, y, w, 7, "#c99a5e");
			b.hline(x, x + w - 1, y, "#dcb27a");
			b.hline(x, x + w - 1, y + 6, "#a87b45");
			b.rect(x + Math.floor(w / 2) - 1, y, 2, 7, "#e8d3a8");
			b.vline(x + w - 1, y + 1, y + 5, "#b3854d");
			break;
		}
		case "paddle":
			b.stamp([
				".rr.",
				"rRrr",
				"rrrd",
				".rd.",
				".h..",
				".h.."
			], x, y, {
				r: "#d64545",
				R: "#ef7a6a",
				d: "#a83232",
				h: "#6b4a32"
			}, side);
			break;
		case "popcorn":
			b.stamp(POPCORN, x, y, POPCORN_PAL);
			break;
		case "controller":
			b.stamp(side ? CONTROLLER_SIDE : CONTROLLER, x, y, CONTROLLER_PAL);
			break;
		case "phone":
			b.stamp(side ? PHONE_SIDE : PHONE, x, y, PHONE_PAL);
			break;
		case "lipstick":
			if (r.view !== "up") b.stamp(["rgG"], x, y, {
				r: "#d8365a",
				g: "#f0c75a",
				G: "#b38a2e"
			});
			break;
		case "comb":
			b.stamp(["cccc", "c.c."], x, y, { c: "#3d4252" });
			break;
		case "rock":
		case "paper":
		case "scissors": drawGesture(dc, it, x, y);
	}
}
/** Controle de videogame (7x3): corpo grafite com brilho, direcional escuro e dois botões. */
const CONTROLLER = [
	".hLLLL.",
	"LdLLrbL",
	"cc...cc"
];
const CONTROLLER_SIDE = ["hLL", "cLr"];
const CONTROLLER_PAL = {
	L: "#4c5263",
	h: "#737b8f",
	d: "#1d2029",
	r: "#e8545a",
	b: "#4f8fe6",
	c: "#363b48"
};
/** Celular (3x5) com a tela azul acesa; de perfil (2x4), a borda com a tela virada para o rosto. */
const PHONE = [
	"dDd",
	"dBd",
	"dbd",
	"dbd",
	"ddd"
];
const PHONE_SIDE = [
	"dB",
	"db",
	"db",
	"dd"
];
const PHONE_PAL = {
	d: "#2b2f3a",
	D: "#5a6172",
	b: "#6fbdf0",
	B: "#c8eaff"
};
const GESTURE_SIDE = {
	rock: {
		rows: [
			".LLs",
			"LsLs",
			"sssS",
			".SS."
		],
		dx: -2,
		dy: -1
	},
	paper: {
		rows: [
			"..L.L.",
			"L.L.Ls",
			".LsLss",
			"LsssSS",
			".SSSS."
		],
		dx: -4,
		dy: -3
	},
	scissors: {
		rows: [
			"L....",
			".L...",
			"..Lss",
			".SsSS",
			"S...."
		],
		dx: -3,
		dy: -2
	}
};
const GESTURE_FRONT = {
	rock: {
		rows: [
			".LL.",
			"LsLs",
			"sSsS",
			".SS."
		],
		dx: -1,
		dy: -1
	},
	paper: {
		rows: [
			"L.L.L",
			"L.L.s",
			"sLsLs",
			"sssss",
			"SsssS",
			".SSS."
		],
		dx: -2,
		dy: -4
	},
	scissors: {
		rows: [
			"L...s",
			"L...s",
			".L.s.",
			".LsS.",
			".sSS.",
			"..S.."
		],
		dx: -2,
		dy: -4
	}
};
function drawGesture(dc, kind, hx, hy) {
	const { b, p, r } = dc;
	const pal = {
		L: p.skin.lt,
		s: p.skin.base,
		S: p.skin.dk
	};
	let rows;
	let x0;
	let flip = false;
	if (r.view === "down") {
		const g = GESTURE_FRONT[kind];
		rows = g.rows;
		x0 = hx + g.dx;
		hy += g.dy;
	} else {
		const g = GESTURE_SIDE[kind];
		rows = g.rows;
		flip = r.view === "up";
		x0 = flip ? hx - g.dx - rows[0].length + 2 : hx + g.dx;
		hy += g.dy;
	}
	b.stamp(rows, x0, hy, pal, flip);
	const ink = mix(p.skin.dd, "#1d2433", .45);
	const w = rows[0].length;
	const on = (cx, cy) => {
		if (cy < 0 || cy >= rows.length || cx < 0 || cx >= w) return false;
		const ch = rows[cy][flip ? w - 1 - cx : cx];
		return ch !== "." && ch !== " ";
	};
	const skins = [
		p.skin.lt,
		p.skin.base,
		p.skin.dk,
		p.skin.hi
	].map(hexKey);
	for (let cy = -1; cy <= rows.length; cy++) for (let cx = -1; cx <= w; cx++) {
		if (on(cx, cy)) continue;
		if (!(on(cx - 1, cy) || on(cx + 1, cy) || on(cx, cy - 1) || on(cx, cy + 1))) continue;
		const X = x0 + cx;
		const Y = hy + cy;
		if (b.alpha(X, Y) < 160 || skins.includes(pixelKey(b, X, Y))) continue;
		b.set(X, Y, ink);
	}
}
function hexKey(c) {
	const m = /^#([0-9a-f]{6})$/i.exec(c);
	return m ? parseInt(m[1], 16) : -1;
}
function pixelKey(b, x, y) {
	const xi = x + b.ox;
	const yi = y + b.oy;
	if (!b.inside(xi, yi)) return -1;
	const i = (yi * b.w + xi) * 4;
	return b.data[i] << 16 | b.data[i + 1] << 8 | b.data[i + 2];
}
/**
* Balde de pipoca (6x7, canto superior esquerdo = início da pipoca): pipocas transbordando por cima,
* aro claro e listras verticais vermelho/branco que afinam para baixo. Luz do alto-esquerda.
*/
const POPCORN = [
	".pk.p.",
	"kpypkK",
	"aAAAAa",
	"lwrwrW",
	"lwrwrW",
	"lwrwrW",
	".wrwr."
];
const POPCORN_PAL = {
	p: "#fff9e6",
	k: "#f3e3b8",
	K: "#e2cc92",
	y: "#ffd75e",
	a: "#e9e3d6",
	A: "#fbf8f1",
	l: "#ef6457",
	r: "#d8413f",
	w: "#f6f1e6",
	W: "#cfc6b6"
};
/** Posição do item em relação à mão (mão = último ponto do braço B, em coordenadas desenhadas). */
function itemPos(dc) {
	const { r } = dc;
	const it = r.held;
	if (it === "none") return null;
	if (r.itemAt) return [r.itemAt[0] + r.lean, r.itemAt[1] + r.ub];
	const hand = r.armB.pts[r.armB.pts.length - 1];
	const hx = hand[0] + r.lean;
	const hy = hand[1] + r.ub;
	if (GESTURES.has(it)) return [hx, hy];
	if (r.twoHands) {
		if (r.view === "side") return [hx - 2, hy - 3];
		const y = 18 + r.ub + 1;
		if (it === "phone") return [10, y];
		if (it === "box") return [7, y];
		if (it === "laptop") return [8, y + 1];
		if (it === "book" && r.view === "down") return [8, y + 1];
		return [9, y];
	}
	switch (it) {
		case "coffee": return r.view === "side" ? [hx - 3, hy - 3] : [hx, hy - 3];
		case "water": return r.view === "side" ? [hx - 2, hy - 3] : [hx, hy - 3];
		case "paddle": return r.view === "side" ? [hx - 2, hy - 5] : [hx + 1, hy - 4];
		case "popcorn": return r.view === "side" ? [hx - 5, hy - 4] : [hx + 1, hy - 4];
		case "controller": return r.view === "side" ? [hx - 2, hy] : [hx - 2, hy];
		case "phone": return r.view === "side" ? [hx - 2, hy - 3] : [hx, hy - 4];
		case "lipstick": return r.view === "side" ? [hx - 2, hy + 1] : [hx - 2, hy + 1];
		case "comb": return [hx - 1, hy - 2];
		default: return [hx, hy - 2];
	}
}
/** Usa o mesmo rig da cabeça para acompanhar quique, cochilo e poses sentadas. */
function drawCostume(dc, costume) {
	if (!costume) return;
	const { b, r } = dc;
	const x = HX + r.lean;
	const y = HY + r.ub + r.hd;
	if (costume === "santa") {
		b.rect(x + 2, y, 9, 4, "#c93945");
		b.rect(x + 4, y - 2, 5, 2, "#e95452");
		b.rect(x + 9, y - 1, 3, 3, "#a82436");
		b.rect(x + 11, y + 1, 3, 3, "#fff3d9");
		b.rect(x + 1, y + 4, 11, 2, "#fff3d9");
		b.hline(x + 2, x + 10, y + 5, "#ddd9cb");
	} else if (costume === "witch") {
		b.rect(x + 6, y - 2, 2, 2, "#50336f");
		b.rect(x + 5, y, 4, 2, "#69428e");
		b.rect(x + 3, y + 2, 7, 3, "#50336f");
		b.hline(x + 3, x + 9, y + 4, "#e9a548");
		b.rect(x - 1, y + 5, 15, 2, "#372641");
		b.set(x + 7, y + 4, "#ffe0a3");
	} else if (costume === "pumpkin") {
		b.rect(x + 6, y - 2, 2, 3, "#47754b");
		b.rect(x + 2, y + 1, 10, 4, "#ed963c");
		b.rect(x + 1, y + 2, 12, 3, "#dc792e");
		b.vline(x + 4, y + 1, y + 4, "#f9ae48");
		b.vline(x + 8, y + 1, y + 4, "#f9ae48");
		b.hline(x + 2, x + 11, y + 5, "#8d4930");
	} else {
		b.rect(x, y + 12, 2, 5, "#702743");
		b.rect(x + 12, y + 12, 2, 5, "#702743");
	}
}
const shells = [
	"#F2A65A",
	"#5FD3B0",
	"#A98BFF",
	"#9DB3C6"
];
function robotHead({ b, r, p, a }) {
	const role = a.bspa ?? 0, small = role === 3 ? 1 : 0;
	const x = 5 + r.lean + small, y = 7 + r.ub + r.hd + small * 2, w = 14 - small * 2, h = 11 - small * 2;
	const t = p.top, mid = x + w / 2, led = "#60F5FF", glass = "#102335";
	b.rect(x + 1, y, w - 2, h, t.dk);
	b.rect(x, y + 1, w, h - 2, t.dk);
	b.rect(x + 1, y + 1, w - 2, h - 3, t.base);
	b.rect(x + 2, y, w - 4, 1, t.lt);
	b.rect(mid - 1, y - 3, 2, 3, t.dk);
	if (role === 0) {
		b.rect(mid - 1, y - 5, 3, 3, "#FFDE79");
		for (const [dx, dy] of [
			[0, -6],
			[-2, -5],
			[2, -5],
			[-1, -2],
			[1, -2]
		]) b.set(mid + dx, y + dy, "#FFDE79");
	} else {
		if (role === 2) b.clearRect(mid - 1, y - 3, 2, 2);
		b.rect(mid - 1, y - (role === 2 ? 6 : 4), 3, 2, t.base);
	}
	if (r.view === "up") {
		b.rect(mid - 3, y + 4, 6, 1, t.dk);
		b.rect(mid - 3, y + 6, 6, 1, t.dk);
		b.set(mid + 3, y + 4, led);
		return;
	}
	const side = r.view === "side", left = side ? x : x + 1;
	b.rect(left, y + 3, side ? 7 : w - 2, h - 5, glass);
	if (role === 1) b.rect(left + 1, y + 2, side ? 5 : w - 4, 1, glass);
	if (side) b.rect(x + w - 4, y + 4, 3, 4, t.dk);
	for (const u of side ? [x + 2] : [x + 3, x + w - 5]) {
		const open = r.eyes !== "closed" && r.eyes !== "happy";
		b.rect(u, y + 4, 2, open && !small ? 3 : 1, led);
		if (open) b.set(u, y + 4, "#EBFFFF");
	}
}
function robotBody({ b, p, r }) {
	const x = 8 + r.lean, y = 18 + r.ub;
	b.rect(x, y, 8, 6, p.top.dk);
	b.rect(x + 1, y, 6, 5, p.top.base);
	b.rect(x + 2, y + 1, 4, 3, "#102335");
	b.rect(x + 3, y + 2, 2, 1, "#60F5FF");
}
function renderCharacter(req) {
	if (req.dir === "right") {
		const left = renderCharacter({
			...req,
			dir: "left"
		});
		return {
			buf: left.buf.flipped(),
			ax: 24 - left.ax,
			ay: left.ay
		};
	}
	const view = req.dir === "up" ? "up" : req.dir === "down" ? "down" : "side";
	const b = new PixelBuf(24, 34);
	const a = req.appearance;
	const shell = ramp(shells[a.bspa ?? 0], .1);
	const dc = {
		b,
		a,
		p: {
			...paletteOf(a),
			skin: shell,
			top: shell,
			bottom: ramp("#516D8B", .08),
			shoes: ramp("#243B53", .08)
		},
		r: makeRig(req, view)
	};
	const r = dc.r;
	const sleeve = sleeveLength(a);
	const sr = dc.p.top;
	const ip = itemPos(dc);
	if (req.costume === "vampire") {
		b.rect(5 + r.lean, 18 + r.ub, 14, 8, "#35283e");
		b.rect(6 + r.lean, 19 + r.ub, 12, 6, "#702743");
	}
	if (ip && r.itemBehind) drawItem(dc, ip[0], ip[1]);
	const headStack = () => {
		robotHead(dc);
		drawCostume(dc, req.costume);
	};
	if (view !== "side" && r.itemAt) {
		drawLegs(dc);
		robotBody(dc);
		if (view === "up") {
			if (ip) drawItem(dc, ip[0], ip[1]);
			drawArm(dc, r.armA, sr, sleeve);
			drawArm(dc, r.armB, sr, sleeve);
			headStack();
		} else {
			headStack();
			if (ip) drawItem(dc, ip[0], ip[1]);
			drawArm(dc, r.armA, sr, sleeve);
			drawArm(dc, r.armB, sr, sleeve);
		}
	} else if (view === "side") {
		drawArm(dc, r.armA, sr, sleeve, .08);
		drawLegs(dc);
		robotBody(dc);
		robotHead(dc);
		drawCostume(dc, req.costume);
		if (ip && !r.itemBehind) drawItem(dc, ip[0], ip[1]);
		drawArm(dc, r.armB, sr, sleeve, 0, true);
	} else {
		drawLegs(dc);
		const armsBehindHead = r.view === "up" && (req.pose === "type" || req.pose === "use" || req.pose === "drink");
		robotBody(dc);
		if (armsBehindHead) {
			drawArm(dc, r.armA, sr, sleeve);
			drawArm(dc, r.armB, sr, sleeve);
		}
		const raisedHigh = (arm) => arm.pts[arm.pts.length - 1][1] < 16;
		if (r.crossFront === null && !armsBehindHead) {
			if (!raisedHigh(r.armA)) drawArm(dc, r.armA, sr, sleeve);
			if (!raisedHigh(r.armB) && !(ip && !r.itemBehind && r.twoHands)) drawArm(dc, r.armB, sr, sleeve);
		}
		robotHead(dc);
		drawCostume(dc, req.costume);
		if (r.crossFront !== null) drawCrossedArms(dc, sr, sleeve, r.crossFront === 1);
		if (ip && !r.itemBehind) {
			drawItem(dc, ip[0], ip[1]);
			if (r.twoHands) {
				drawArm(dc, r.armA, sr, sleeve);
				drawArm(dc, r.armB, sr, sleeve);
			}
		}
		if (!armsBehindHead && r.crossFront === null) {
			if (raisedHigh(r.armA)) drawArm(dc, r.armA, sr, sleeve);
			if (raisedHigh(r.armB)) drawArm(dc, r.armB, sr, sleeve);
		}
	}
	if (r.tapAt) {
		const [tx, ty] = r.tapAt;
		b.set(tx + r.lean, ty + r.ub, dc.p.skin.base);
		b.set(tx + r.lean, ty + 1 + r.ub, dc.p.skin.dk);
	}
	if (r.kernelAt) {
		const [kx, ky] = r.kernelAt;
		b.set(kx + r.lean, ky + r.ub, POPCORN_PAL.p);
		b.set(kx + 1 + r.lean, ky + r.ub, POPCORN_PAL.y);
	}
	b.outline();
	if (!r.seated) b.shadow(12, 30.5, 6, 2, "#1c2034", .2);
	return {
		buf: b,
		ax: 12,
		ay: 31
	};
}
// bspa-test.ts
const s = {
	rooms: [{
		id: "p",
		name: "P",
		slot: 0,
		seed: 1
	}],
	agents: Array.from({ length: 15 }, (_, i) => ({
		roomId: "p",
		id: String(i),
		status: "working"
	}))
};
const result = wings(s, /* @__PURE__ */ new Set());
assert.deepEqual(result.rooms.map((r) => result.agents.filter((a) => a.roomId === r.id).length), [
	6,
	6,
	3
]);
assert.equal(s.rooms.length, 1);
let count = 0;
for (const [bspa, account] of [
	"bspa-lider",
	"bspa-t2",
	"bspa-t3",
	"bspa-aux"
].entries()) {
	assert.equal(team({ account }), bspa);
	const appearance = {
		bspa,
		eyes: "#60F5FF",
		top: "#555555",
		topAccent: "#555555",
		hair: "#555555",
		skin: "#555555",
		bottom: "#555555",
		shoes: "#555555",
		accessoryColor: "#555555"
	};
	for (const [pose, n] of Object.entries(POSE_FRAMES)) for (let frame = 0; frame < n; frame++) for (const dir of [
		"up",
		"down",
		"left",
		"right"
	]) {
		const sprite = renderCharacter({
			appearance,
			pose,
			dir,
			frame
		});
		assert(sprite.buf.data.some((x) => x));
		count++;
	}
}
console.log(count, "frames OK");
export {};
