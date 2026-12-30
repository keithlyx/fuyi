// Compare decimal values without first rounding the source token to a JS number.
function decimalValue(token: string): string {
  const match = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(token);
  if (!match || !(match[2] || match[3])) {
    throw new Error('Unsafe recipe number');
  }
  const [, sign, whole, fraction = '', exponent = '0'] = match;
  const digits = (whole + fraction).replace(/^0+/, '');
  const power = Number(exponent) - fraction.length;
  if (!Number.isSafeInteger(power)) {
    throw new Error('Unsafe recipe number');
  }
  const negative = sign === '-' ? '-' : '';
  if (!digits) {
    return negative + '0';
  }
  const significant = digits.replace(/0+$/, '');
  return (
    negative + significant + 'e' + (power + digits.length - significant.length)
  );
}

export function parseSafeNumber(token: string): number {
  const source = decimalValue(token);
  const value = Number(token);
  if (
    !Number.isFinite(value) ||
    (Number.isInteger(value) && !Number.isSafeInteger(value)) ||
    source !== decimalValue(JSON.stringify(value))
  ) {
    throw new Error('Unsafe recipe number');
  }
  return value;
}
