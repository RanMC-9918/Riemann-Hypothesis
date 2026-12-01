import { complexTerm, firstZeroHeights, zeta } from "./math.js";
import {
  drawBoundary,
  drawComplexCurve,
  drawComplexPoint,
  drawCompare,
  drawCriticalStrip,
  drawHarmonic,
  drawPrimeProduct,
  drawRealZeta,
  drawSeries,
  drawSquareMap,
  drawTerms,
  drawTrace,
  drawTrivialZeros,
  drawZeros,
} from "./scenes.js";

const byId = (id) => document.getElementById(id);
const hasElements = (...ids) => ids.every((id) => byId(id));
const format = (number, digits = 3) => Number.isFinite(number) ? number.toFixed(digits) : "very large";
const formatComplex = (value, digits = 3) => {
  const sign = value.im < 0 ? "−" : "+";
  return `${format(value.re, digits)} ${sign} ${format(Math.abs(value.im), digits)}i`;
};

export function mountSketches() {
  const termsSlider = byId("terms-slider");
  const powerSlider = byId("power-slider");
  const renderSeries = () => {
    const count = Number(termsSlider.value);
    const power = Math.max(1.2, Number(powerSlider.value));
    powerSlider.value = String(power);
    byId("terms-output").value = count;
    byId("power-output").value = power.toFixed(2);
    byId("series-power").textContent = power.toFixed(2);
    byId("series-count").textContent = count;
    const partial = drawSeries(byId("series-canvas"), power, count);
    byId("series-result-value").textContent = format(partial);
    byId("series-status").textContent = power > 1 ? "converges" : "diverges";
  };
  termsSlider.addEventListener("input", renderSeries);
  powerSlider.addEventListener("input", renderSeries);

  const hasTermDemo = hasElements(
    "term-power-slider",
    "term-count-slider",
    "term-power-output",
    "term-count-output",
    "term-size-output",
    "term-canvas",
  );
  const termPowerSlider = byId("term-power-slider");
  const termCountSlider = byId("term-count-slider");
  const renderTerms = () => {
    if (!hasTermDemo) return;
    const power = Number(termPowerSlider.value);
    const count = Number(termCountSlider.value);
    byId("term-power-output").value = power.toFixed(2);
    byId("term-count-output").value = count;
    byId("term-size-output").textContent = drawTerms(byId("term-canvas"), power, count).toExponential(2);
  };
  if (hasTermDemo) {
    termPowerSlider.addEventListener("input", renderTerms);
    termCountSlider.addEventListener("input", renderTerms);
  } else {
    console.warn("Skipping the term-size demo because its controls or canvas are absent.");
  }

  const hasHarmonicDemo = hasElements(
    "harmonic-count-slider",
    "harmonic-count-output",
    "harmonic-result",
    "harmonic-canvas",
  );
  const harmonicSlider = byId("harmonic-count-slider");
  const renderHarmonic = () => {
    if (!hasHarmonicDemo) return;
    const count = Number(harmonicSlider.value);
    const values = drawHarmonic(byId("harmonic-canvas"), count);
    byId("harmonic-count-output").value = count;
    byId("harmonic-result").textContent = `${values.sum.toFixed(3)} · estimate ${values.estimate.toFixed(3)}`;
  };
  if (hasHarmonicDemo) {
    harmonicSlider.addEventListener("input", renderHarmonic);
  } else {
    console.warn("Skipping the optional harmonic-series demo because its controls or canvas are absent.");
  }

  const hasBoundaryDemo = hasElements(
    "boundary-power-slider",
    "boundary-power-output",
    "boundary-status",
    "boundary-growth",
    "boundary-canvas",
  );
  const boundarySlider = byId("boundary-power-slider");
  const renderBoundary = () => {
    if (!hasBoundaryDemo) return;
    const power = Number(boundarySlider.value);
    const values = drawBoundary(byId("boundary-canvas"), power);
    byId("boundary-power-output").value = power.toFixed(2);
    byId("boundary-status").textContent = power > 1
      ? "The series converges."
      : "The series diverges.";
    byId("boundary-growth").textContent = `S₁₀₀₀ = ${values[2].toFixed(3)}`;
  };
  if (hasBoundaryDemo) {
    boundarySlider.addEventListener("input", renderBoundary);
  } else {
    console.warn("Skipping the p-series boundary demo because its controls or canvas are absent.");
  }

  const sigmaSlider = byId("sigma-slider");
  const tSlider = byId("t-slider");
  const renderPoint = () => {
    const sigma = Number(sigmaSlider.value);
    const t = Number(tSlider.value);
    const value = zeta(sigma, t);
    byId("sigma-output").value = sigma.toFixed(2);
    byId("t-output").value = t.toFixed(2);
    byId("input-value").textContent = `${sigma.toFixed(2)} ${t < 0 ? "−" : "+"} ${Math.abs(t).toFixed(2)}i`;
    byId("zeta-value").textContent = Number.isFinite(value.re) && Number.isFinite(value.im)
      ? `${format(value.re, 3)} ${value.im < 0 ? "−" : "+"} ${format(Math.abs(value.im), 3)}i`
      : "undefined (the pole at s = 1)";
    drawComplexPoint(byId("input-canvas"), byId("output-canvas"), sigma, t, value);
  };
  sigmaSlider.addEventListener("input", renderPoint);
  tSlider.addEventListener("input", renderPoint);

  const rotationTSlider = byId("rotation-t-slider");
  const rotationSigmaSlider = byId("rotation-sigma-slider");
  const renderRotation = () => {
    const t = Number(rotationTSlider.value);
    const sigma = Number(rotationSigmaSlider.value);
    byId("rotation-t-output").value = t.toFixed(2);
    byId("rotation-sigma-output").value = sigma.toFixed(2);
    byId("rotation-input-value").textContent = `${sigma.toFixed(2)} ${t < 0 ? "−" : "+"} ${Math.abs(t).toFixed(2)}i`;
    for (let termNumber = 1; termNumber <= 5; termNumber++) {
      byId(`rotation-term-${termNumber}`).textContent = formatComplex(complexTerm(termNumber, sigma, t));
    }
  };
  rotationTSlider.addEventListener("input", renderRotation);
  rotationSigmaSlider.addEventListener("input", renderRotation);

  const curveSigmaSlider = byId("curve-sigma-slider");
  const curveCountSlider = byId("curve-count-slider");
  const curveTSlider = byId("curve-t-slider");
  const renderCurve = () => {
    const sigma = Number(curveSigmaSlider.value);
    const count = Number(curveCountSlider.value);
    const t = Number(curveTSlider.value);
    const values = drawComplexCurve(byId("curve-canvas"), sigma, t, count);
    byId("curve-sigma-output").value = sigma.toFixed(2);
    byId("curve-count-output").value = count;
    byId("curve-t-output").value = t.toFixed(2);
    byId("curve-value").textContent = `${format(values.partial.re, 3)} ${values.partial.im < 0 ? "−" : "+"} ${format(Math.abs(values.partial.im), 3)}i`;
    byId("curve-complex-target").textContent = `${format(values.complexTarget.re, 3)} ${values.complexTarget.im < 0 ? "−" : "+"} ${format(Math.abs(values.complexTarget.im), 3)}i`;
  };
  curveSigmaSlider.addEventListener("input", renderCurve);
  curveCountSlider.addEventListener("input", renderCurve);
  curveTSlider.addEventListener("input", renderCurve);

  const squareASlider = byId("square-a-slider");
  const squareBSlider = byId("square-b-slider");
  const renderSquare = () => {
    const a = Number(squareASlider.value);
    const b = Number(squareBSlider.value);
    const value = drawSquareMap(byId("square-canvas"), a, b);
    byId("square-a-output").value = a.toFixed(2);
    byId("square-b-output").value = b.toFixed(2);
    byId("square-result").textContent = `${format(value.re, 3)} ${value.im < 0 ? "−" : "+"} ${format(Math.abs(value.im), 3)}i`;
  };
  squareASlider.addEventListener("input", renderSquare);
  squareBSlider.addEventListener("input", renderSquare);

  const hasRealZetaDemo = hasElements(
    "real-zeta-slider",
    "real-zeta-input",
    "real-zeta-value",
    "real-zeta-note",
    "real-zeta-canvas",
  );
  const realZetaSlider = byId("real-zeta-slider");
  const renderRealZeta = () => {
    if (!hasRealZetaDemo) return;
    const input = Number(realZetaSlider.value);
    const value = drawRealZeta(byId("real-zeta-canvas"), input);
    byId("real-zeta-input").value = input.toFixed(2);
    byId("real-zeta-value").textContent = Number.isFinite(value) ? format(value, 6) : "undefined (pole at s = 1)";
    byId("real-zeta-note").textContent = Math.abs(input - 1) < 0.08
      ? "At s = 1 the continued function has a pole; the value is not finite."
      : input > 1
        ? "Here the defining series converges."
        : "Here the displayed value comes from analytic continuation, not the divergent series.";
  };
  if (hasRealZetaDemo) {
    realZetaSlider.addEventListener("input", renderRealZeta);
  } else {
    console.warn("Skipping the real-axis zeta demo because its controls or canvas are absent.");
  }

  const traceSlider = byId("trace-slider");
  const renderTrace = () => {
    const maxT = Number(traceSlider.value);
    const shown = firstZeroHeights.filter((height) => height <= maxT).length;
    byId("trace-output").value = maxT.toFixed(1);
    drawTrace(byId("trace-canvas"), maxT);
    byId("trace-canvas").setAttribute("aria-label", `Zeta output path up to t equals ${maxT.toFixed(1)}, showing ${shown} zeros`);
  };
  traceSlider.addEventListener("input", renderTrace);

  const hasZeroDemo = hasElements(
    "zero-count-slider",
    "zero-count-output",
    "zero-count-note",
    "zeros-canvas",
  );
  const zeroSlider = byId("zero-count-slider");
  const renderZeros = () => {
    if (!hasZeroDemo) return;
    const count = Number(zeroSlider.value);
    byId("zero-count-output").value = count;
    byId("zero-count-note").textContent = count === 0
      ? "No zero markers yet. The yellow line is Re(s) = 1/2."
      : `${count} zero${count === 1 ? "" : "s"} shown. Each marker has real part 1/2; its height is a different t value.`;
    drawZeros(byId("zeros-canvas"), count);
  };
  if (hasZeroDemo) {
    zeroSlider.addEventListener("input", renderZeros);
  } else {
    console.warn("Skipping the optional zero-count demo because its controls or canvas are absent.");
  }

  const stripSigmaSlider = byId("strip-sigma-slider");
  const stripTSlider = byId("strip-t-slider");
  const renderStrip = () => {
    const sigma = Number(stripSigmaSlider.value);
    const t = Number(stripTSlider.value);
    byId("strip-sigma-output").value = sigma.toFixed(2);
    byId("strip-t-output").value = t.toFixed(2);
    byId("strip-point-output").textContent = `${sigma.toFixed(2)} + ${t.toFixed(2)}i`;
    const value = zeta(sigma, t);
    byId("strip-zeta-output").textContent = sigma === 1 && t === 0
      ? "undefined (pole)"
      : formatComplex(value);
    drawCriticalStrip(byId("strip-canvas"), sigma, t);
  };
  stripSigmaSlider.addEventListener("input", renderStrip);
  stripTSlider.addEventListener("input", renderStrip);

  const hasTrivialDemo = hasElements(
    "trivial-count-slider",
    "trivial-count-output",
    "trivial-values",
    "trivial-canvas",
  );
  const trivialSlider = byId("trivial-count-slider");
  const renderTrivial = () => {
    if (!hasTrivialDemo) return;
    const count = Number(trivialSlider.value);
    const zeros = drawTrivialZeros(byId("trivial-canvas"), count);
    byId("trivial-count-output").value = count;
    byId("trivial-values").textContent = zeros.join(", ");
  };
  if (hasTrivialDemo) {
    trivialSlider.addEventListener("input", renderTrivial);
  } else {
    console.warn("Skipping the optional trivial-zero demo because its controls or canvas are absent.");
  }

  const hasPrimeDemo = hasElements(
    "prime-count-slider",
    "prime-count-output",
    "prime-product-output",
    "prime-canvas",
  );
  const primeSlider = byId("prime-count-slider");
  const renderPrimes = () => {
    if (!hasPrimeDemo) return;
    const count = Number(primeSlider.value);
    byId("prime-count-output").value = count;
    byId("prime-product-output").textContent = drawPrimeProduct(byId("prime-canvas"), count).value.toFixed(6);
  };
  if (hasPrimeDemo) {
    primeSlider.addEventListener("input", renderPrimes);
  } else {
    console.warn("Skipping the optional Euler-product demo because its controls or canvas are absent.");
  }

  const hasCompareDemo = hasElements(
    "compare-power-slider",
    "compare-count-slider",
    "compare-power-output",
    "compare-count-output",
    "compare-sum-output",
    "compare-product-output",
    "compare-canvas",
  );
  const comparePowerSlider = byId("compare-power-slider");
  const compareCountSlider = byId("compare-count-slider");
  const renderCompare = () => {
    if (!hasCompareDemo) return;
    const power = Number(comparePowerSlider.value);
    const count = Number(compareCountSlider.value);
    const values = drawCompare(byId("compare-canvas"), count, power);
    byId("compare-power-output").value = power.toFixed(2);
    byId("compare-count-output").value = count;
    byId("compare-sum-output").textContent = values.sum.toFixed(6);
    byId("compare-product-output").textContent = values.product.toFixed(6);
  };
  if (hasCompareDemo) {
    comparePowerSlider.addEventListener("input", renderCompare);
    compareCountSlider.addEventListener("input", renderCompare);
  } else {
    console.warn("Skipping the optional sum/product comparison because its controls or canvas are absent.");
  }

  const renderAll = () => {
    renderSeries();
    if (hasTermDemo) renderTerms();
    if (hasHarmonicDemo) renderHarmonic();
    if (hasBoundaryDemo) renderBoundary();
    renderPoint();
    renderRotation();
    renderCurve();
    renderSquare();
    if (hasRealZetaDemo) renderRealZeta();
    renderTrace();
    if (hasZeroDemo) renderZeros();
    renderStrip();
    if (hasTrivialDemo) renderTrivial();
    if (hasPrimeDemo) renderPrimes();
    if (hasCompareDemo) renderCompare();
  };
  let resizeFrame = 0;
  const observer = new ResizeObserver(() => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      renderAll();
    });
  });
  document.querySelectorAll("canvas.plot").forEach((canvas) => observer.observe(canvas));
  requestAnimationFrame(renderAll);
  window.addEventListener("load", renderAll, { once: true });
}
