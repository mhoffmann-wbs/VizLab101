// pandas docs (for `df.plot`, `read_csv` and the data handling around a chart). Names as in the URL
// after `pandas.`; add one when a module teaches it, then run `node scripts/check_doc_links.mjs`.

import { lastName, type LibDocs } from './libs.ts';

const BASE = 'https://pandas.pydata.org/docs/';

const apis = [
	'read_csv',
	'DataFrame',
	'Series',
	'DataFrame.head',
	'DataFrame.describe',
	'DataFrame.groupby',
	'DataFrame.plot',
	'DataFrame.hist',
	'DataFrame.boxplot',
	'DataFrame.corr',
	'DataFrame.round',
	'DataFrame.nsmallest',
	'DataFrame.sort_values',
	'DataFrame.drop_duplicates',
	'Series.plot',
	'Series.value_counts',
	'Series.reindex',
	'Series.to_dict',
	'Series.sort_index',
	'Series.sort_values',
	'Series.dropna',
	'Series.unique',
	'Series.isin',
	'Series.std',
	'Series.describe',
	'Series.mean',
	'Series.sum',
	'Series.corr',
	'Series.reset_index',
	'api.typing.DataFrameGroupBy.size',
	'api.typing.DataFrameGroupBy.agg',
	'api.typing.SeriesGroupBy.agg',
	'Series.items',
	'Series.to_numpy',
	'api.typing.SeriesGroupBy.corr',
	'api.typing.SeriesGroupBy.sum',
	'api.typing.SeriesGroupBy.mean',
	'Series.round',
	'to_datetime',
	'crosstab',
	'DataFrame.to_numpy',
	'Series.map',
	'Series.dt.month',
	'DataFrame.set_index',
	'DataFrame.astype',
	'DataFrame.unstack',
	'DataFrame.div',
	'DataFrame.sum',
	'DataFrame.T',
	'api.typing.SeriesGroupBy.transform',
	'DataFrame.resample',
	'Series.rolling',
	'DataFrame.rolling',
	'api.typing.Rolling.mean',
	'Series.nlargest',
	'DataFrame.asfreq',
	'Series.dt.normalize',
	'api.types.is_datetime64_any_dtype',
	'api.types.is_numeric_dtype',
	'Series.nunique',
	'DataFrame.nunique',
	'DataFrame.apply',
	'Series.astype',
	'Index.astype',
	'api.typing.Resampler.size',
	'Series.diff',
	'Series.abs',
	'Series.max',
	'Series.min',
	'Series.median',
	'Series.idxmax',
	'DataFrame.idxmax',
	'DataFrame.loc',
	'api.typing.SeriesGroupBy.first',
	'DataFrame.pivot_table',
	'Series.dt.day',
	'Series.dt.hour',
	'Series.dt.minute',
	'DataFrame.to_string',
	'Series.iloc',
	'Series.unstack',
	'Series.last_valid_index'
] as const;

const guides = {
	visualization: { title: 'Chart visualization' },
	'10min': { title: '10 minutes to pandas' }
} as const;

export type PandasApi = (typeof apis)[number];
export type PandasGuide = keyof typeof guides;

export const pandasDocs: LibDocs<PandasApi, PandasGuide> = {
	name: 'pandas',
	apis,
	guides,
	apiUrl: (api) => `${BASE}reference/api/pandas.${api}.html`,
	guideUrl: (guide) => `${BASE}user_guide/${guide}.html`,
	label: (api) => (/^[a-z_]/.test(api) ? `pd.${api}` : api),
	members: (api) => [lastName(api)]
};
