const defaultPeriod = {
  start: Date.parse("2020-01-01"),
  end: Date.parse("2025-11-24"),
};

export const getDefaultPeriod = () => {
  return Object.create(defaultPeriod);
};
