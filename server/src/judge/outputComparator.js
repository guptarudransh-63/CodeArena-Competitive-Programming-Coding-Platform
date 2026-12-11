/**
 * Normalizes output string by stripping carriage returns and trailing whitespace
 * per line, and trimming any trailing newlines from the entire string.
 */
export const normalizeOutput = (str) => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .trim();
};

/**
 * Compares actual output with expected output using normalized string comparison.
 * Returns true if equal, false otherwise.
 */
export const compareOutputs = (actual, expected) => {
  const normActual = normalizeOutput(actual);
  const normExpected = normalizeOutput(expected);
  return normActual === normExpected;
};
