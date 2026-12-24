// Palettes the lessons teach. They are content, not theme: the page's own colours are the `--series-*`
// tokens in app.css. Each value is pinned in palettes.test.ts against the library that defines it.

/** matplotlib's default colour cycle (`tab10`), what `plt.plot`/`plt.bar` use for series 1, 2, 3, … */
export const TAB10 = [
	'#1f77b4',
	'#ff7f0e',
	'#2ca02c',
	'#d62728',
	'#9467bd',
	'#8c564b',
	'#e377c2',
	'#7f7f7f',
	'#bcbd22',
	'#17becf'
];

/**
 * seaborn's `"deep"` palette. It becomes the default (`sns.color_palette()`, any `hue` without `palette=`)
 * only after `sns.set_theme()`; before that seaborn takes matplotlib's cycle, `TAB10`.
 */
export const SEABORN_DEEP = [
	'#4c72b0',
	'#dd8452',
	'#55a868',
	'#c44e52',
	'#8172b3',
	'#937860',
	'#da8bc3',
	'#8c8c8c',
	'#ccb974',
	'#64b5cd'
];

/** plotly's default qualitative sequence (`plotly.colors.qualitative.Plotly`, template `plotly`). */
export const PLOTLY = [
	'#636efa',
	'#ef553b',
	'#00cc96',
	'#ab63fa',
	'#ffa15a',
	'#19d3f3',
	'#ff6692',
	'#b6e880',
	'#ff97ff',
	'#fecb52'
];

/** Vega's `tableau10` scheme, Altair's default for nominal colour. */
export const TABLEAU10 = [
	'#4c78a8',
	'#f58518',
	'#e45756',
	'#72b7b2',
	'#54a24b',
	'#eeca3b',
	'#b279a2',
	'#ff9da6',
	'#9d755d',
	'#bab0ac'
];

/**
 * seaborn's `"colorblind"` palette (`sns.color_palette("colorblind")`): ten colours chosen to stay apart
 * for red–green colour vision deficiency, close to Okabe & Ito's (blue, orange, bluish green, vermilion, …).
 */
export const SEABORN_COLORBLIND = [
	'#0173b2',
	'#de8f05',
	'#029e73',
	'#d55e00',
	'#cc78bc',
	'#ca9161',
	'#fbafe4',
	'#949494',
	'#ece133',
	'#56b4e9'
];

function unpack(hex: string): string[] {
	return Array.from({ length: hex.length / 6 }, (_, i) => '#' + hex.slice(6 * i, 6 * i + 6));
}

/** `matplotlib.colormaps['viridis']` sampled at 256 points: perceptually uniform, readable in grey. */
export const VIRIDIS = unpack(
	'44015444025645045745055946075a46085c460a5d460b5e470d60470e61471063471164471365481467481668' +
		'48176948186a481a6c481b6d481c6e481d6f481f70482071482173482374482475482576482677482878482979' +
		'472a7a472c7a472d7b472e7c472f7d46307e46327e46337f463480453581453781453882443983443a83443b84' +
		'433d84433e85423f854240864241864142874144874045884046883f47883f48893e49893e4a893e4c8a3d4d8a' +
		'3d4e8a3c4f8a3c508b3b518b3b528b3a538b3a548c39558c39568c38588c38598c375a8c375b8d365c8d365d8d' +
		'355e8d355f8d34608d34618d33628d33638d32648e32658e31668e31678e31688e30698e306a8e2f6b8e2f6c8e' +
		'2e6d8e2e6e8e2e6f8e2d708e2d718e2c718e2c728e2c738e2b748e2b758e2a768e2a778e2a788e29798e297a8e' +
		'297b8e287c8e287d8e277e8e277f8e27808e26818e26828e26828e25838e25848e25858e24868e24878e23888e' +
		'23898e238a8d228b8d228c8d228d8d218e8d218f8d21908d21918c20928c20928c20938c1f948c1f958b1f968b' +
		'1f978b1f988b1f998a1f9a8a1e9b8a1e9c891e9d891f9e891f9f881fa0881fa1881fa1871fa28720a38620a486' +
		'21a58521a68522a78522a88423a98324aa8325ab8225ac8226ad8127ad8128ae8029af7f2ab07f2cb17e2db27d' +
		'2eb37c2fb47c31b57b32b67a34b67935b77937b87838b9773aba763bbb753dbc743fbc7340bd7242be7144bf70' +
		'46c06f48c16e4ac16d4cc26c4ec36b50c46a52c56954c56856c66758c7655ac8645cc8635ec96260ca6063cb5f' +
		'65cb5e67cc5c69cd5b6ccd5a6ece5870cf5773d05675d05477d1537ad1517cd2507fd34e81d34d84d44b86d549' +
		'89d5488bd6468ed64590d74393d74195d84098d83e9bd93c9dd93ba0da39a2da37a5db36a8db34aadc32addc30' +
		'b0dd2fb2dd2db5de2bb8de29bade28bddf26c0df25c2df23c5e021c8e020cae11fcde11dd0e11cd2e21bd5e21a' +
		'd8e219dae319dde318dfe318e2e418e5e419e7e419eae51aece51befe51cf1e51df4e61ef6e620f8e621fbe723' +
		'fde725'
);

/** `matplotlib.colormaps['jet']` at 256 points: the rainbow map chapter 3 takes apart. */
export const JET = unpack(
	'00008000008400008900008d00009200009600009b00009f0000a40000a80000ad0000b20000b60000bb0000bf' +
		'0000c40000c80000cd0000d10000d60000da0000df0000e30000e80000ed0000f10000f60000fa0000ff0000ff' +
		'0000ff0000ff0000ff0004ff0008ff000cff0010ff0014ff0018ff001cff0020ff0024ff0028ff002cff0030ff' +
		'0034ff0038ff003cff0040ff0044ff0048ff004cff0050ff0054ff0058ff005cff0060ff0064ff0068ff006cff' +
		'0070ff0074ff0078ff007cff0080ff0084ff0088ff008cff0090ff0094ff0098ff009cff00a0ff00a4ff00a8ff' +
		'00acff00b0ff00b4ff00b8ff00bcff00c0ff00c4ff00c8ff00ccff00d0ff00d4ff00d8ff00dcfe00e0fb00e4f8' +
		'02e8f406ecf109f0ee0cf4eb0ff8e713fce416ffe119ffde1cffdb1fffd723ffd426ffd129ffce2cffca30ffc7' +
		'33ffc436ffc139ffbe3cffba40ffb743ffb446ffb149ffad4dffaa50ffa753ffa456ffa05aff9d5dff9a60ff97' +
		'63ff9466ff906aff8d6dff8a70ff8773ff8377ff807aff7d7dff7a80ff7783ff7387ff708aff6d8dff6a90ff66' +
		'94ff6397ff609aff5d9dff5aa0ff56a4ff53a7ff50aaff4dadff49b1ff46b4ff43b7ff40baff3cbeff39c1ff36' +
		'c4ff33c7ff30caff2cceff29d1ff26d4ff23d7ff1fdbff1cdeff19e1ff16e4ff13e7ff0febff0ceeff09f1fc06' +
		'f4f802f8f500fbf100feed00ffea00ffe600ffe200ffde00ffdb00ffd700ffd300ffd000ffcc00ffc800ffc400' +
		'ffc100ffbd00ffb900ffb600ffb200ffae00ffab00ffa700ffa300ff9f00ff9c00ff9800ff9400ff9100ff8d00' +
		'ff8900ff8600ff8200ff7e00ff7a00ff7700ff7300ff6f00ff6c00ff6800ff6400ff6000ff5d00ff5900ff5500' +
		'ff5200ff4e00ff4a00ff4700ff4300ff3f00ff3b00ff3800ff3400ff3000ff2d00ff2900ff2500ff2200ff1e00' +
		'ff1a00ff1600ff1300fa0f00f60b00f10800ed0400e80000e40000df0000da0000d60000d10000cd0000c80000' +
		'c40000bf0000bb0000b60000b20000ad0000a80000a400009f00009b00009600009200008d0000890000840000' +
		'800000'
);

/**
 * `matplotlib.colormaps['RdBu']` at 256 points (ColorBrewer's red–blue): a diverging map, dark red at
 * the low end, near-white (#f6f7f7) in the middle, dark blue at the high end.
 */
export const RDBU = unpack(
	'67001f6a011f6d02207003207304217605217906227c07227f0823810823840924870a248a0b258d0c25900d26' +
		'930e26960f279910279c11279f1228a21328a51429a81529ab162aae172ab1182bb3192cb41c2db61f2eb72230' +
		'b82531ba2832bb2a34bd2d35be3036bf3338c13639c2383ac43b3cc53e3dc6413ec84440c94741cb4942cc4c44' +
		'ce4f45cf5246d05548d25849d35a4ad55d4cd6604dd7634fd86551da6853db6b55dc6e57dd7059de735cdf765e' +
		'e17860e27b62e37e64e48066e58368e6866ae8896ce98b6eea8e70eb9172ec9374ee9677ef9979f09c7bf19e7d' +
		'f2a17ff3a481f4a683f5a886f5aa89f5ac8bf6af8ef6b191f6b394f7b596f7b799f7b99cf8bb9ef8bda1f8bfa4' +
		'f9c2a7f9c4a9f9c6acfac8affacab1fbccb4fbceb7fbd0b9fcd3bcfcd5bffcd7c2fdd9c4fddbc7fddcc9fdddcb' +
		'fcdecdfcdfcffce0d0fce2d2fbe3d4fbe4d6fbe5d8fbe6dafae7dcfae8defae9dffaeae1f9ebe3f9ede5f9eee7' +
		'f9efe9f9f0ebf8f1edf8f2eff8f3f0f8f4f2f7f5f4f7f6f6f6f7f7f5f6f7f3f5f6f2f5f6f0f4f6eff3f5edf2f5' +
		'ecf2f5eaf1f5e9f0f4e7f0f4e6eff4e4eef4e3edf3e1edf3e0ecf3deebf2ddebf2dbeaf2dae9f2d8e9f1d7e8f1' +
		'd5e7f1d4e6f1d2e6f0d1e5f0cfe4efcce2efcae1eec7e0edc5dfecc2ddecc0dcebbddbeabbdaeab8d8e9b6d7e8' +
		'b3d6e8b1d5e7aed3e6acd2e5a9d1e5a7d0e4a5cee3a2cde3a0cce29dcbe19bc9e098c8e096c7df93c6de90c4dd' +
		'8dc2dc8ac0db87beda84bcd981bad87eb8d77bb6d678b4d575b2d471b0d36eaed26bacd168abd065a9cf62a7ce' +
		'5fa5cd5ca3cb59a1ca569fc9529dc84f9bc74c99c64997c54695c44393c34291c2408fc13f8ec03e8cbf3c8abe' +
		'3b88be3a87bd3885bc3783bb3681ba3480b9337eb8327cb7307ab62f79b52e77b52c75b42b73b32a71b22870b1' +
		'276eb0266caf246aae2369ad2267ac2065ab1f63a81e61a51d5fa21c5c9f1b5a9c1a5899195696185493175290' +
		'15508d144e8a134c8712498411478110457e0f437b0e41790d3f760c3d730a3b7009386d08366a073467063264' +
		'053061'
);

/**
 * Colour of a colormap at t ∈ [0, 1], as matplotlib picks it (`cmap(t)`: bin, no blending). Works for a
 * 256-entry map and for a listed one such as `TAB10` (`cmap="tab10"`: ten equal bands).
 */
export function sampleColormap(colors: string[], t: number): string {
	const n = colors.length;
	const i = Number.isNaN(t) ? 0 : Math.min(n - 1, Math.max(0, Math.floor(t * n)));
	return colors[i];
}

/**
 * Perceived lightness of a colour: CIELAB L*, 0 (black) to 100 (white), D65 white as sRGB defines it.
 * A colormap reads as an order (and survives greyscale) when L* rises or falls steadily along it.
 */
export function lightness(hex: string): number {
	const lin = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	const y = 0.2126729 * lin[0] + 0.7151522 * lin[1] + 0.072175 * lin[2];
	return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y;
}
