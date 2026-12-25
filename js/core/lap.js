// 学期と周回で変わる値
import { STUDENTS } from '../data/roster.js';
import { EXTRA, SUBJECTS } from '../data/subjects.js';
import { FIRST_VIEWERS, TERMS } from '../data/term.js';
import { memory, progress } from './state.js';

export const term = () => TERMS[progress().term];

export const mySubjects = () => (memory().laps > 0 ? [...SUBJECTS, EXTRA] : SUBJECTS);

// 詳細が用意されていない科目
export const pending = () => mySubjects().filter((s) => !s.code);

// 学期で変わる番号
export const students = () => STUDENTS.map(([no, name]) => [no.replace(/-(\d\d)-/, (_, n) => `-0${Number(n) + progress().term - 7}-`), name]);

export const viewers = () => (FIRST_VIEWERS + memory().laps).toLocaleString('en-US');
