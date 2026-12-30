// The builder through the crosscheck (gg/crosscheck.ts): a seeded sample of its drawable states, a few
// of each mark, run in all four libraries in .venv and compared with what the engine draws. The
// corpus covers what the lessons show; this covers combinations nobody wrote down.
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { drawableSample } from './walk.ts';

crosscheck('builder crosscheck: a sample of the builder’s states', drawableSample(6));
