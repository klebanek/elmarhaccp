export const LABORATORY_DETAILS = {
  name: 'Laboratorium "BIOCHEMIK" sp. z o.o. Łuków',
  address: 'Łuków',
};

export const FREQUENCY_TYPES = {
  QUARTERLY: { id: 'quarterly', label: 'Kwartalnie', requiredCount: 4 },
  THREE_TIMES_YEAR: { id: 'three_times', label: '3x w roku', requiredCount: 3 },
  TWO_TIMES_YEAR: { id: 'two_times', label: '2x w roku', requiredCount: 2 },
  ONE_TIME_YEAR: { id: 'one_time', label: '1x w roku', requiredCount: 1 },
  SEMI_ANNUALLY: { id: 'semi_annually', label: 'Raz na pół roku (2x)', requiredCount: 2 },
};

export const TESTING_PLAN = [
  {
    id: 'environment',
    name: 'Środowisko',
    frequency: FREQUENCY_TYPES.QUARTERLY,
    parameters: ['Ogólna liczba drobnoustrojów', 'Enterobacteriaceae', 'Listeria monocytogenes'],
    items: ['Powierzchnie duże']
  },
  {
    id: 'equipment_hands',
    name: 'Drobny sprzęt i ręce',
    frequency: FREQUENCY_TYPES.QUARTERLY,
    parameters: ['Listeria monocytogenes', 'Ogólna liczba drobnoustrojów', 'Enterobacteriaceae'],
    items: ['2x dłonie', '2x sprzęt']
  },
  {
    id: 'hot_smoked',
    name: 'Wędzone na gorąco',
    frequency: FREQUENCY_TYPES.THREE_TIMES_YEAR,
    parameters: ['Listeria monocytogenes'],
    items: ['Pikling', 'Tuszkia śledziowa', 'Faworki', 'Płat śledzia', 'Szprot', 'Makrela b/g', 'Makrela z warzywami', 'Dorsz', 'Zębacz', 'Morszczuk', 'Szaszłyki z łososia', 'Brzuszki łososia', 'Łosoś standard/premium', 'Karmazyn', 'Kręgosłupy z łososia', 'Karp', 'Sardynka', 'Pstrąg', 'Ryba maślana', 'Węgorz', 'Dorada', 'Zawijaniec ze śliwką', 'Ostrobok', 'Plamiak', 'Sielawa', 'Halibut', 'Trewal']
  },
  {
    id: 'cold_smoked',
    name: 'Wędzone na zimno',
    frequency: FREQUENCY_TYPES.TWO_TIMES_YEAR,
    parameters: ['Listeria monocytogenes'],
    items: ['Makrela b/g', 'Łosoś filet']
  },
  {
    id: 'baked',
    name: 'Pieczone',
    frequency: FREQUENCY_TYPES.ONE_TIME_YEAR,
    parameters: ['Listeria monocytogenes'],
    items: ['Makrela b/g', 'Makrela w porcjach']
  },
  {
    id: 'fried',
    name: 'Smażone',
    frequency: FREQUENCY_TYPES.ONE_TIME_YEAR,
    parameters: ['Listeria monocytogenes'],
    items: ['Miruna w cieście', 'Makrela w cieście', 'Kotlety rybne']
  },
  {
    id: 'salted',
    name: 'Solone',
    frequency: FREQUENCY_TYPES.ONE_TIME_YEAR,
    parameters: ['Listeria monocytogenes'],
    items: ['Śledź b/g', 'Matias', 'Domowe', "a'la Łosoś", 'Z grzybkiem', 'Korzenne']
  },
  {
    id: 'salads',
    name: 'Sałatki',
    frequency: FREQUENCY_TYPES.ONE_TIME_YEAR,
    parameters: ['Listeria monocytogenes'],
    items: ['Tomatillo', 'Salsa', 'Sułtańskie', 'Pieguski', 'W sosie śmietanowym']
  },
  {
    id: 'marinated',
    name: 'Marynowane',
    frequency: FREQUENCY_TYPES.ONE_TIME_YEAR,
    parameters: ['Listeria monocytogenes'],
    items: ['Po wiejsku', 'Z żurawiną', 'Koreczki: Kaszubskie', 'Szlacheckie', 'Hiszpańskie']
  },
  {
    id: 'histamine',
    name: 'Histamina',
    frequency: FREQUENCY_TYPES.ONE_TIME_YEAR,
    parameters: ['Histamina'],
    items: ['Makrela', 'Łosoś'] // Inferred from Histamine limits requirement
  },
  {
    id: 'wwa',
    name: 'WWA/Benzo(a)piren',
    frequency: FREQUENCY_TYPES.SEMI_ANNUALLY,
    parameters: ['Benzo(a)piren', 'Suma 4 WWA'],
    items: ['Dorsz', 'Brzuszki', 'Łosoś']
  },
  {
    id: 'water',
    name: 'Woda',
    frequency: FREQUENCY_TYPES.TWO_TIMES_YEAR,
    parameters: ['Escherichia coli', 'Bakterie z grupy coli', 'TVC 22°C'],
    items: ['Woda wodociągowa']
  }
];

export const COMPLIANCE_LIMITS = {
  LISTERIA: {
    qualitative: { limit: 'Nieobecna', nonCompliantValues: ['Obecna'] },
    quantitative: { maxLimit: 100, unit: 'jtk/g' } // > 100 is non-compliant
  },
  WATER: {
    E_COLI: { maxLimit: 0, unit: 'jtk/100ml' }, // Must be 0
    COLI: { maxLimit: 0, unit: 'jtk/100ml' }, // Must be 0
    TVC_22: { expected: 'Bez nieprawidłowych zmian', nonCompliantValues: ['Nieprawidłowe zmiany', 'Obecne'] }
  },
  HISTAMINE: {
    maxLimit: 200, unit: 'mg/kg' // < 200 mg/kg
  },
  WWA: {
    BENZO_A_PYRENE: { maxLimit: 2.0, unit: 'μg/kg' }, // < 2.0
    SUM_4_WWA: { maxLimit: 12.0, unit: 'μg/kg' } // < 12.0
  }
};

export const checkCompliance = (parameter, resultValue, resultType = 'quantitative') => {
  if (!resultValue) return true; // Empty is not non-compliant yet

  const val = typeof resultValue === 'string' ? resultValue.trim() : resultValue;
  const numVal = parseFloat(val);

  if (parameter.includes('Listeria')) {
    if (resultType === 'qualitative') {
      return !COMPLIANCE_LIMITS.LISTERIA.qualitative.nonCompliantValues.includes(val);
    } else {
      return !isNaN(numVal) && numVal <= COMPLIANCE_LIMITS.LISTERIA.quantitative.maxLimit;
    }
  }

  if (parameter === 'Escherichia coli' || parameter === 'Bakterie z grupy coli') {
    return !isNaN(numVal) && numVal === 0;
  }

  if (parameter === 'TVC 22°C') {
    return !COMPLIANCE_LIMITS.WATER.TVC_22.nonCompliantValues.includes(val);
  }

  if (parameter === 'Histamina') {
    return !isNaN(numVal) && numVal < COMPLIANCE_LIMITS.HISTAMINE.maxLimit;
  }

  if (parameter === 'Benzo(a)piren') {
    return !isNaN(numVal) && numVal < COMPLIANCE_LIMITS.WWA.BENZO_A_PYRENE.maxLimit;
  }

  if (parameter === 'Suma 4 WWA') {
    return !isNaN(numVal) && numVal < COMPLIANCE_LIMITS.WWA.SUM_4_WWA.maxLimit;
  }

  return true; // Default compliant if parameter not specifically tracked
};

export const MONTHS = [
  { id: 1, name: 'Styczeń' }, { id: 2, name: 'Luty' }, { id: 3, name: 'Marzec' },
  { id: 4, name: 'Kwiecień' }, { id: 5, name: 'Maj' }, { id: 6, name: 'Czerwiec' },
  { id: 7, name: 'Lipiec' }, { id: 8, name: 'Sierpień' }, { id: 9, name: 'Wrzesień' },
  { id: 10, name: 'Październik' }, { id: 11, name: 'Listopad' }, { id: 12, name: 'Grudzień' }
];
