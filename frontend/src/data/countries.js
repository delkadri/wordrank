import { countryCatalog } from './countryCatalog.js';

/** @typedef {import('./types').Country} Country */

/** @type {Country[]} */
export const countries = countryCatalog.map(
  ({ code, name, continent, flag, description, mapStatus }) => ({
    code,
    name,
    continent,
    flag,
    description,
    mapStatus,
  }),
);

export const countriesByCode = Object.fromEntries(
  countries.map((country) => [country.code, country]),
);
