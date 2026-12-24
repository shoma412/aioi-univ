// 学期と周回で変わる値
import { EXTRA, SUBJECTS } from '../data/subjects.js';
import { FIRST_VIEWERS, TERMS } from '../data/term.js';
import { memory, progress } from './state.js';

export const term = () => TERMS[progress().term];

export const mySubjects = () => (memory().laps > 0 ? [...SUBJECTS, EXTRA] : SUBJECTS);

export const viewers = () => (FIRST_VIEWERS + memory().laps).toLocaleString('en-US');
