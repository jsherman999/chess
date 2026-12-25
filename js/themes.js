// Board themes. The 2D colors live here too and are copied to CSS variables.
export const THEMES = {
  olympiad: {
    name: 'Olympiad',
    css: { light: '#E3EBF2', dark: '#7F9FBE', wf: '#FFFBF0', wo: '#17263B', ws: '#E3DCC8', wd: '#17263B', bf: '#22344D', bo: '#0C1626', bs: '#152238', bd: '#B9CADC' },
    three: { light: '#DDE6EE', dark: '#4F7BA6', rim: '#16304F', rimGrain: '', lightGrain: '', darkGrain: '', side: '#122742', inlay: '#E9B93B', coord: '#C9D8E8', white: '#EFE0BF', black: '#1B2A40', gloss: 0.4 },
  },
  club: {
    name: 'Club vinyl',
    css: { light: '#EEEBD9', dark: '#6F9670', wf: '#FFFEF8', wo: '#24302A', ws: '#DDDCCB', wd: '#24302A', bf: '#2C332F', bo: '#121815', bs: '#1D2420', bd: '#C3CFC6' },
    three: { light: '#ECE8D2', dark: '#3E7350', rim: '#ECE8D2', rimGrain: '', lightGrain: '', darkGrain: '', side: '#2F5A3E', inlay: '#3E7350', coord: '#2F5A3E', white: '#F2EDDE', black: '#1D1F1E', gloss: 0.5 },
  },
  walnut: {
    name: 'Walnut',
    css: { light: '#EBD6B1', dark: '#A9764D', wf: '#FFF6E2', wo: '#38220F', ws: '#E9D5AE', wd: '#38220F', bf: '#4A2E1D', bo: '#22130A', bs: '#362013', bd: '#E0C7A2' },
    three: { light: '#DDBA85', dark: '#7A4A2B', rim: '#5A3520', rimGrain: '#241106', lightGrain: '#8F6434', darkGrain: '#2E1709', side: '#4A2A18', inlay: '#D9B26F', coord: '#E6CDA0', white: '#E2BB7C', black: '#2A1A12', gloss: 0.4 },
  },
};

const MARKS = {
  last: 'rgba(242,182,50,.55)', select: 'rgba(242,182,50,.85)', check: 'rgba(229,57,45,.8)', target: 'rgba(12,28,48,.5)',
  arrow: 'rgba(229,57,45,.88)', hint: 'rgba(242,182,50,.95)', hit: 'rgba(229,57,45,.55)', hitArrow: 'rgba(229,57,45,.7)', blocked: 'rgba(12,28,48,.45)',
};

let current = 'olympiad';
export const getTheme = () => ({ id: current, marks: MARKS, ...THEMES[current] });
export function setTheme(id) {
  current = THEMES[id] ? id : 'olympiad';
  for (const [k, v] of Object.entries(THEMES[current].css)) document.documentElement.style.setProperty(`--b-${k}`, v);
  dispatchEvent(new Event('themechange'));
}
