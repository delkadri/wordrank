import { countryCatalog } from './countryCatalog.js';
import { countryHardFacts } from './countryHardFacts.js';
import { countryQuestionFacts } from './countryQuestionFacts.js';

/** @typedef {import('./types').Question} Question */

/**
 * @param {string} countryCode
 * @param {import('./types').Difficulty} difficulty
 * @param {number} order
 * @param {string} question
 * @param {[string, string, string, string]} options
 * @param {number} correctOption
 * @returns {Question}
 */
function createQuestion(countryCode, difficulty, order, question, options, correctOption) {
  return {
    id: `${countryCode}-${difficulty}-${order}`,
    countryCode,
    difficulty,
    question,
    options,
    correctOption,
  };
}

function unique(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

function rotateOptions(options, order) {
  const offset = (order - 1) % options.length;
  const rotated = [...options.slice(offset), ...options.slice(0, offset)];

  return {
    options: /** @type {[string, string, string, string]} */ (rotated),
    correctOption: rotated.indexOf(options[0]),
  };
}

function buildOptions(correctValue, pool, order) {
  const uniquePool = unique(pool).filter((value) => value !== correctValue);

  if (uniquePool.length < 3) {
    throw new Error(`Not enough distractors to build options for "${correctValue}".`);
  }

  const offset = ((order - 1) * 2) % uniquePool.length;
  const rotatedPool = [...uniquePool.slice(offset), ...uniquePool.slice(0, offset)];
  const distractors = rotatedPool.slice(0, 3);

  return rotateOptions(
    /** @type {[string, string, string, string]} */ ([correctValue, ...distractors]),
    order,
  );
}

function formatBundle(entries) {
  return entries.map(([label, value]) => `${label}: ${value}`).join(' | ');
}

const countriesWithFacts = countryCatalog.map((country) => {
  const facts = countryQuestionFacts[country.code];
  const hardFacts = countryHardFacts[country.code];

  if (!facts) {
    throw new Error(`Missing question facts for country ${country.code}.`);
  }

  if (!hardFacts) {
    throw new Error(`Missing hard question facts for country ${country.code}.`);
  }

  return {
    ...country,
    ...facts,
    ...hardFacts,
  };
});

const currencyCodes = {
  fr: 'EUR',
  lb: 'LBP',
  jp: 'JPY',
  br: 'BRL',
  eg: 'EGP',
  us: 'USD',
  ca: 'CAD',
  mx: 'MXN',
  ar: 'ARS',
  gb: 'GBP',
  de: 'EUR',
  it: 'EUR',
  es: 'EUR',
  tr: 'TRY',
  in: 'INR',
  cn: 'CNY',
  kr: 'KRW',
  th: 'THB',
  au: 'AUD',
  za: 'ZAR',
  ng: 'NGN',
  ke: 'KES',
  ma: 'MAD',
  sa: 'SAR',
  id: 'IDR',
  pt: 'EUR',
  nl: 'EUR',
  be: 'EUR',
  ch: 'CHF',
  se: 'SEK',
  no: 'NOK',
  pl: 'PLN',
  ua: 'UAH',
  gr: 'EUR',
  dz: 'DZD',
  et: 'ETB',
  tz: 'TZS',
  vn: 'VND',
  ph: 'PHP',
  nz: 'NZD',
};

for (const country of countriesWithFacts) {
  country.currencyCode = currencyCodes[country.code];
}

function orderedPeers(country) {
  const sameSubregion = countriesWithFacts.filter(
    (entry) => entry.code !== country.code && entry.subregion === country.subregion,
  );
  const sameContinent = countriesWithFacts.filter(
    (entry) =>
      entry.code !== country.code &&
      entry.continent === country.continent &&
      entry.subregion !== country.subregion,
  );
  const restOfWorld = countriesWithFacts.filter(
    (entry) => entry.code !== country.code && entry.continent !== country.continent,
  );

  return [...sameSubregion, ...sameContinent, ...restOfWorld];
}

function createFieldQuestion(country, difficulty, order, prompt, correctValue, pool) {
  const { options, correctOption } = buildOptions(correctValue, pool, order);

  return createQuestion(country.code, difficulty, order, prompt, options, correctOption);
}

function createPeerFieldQuestion(country, difficulty, order, prompt, valueGetter) {
  return createFieldQuestion(
    country,
    difficulty,
    order,
    prompt,
    valueGetter(country),
    orderedPeers(country).map(valueGetter),
  );
}

function createBundleQuestion(country, difficulty, order, prompt, detailsBuilder) {
  const correctBundle = formatBundle(detailsBuilder(country));
  const peerBundles = orderedPeers(country).map((entry) => formatBundle(detailsBuilder(entry)));
  const { options, correctOption } = buildOptions(correctBundle, peerBundles, order);

  return createQuestion(country.code, difficulty, order, prompt, options, correctOption);
}

function buildEasyQuestions(country) {
  return [
    createPeerFieldQuestion(
      country,
      'easy',
      1,
      `Which historical event is most associated with ${country.name}?`,
      (entry) => entry.historyEvent,
    ),
    createPeerFieldQuestion(
      country,
      'easy',
      2,
      `Which ISO currency code is used in ${country.name}?`,
      (entry) => entry.currencyCode,
    ),
    createPeerFieldQuestion(
      country,
      'easy',
      3,
      `Which year is most closely tied to the key historical turning point highlighted for ${country.name}?`,
      (entry) => entry.historyYear,
    ),
    createPeerFieldQuestion(
      country,
      'easy',
      4,
      `Which cultural figure is strongly associated with ${country.name}?`,
      (entry) => entry.cultureFigure,
    ),
    createPeerFieldQuestion(
      country,
      'easy',
      5,
      `Which cultural contribution best fits ${country.name}?`,
      (entry) => entry.cultureContribution,
    ),
    createPeerFieldQuestion(
      country,
      'easy',
      6,
      `Which sporting identity is most associated with ${country.name}?`,
      (entry) => entry.sportIdentity,
    ),
    createPeerFieldQuestion(
      country,
      'easy',
      7,
      `Which political description best matches ${country.name}?`,
      (entry) => entry.politicsFeature,
    ),
    createPeerFieldQuestion(
      country,
      'easy',
      8,
      `Which economic strength is especially associated with ${country.name}?`,
      (entry) => entry.economyStrength,
    ),
    createPeerFieldQuestion(
      country,
      'easy',
      9,
      `Which population estimate is the closest fit for ${country.name}?`,
      (entry) => entry.populationFact,
    ),
    createPeerFieldQuestion(
      country,
      'easy',
      10,
      `Which arts or media reference is strongly associated with ${country.name}?`,
      (entry) => entry.artsMediaFact,
    ),
  ];
}

function buildMediumQuestions(country) {
  return [
    createBundleQuestion(
      country,
      'medium',
      1,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['History', entry.historyEvent],
        ['Figure', entry.cultureFigure],
      ],
    ),
    createBundleQuestion(
      country,
      'medium',
      2,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Year', entry.historyYear],
        ['Culture', entry.cultureContribution],
      ],
    ),
    createBundleQuestion(
      country,
      'medium',
      3,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Food', entry.foodSpecialty],
        ['Arts', entry.artsMediaFact],
      ],
    ),
    createBundleQuestion(
      country,
      'medium',
      4,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Sport', entry.sportIdentity],
        ['Politics', entry.politicsFeature],
      ],
    ),
    createBundleQuestion(
      country,
      'medium',
      5,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Economy', entry.economyStrength],
        ['Population', entry.populationFact],
      ],
    ),
    createBundleQuestion(
      country,
      'medium',
      6,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Currency code', entry.currencyCode],
        ['Economy', entry.economyStrength],
      ],
    ),
    createBundleQuestion(
      country,
      'medium',
      7,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['History', entry.historyEvent],
        ['Sport', entry.sportIdentity],
      ],
    ),
    createBundleQuestion(
      country,
      'medium',
      8,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Figure', entry.cultureFigure],
        ['Arts', entry.artsMediaFact],
      ],
    ),
    createBundleQuestion(
      country,
      'medium',
      9,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Politics', entry.politicsFeature],
        ['Year', entry.historyYear],
      ],
    ),
    createBundleQuestion(
      country,
      'medium',
      10,
      `Which paired profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Culture', entry.cultureContribution],
        ['Population', entry.populationFact],
      ],
    ),
  ];
}

function buildHardQuestions(country) {
  return [
    createPeerFieldQuestion(
      country,
      'hard',
      1,
      `Which advanced historical clue best fits ${country.name}?`,
      (entry) => entry.historyClue,
    ),
    createPeerFieldQuestion(
      country,
      'hard',
      2,
      `Which advanced political clue best fits ${country.name}?`,
      (entry) => entry.politicsClue,
    ),
    createPeerFieldQuestion(
      country,
      'hard',
      3,
      `Which advanced economic clue best fits ${country.name}?`,
      (entry) => entry.economyClue,
    ),
    createPeerFieldQuestion(
      country,
      'hard',
      4,
      `Which advanced cultural clue best fits ${country.name}?`,
      (entry) => entry.cultureClue,
    ),
    createPeerFieldQuestion(
      country,
      'hard',
      5,
      `Which advanced society clue best fits ${country.name}?`,
      (entry) => entry.societyClue,
    ),
    createBundleQuestion(
      country,
      'hard',
      6,
      `Which advanced profile is fully correct for ${country.name}?`,
      (entry) => [
        ['History', entry.historyClue],
        ['Politics', entry.politicsClue],
      ],
    ),
    createBundleQuestion(
      country,
      'hard',
      7,
      `Which advanced profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Economy', entry.economyClue],
        ['Culture', entry.cultureClue],
      ],
    ),
    createBundleQuestion(
      country,
      'hard',
      8,
      `Which advanced profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Society', entry.societyClue],
        ['History', entry.historyClue],
      ],
    ),
    createBundleQuestion(
      country,
      'hard',
      9,
      `Which advanced profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Politics', entry.politicsClue],
        ['Economy', entry.economyClue],
        ['Society', entry.societyClue],
      ],
    ),
    createBundleQuestion(
      country,
      'hard',
      10,
      `Which advanced profile is fully correct for ${country.name}?`,
      (entry) => [
        ['Culture', entry.cultureClue],
        ['History', entry.historyClue],
        ['Economy', entry.economyClue],
      ],
    ),
  ];
}

export const questionsByCountryCode = Object.fromEntries(
  countriesWithFacts.map((country) => [
    country.code,
    {
      easy: buildEasyQuestions(country),
      medium: buildMediumQuestions(country),
      hard: buildHardQuestions(country),
    },
  ]),
);

export const allQuestions = Object.values(questionsByCountryCode).flatMap((countryQuestions) =>
  Object.values(countryQuestions).flat(),
);
