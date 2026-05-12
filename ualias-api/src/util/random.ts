export const getRandomFromArray = <T>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
};

export const getNotDuplicateRandomFromArray = <T>(
  arr: T[],
  excluded: T[],
): T => {
  const filtered = arr.filter((item) => !excluded.includes(item));

  return filtered.length > 0
    ? getRandomFromArray(filtered)
    : getRandomFromArray(arr);
};
