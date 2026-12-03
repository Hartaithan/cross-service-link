export const formatNumber = (value: number) => value.toLocaleString("en-US");

export const pluralize = (count: number, one: string, many: string) =>
  `${formatNumber(count)} ${count === 1 ? one : many}`;
