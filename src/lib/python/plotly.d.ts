// plotly.js-dist-min ships without types; only what FigureView uses.
declare module 'plotly.js-dist-min' {
	const Plotly: {
		newPlot(
			el: HTMLElement,
			data: unknown[],
			layout?: Record<string, unknown>,
			config?: Record<string, unknown>
		): Promise<HTMLElement>;
		purge(el: HTMLElement): void;
	};
	export default Plotly;
}
