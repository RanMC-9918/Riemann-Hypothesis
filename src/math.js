const BORWEIN_TERMS = 56;
const PRIME_LIST = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

const coefficients = (() => {
  const values = [];
  let term = 1;
  let sum = 0;
  for (let i = 0; i <= BORWEIN_TERMS; i++) {
    sum += term;
    values[i] = sum;
    term *= (4 * (BORWEIN_TERMS + i) * (BORWEIN_TERMS - i)) / ((2 * i + 1) * (2 * i + 2));
  }
  return values;
})();

export const firstZeroHeights = [
  14.134725, 21.022040, 25.010858, 30.424876, 32.935062,
  37.586178, 40.918719, 43.327073, 48.005151, 49.773832,
  52.970321, 56.446248, 59.347044, 60.831779, 65.112544,
  67.079811, 69.546402, 72.067158, 75.704691, 77.144840,
];

export function zeta(sigma, t) {
  if (Math.hypot(sigma - 1, t) < 1e-10) {
    return { re: Infinity, im: Infinity };
  }

  let sumRe = 0;
  let sumIm = 0;
  for (let k = 0; k < BORWEIN_TERMS; k++) {
    const coefficient = (k % 2 ? -1 : 1) * (coefficients[k] - coefficients[BORWEIN_TERMS]);
    const logN = Math.log(k + 1);
    const magnitude = Math.exp(-sigma * logN) * coefficient;
    const angle = t * logN;
    sumRe += magnitude * Math.cos(angle);
    sumIm -= magnitude * Math.sin(angle);
  }

  const twoPower = Math.pow(2, 1 - sigma);
  const logTwo = Math.log(2);
  const denominatorRe = 1 - twoPower * Math.cos(t * logTwo);
  const denominatorIm = twoPower * Math.sin(t * logTwo);
  const denominator = -coefficients[BORWEIN_TERMS] *
    (denominatorRe * denominatorRe + denominatorIm * denominatorIm);

  return {
    re: (sumRe * denominatorRe + sumIm * denominatorIm) / denominator,
    im: (sumIm * denominatorRe - sumRe * denominatorIm) / denominator,
  };
}

export function partialSums(power, count) {
  const values = [];
  let sum = 0;
  for (let n = 1; n <= count; n++) {
    sum += Math.pow(n, -power);
    values.push(sum);
  }
  return values;
}

export function complexTerm(n, sigma, t) {
  const magnitude = Math.pow(n, -sigma);
  const angle = -t * Math.log(n);
  return {
    re: magnitude * Math.cos(angle),
    im: magnitude * Math.sin(angle),
  };
}

export function complexPartialSums(sigma, t, count) {
  const values = [];
  let re = 0;
  let im = 0;
  for (let n = 1; n <= count; n++) {
    const term = complexTerm(n, sigma, t);
    re += term.re;
    im += term.im;
    values.push({ re, im });
  }
  return values;
}

export function primeProduct(count, power = 2) {
  return PRIME_LIST.slice(0, count).reduce((product, prime) => {
    return product / (1 - Math.pow(prime, -power));
  }, 1);
}

export const primes = PRIME_LIST;
