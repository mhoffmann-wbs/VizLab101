// plotly.js-dist-min ships without types; only what FigureView uses.
declare module 'plotly.js-dist-min' {
	const Plotly: {
		/** The figure form: with `frames`, the play button and slider of an animation work. */
		newPlot(
			el: HTMLElement,
			figure: {
				data: unknown[];
				layout?: Record<string, unknown>;
				frames?: unknown[];
				config?: Record<string, unknown>;
			}
		): Promise<HTMLElement>;
		purge(el: HTMLElement): void;
	};
	export default Plotly;
}
