export function secureRandomIndex(length: number): number {
  if (length <= 1) return 0;

  const ceiling = Math.floor(0x1_0000_0000 / length) * length;
  const values = new Uint32Array(1);

  do {
    crypto.getRandomValues(values);
  } while (values[0] >= ceiling);

  return values[0] % length;
}

export function secureShuffle<T>(input: readonly T[]): T[] {
  const output = [...input];

  for (let index = output.length - 1; index > 0; index -= 1) {
    const randomIndex = secureRandomIndex(index + 1);
    [output[index], output[randomIndex]] = [output[randomIndex], output[index]];
  }

  return output;
}
