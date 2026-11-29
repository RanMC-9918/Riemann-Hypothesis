import {
  complexPartialSums,
  firstZeroHeights,
  partialSums,
  primeProduct,
  primes,
  zeta,
} from "./math.js";

const COLORS = {
  grid: "#30333b",
  muted: "#9297a3",
  yellowBright: "#ffe27a",
  yellowGold: "#d6a83a",
  yellow: "#f4cd79",
  coral: "#ff7d78",
};

const FONT_SIZE = { small: 13, regular: 15, large: 20 };
const canvasFont = (size = FONT_SIZE.regular) => `${size}px Inter, system-ui, sans-serif`;

function prepare(canvas) {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(rect.width * ratio));
  canvas.height = Math.max(1, Math.round(rect.height * ratio));
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

function axes(
  ctx,
  width,
  height,
  { left = 48, right = 18, top = 18, bottom = 34, xLines = 4, yLines = 4 } = {},
) {
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  ctx.lineWidth = 1;
  ctx.font = canvasFont();
  ctx.textBaseline = "middle";
  for (let i = 0; i <= yLines; i++) {
    const y = top + (plotHeight * i) / yLines;
    ctx.strokeStyle = COLORS.grid;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - right, y);
    ctx.stroke();
  }
  for (let i = 0; i <= xLines; i++) {
    const x = left + (plotWidth * i) / xLines;
    ctx.strokeStyle = COLORS.grid;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, height - bottom);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.muted;
  return { left, right, top, bottom, plotWidth, plotHeight };
}

function label(ctx, text, x, y, align = "center", color = COLORS.muted) {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

export function drawSeries(canvas, power, count) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const a = axes(ctx, width, height);
  const sums = partialSums(power, count);
  const limit = power > 1 ? zeta(power, 0).re : null;
  const maxSum = 6.5;
  const x = (n) => a.left + ((n - 1) / count) * a.plotWidth;
  const y = (value) => a.top + a.plotHeight * (1 - value / maxSum);

  ctx.font = canvasFont();
  ctx.textBaseline = "middle";
  for (let tick = 0; tick <= 4; tick++) {
    label(
      ctx,
      (maxSum * (1 - tick / 4)).toFixed(1),
      a.left - 9,
      a.top + (a.plotHeight * tick) / 4,
      "right",
    );
    label(
      ctx,
      String(Math.round((count * tick) / 4)),
      a.left + (a.plotWidth * tick) / 4,
      height - 15,
    );
  }
  label(ctx, "term number n", width - a.right, height - 6, "right");

  const barWidth = Math.max(1, Math.min(7, (a.plotWidth / count) * 0.58));
  ctx.fillStyle = COLORS.yellowGold;
  for (let n = 1; n <= count; n++) {
    const previousSum = n === 1 ? 0 : sums[n - 2];
    const currentSum = sums[n - 1];
    ctx.globalAlpha = 0.5;
    ctx.fillRect(
      x(n) - barWidth / 2,
      y(currentSum),
      barWidth,
      y(previousSum) - y(currentSum),
    );
  }
  ctx.globalAlpha = 1;

  if (Number.isFinite(limit)) {
    const limitY = y(limit);
    ctx.beginPath();
    ctx.setLineDash([5, 4]);
    ctx.moveTo(a.left, limitY);
    ctx.lineTo(width - a.right, limitY);
    ctx.strokeStyle = COLORS.yellow;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    label(
      ctx,
      `ζ(s) = ${limit.toFixed(3)}`,
      a.left + 5,
      limitY - 9,
      "left",
      COLORS.yellow,
    );
  }

  ctx.beginPath();
  sums.forEach((value, i) => {
    if (i === 0) ctx.moveTo(x(i + 1), y(value));
    else ctx.lineTo(x(i + 1), y(value));
  });
  ctx.strokeStyle = COLORS.yellowBright;
  ctx.lineWidth = 2.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x(count), y(sums[sums.length - 1]), 4, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.yellow;
  ctx.fill();
  return sums[sums.length - 1];
}

export function drawTerms(canvas, power, count) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const a = axes(ctx, width, height, { left: 58, xLines: 4, yLines: 5 });
  const x = (n) => a.left + ((n - 1) / Math.max(count - 1, 1)) * a.plotWidth;
  const y = (term) =>
    a.top + (a.plotHeight * Math.min(5, Math.max(0, -Math.log10(term)))) / 5;
  ctx.font = canvasFont();
  ctx.textBaseline = "middle";
  [1, 0.1, 0.01, 0.001, 0.0001, 0.00001].forEach((tick, index) => {
    label(
      ctx,
      String(tick),
      a.left - 9,
      a.top + (a.plotHeight * index) / 5,
      "right",
    );
  });
  [1, Math.ceil(count / 3), Math.ceil((count * 2) / 3), count].forEach((n) => {
    label(ctx, String(n), x(n), height - 15);
  });
  const barWidth = Math.max(2, Math.min(9, (a.plotWidth / count) * 0.65));
  ctx.fillStyle = COLORS.yellowGold;
  for (let n = 1; n <= count; n++) {
    const term = Math.pow(n, -power);
    ctx.fillRect(
      x(n) - barWidth / 2,
      y(term),
      barWidth,
      height - a.bottom - y(term),
    );
  }
  label(ctx, "term number n", width - a.right, height - 5, "right");
  return Math.pow(count, -power);
}

export function drawHarmonic(canvas, count) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const a = axes(ctx, width, height, { left: 52, right: 20 });
  const sums = partialSums(1, count);
  const approximation = sums.map(
    (_, index) => Math.log(index + 1) + 0.5772156649,
  );
  const maxValue = Math.max(sums[count - 1], approximation[count - 1]) * 1.08;
  const x = (index) => a.left + (index / Math.max(count - 1, 1)) * a.plotWidth;
  const y = (value) => a.top + a.plotHeight * (1 - value / maxValue);
  ctx.font = canvasFont();
  ctx.textBaseline = "middle";
  for (let tick = 0; tick <= 4; tick++) {
    label(
      ctx,
      (maxValue * (1 - tick / 4)).toFixed(1),
      a.left - 8,
      a.top + (a.plotHeight * tick) / 4,
      "right",
    );
  }
  [1, Math.round(count / 2), count].forEach((n) =>
    label(ctx, String(n), x(n - 1), height - 15),
  );
  [
    [sums, COLORS.yellowBright],
    [approximation, COLORS.yellowGold],
  ].forEach(([values, color]) => {
    ctx.beginPath();
    values.forEach((value, index) => {
      if (index === 0) ctx.moveTo(x(index), y(value));
      else ctx.lineTo(x(index), y(value));
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  });
  label(ctx, "N", width - a.right, height - 5, "right");
  return { sum: sums[count - 1], estimate: approximation[count - 1] };
}

export function drawBoundary(canvas, power) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const a = axes(ctx, width, height, { left: 52, right: 20, xLines: 3 });
  const counts = [10, 100, 1000];
  const values = counts.map((count) => partialSums(power, count)[count - 1]);
  const maxValue = Math.max(...values) * 1.12;
  const y = (value) => a.top + a.plotHeight * (1 - value / maxValue);
  const centers = counts.map(
    (_, index) => a.left + ((index + 0.5) / counts.length) * a.plotWidth,
  );
  ctx.font = canvasFont();
  ctx.textBaseline = "middle";
  for (let tick = 0; tick <= 4; tick++) {
    label(
      ctx,
      (maxValue * (1 - tick / 4)).toFixed(1),
      a.left - 8,
      a.top + (a.plotHeight * tick) / 4,
      "right",
    );
  }
  values.forEach((value, index) => {
    const barWidth = Math.min(42, a.plotWidth / 5);
    ctx.fillStyle = [COLORS.yellowGold, COLORS.yellowBright, COLORS.yellow][
      index
    ];
    ctx.fillRect(
      centers[index] - barWidth / 2,
      y(value),
      barWidth,
      height - a.bottom - y(value),
    );
    label(ctx, String(counts[index]), centers[index], height - 15);
    label(
      ctx,
      value.toFixed(2),
      centers[index],
      y(value) - 10,
      "center",
      "#dedede",
    );
  });
  label(ctx, "terms in partial sum", width - a.right, height - 5, "right");
  return values;
}

export function drawComplexCurve(canvas, sigma, t, count) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const values = complexPartialSums(sigma, t, count);
  const path = [{ re: 0, im: 0 }, ...values];
  const complexTarget = zeta(sigma, t);
  const extent =
    Math.max(
      1.25,
      ...[...path, complexTarget].map((point) =>
        Math.max(Math.abs(point.re), Math.abs(point.im)),
      ),
    ) * 1.15;
  const margin = 35;
  const plotWidth = width - margin * 2;
  const plotHeight = height - margin * 2;
  const x = (value) => margin + ((value + extent) / (extent * 2)) * plotWidth;
  const y = (value) => margin + ((extent - value) / (extent * 2)) * plotHeight;
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(margin, y(0));
  ctx.lineTo(width - margin, y(0));
  ctx.moveTo(x(0), margin);
  ctx.lineTo(x(0), height - margin);
  ctx.stroke();
  ctx.fillStyle = COLORS.muted;
  ctx.font = canvasFont();
  ctx.textAlign = "center";
  ctx.fillText(`−${extent.toFixed(1)}`, margin, height - 11);
  ctx.fillText(extent.toFixed(1), width - margin, height - 11);
  ctx.textAlign = "left";
  ctx.fillText("Re", width - margin + 6, y(0));
  ctx.fillText("Im", x(0) + 7, margin + 5);
  ctx.beginPath();
  path.forEach((point, index) => {
    if (index === 0) ctx.moveTo(x(point.re), y(point.im));
    else ctx.lineTo(x(point.re), y(point.im));
  });
  ctx.strokeStyle = COLORS.yellowBright;
  ctx.lineWidth = 2;
  ctx.stroke();
  const partial = values[values.length - 1];
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x(partial.re), y(partial.im));
  ctx.lineTo(x(complexTarget.re), y(complexTarget.im));
  ctx.strokeStyle = COLORS.muted;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.setLineDash([]);
  [
    [path[0], COLORS.muted, 3.5],
    [complexTarget, COLORS.coral, 6],
    [partial, COLORS.yellow, 4],
  ].forEach(([point, color, radius]) => {
    ctx.beginPath();
    ctx.arc(x(point.re), y(point.im), radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });
  ctx.font = canvasFont();
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.muted;
  ctx.textAlign = "right";
  return { partial, complexTarget };
}

function mapPlanePoint(x, y, range, bounds) {
  return {
    x: bounds.left + ((x + range) / (range * 2)) * bounds.width,
    y: bounds.top + ((range - y) / (range * 2)) * bounds.height,
  };
}

export function drawSquareMap(canvas, a, b) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const gap = 34;
  const panelWidth = (width - gap - 36) / 2;
  const panelHeight = height - 54;
  const input = { left: 18, top: 34, width: panelWidth, height: panelHeight };
  const output = {
    left: input.left + panelWidth + gap,
    top: 34,
    width: panelWidth,
    height: panelHeight,
  };
  const drawGrid = (bounds, inputPlane) => {
    for (let value = -2; value <= 2; value += 0.5) {
      [true, false].forEach((vertical) => {
        ctx.beginPath();
        for (let step = 0; step <= 80; step++) {
          const q = -2 + (step / 80) * 4;
          const point = vertical ? { x: value, y: q } : { x: q, y: value };
          const mapped = inputPlane
            ? mapPlanePoint(point.x, point.y, 2, bounds)
            : mapPlanePoint(
                point.x * point.x - point.y * point.y,
                2 * point.x * point.y,
                8,
                bounds,
              );
          if (step === 0) ctx.moveTo(mapped.x, mapped.y);
          else ctx.lineTo(mapped.x, mapped.y);
        }
        ctx.strokeStyle = Math.abs(value) < 0.001 ? COLORS.muted : COLORS.grid;
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }
  };
  drawGrid(input, true);
  drawGrid(output, false);
  ctx.fillStyle = COLORS.muted;
  ctx.font = canvasFont();
  ctx.textAlign = "center";
  ctx.fillText("input plane: s", input.left + panelWidth / 2, 15);
  ctx.fillText("output plane: s²", output.left + panelWidth / 2, 15);
  const inputPoint = mapPlanePoint(a, b, 2, input);
  const outputPoint = mapPlanePoint(a * a - b * b, 2 * a * b, 8, output);
  [
    [inputPoint, COLORS.yellow],
    [outputPoint, COLORS.yellowGold],
  ].forEach(([point, color]) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });
  return { re: a * a - b * b, im: 2 * a * b };
}

function drawRealGraph(canvas, minX, maxX, selected, zeros = []) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const margin = { left: 50, right: 18, top: 20, bottom: 32 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const transform = (value) =>
    Math.sign(value) * Math.log10(1 + Math.abs(value));
  const x = (value) =>
    margin.left + ((value - minX) / (maxX - minX)) * plotWidth;
  const y = (value) =>
    margin.top + (1 - (transform(value) + 4) / 8) * plotHeight;
  const zeroY = y(0);
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(margin.left, zeroY);
  ctx.lineTo(width - margin.right, zeroY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x(minX), margin.top);
  ctx.lineTo(x(minX), height - margin.bottom);
  ctx.stroke();
  ctx.font = canvasFont();
  ctx.fillStyle = COLORS.muted;
  ctx.textAlign = "center";
  [minX, Math.round((minX + maxX) / 2), maxX].forEach((tick) =>
    ctx.fillText(String(tick), x(tick), height - 11),
  );
  ctx.textAlign = "left";
  ctx.fillText("s", width - margin.right + 4, height - margin.bottom);
  const drawRange = (start, end) => {
    ctx.beginPath();
    let started = false;
    for (let index = 0; index <= 300; index++) {
      const input = start + ((end - start) * index) / 300;
      const value = zeta(input, 0).re;
      if (!Number.isFinite(value) || Math.abs(value) > 1e5) {
        started = false;
        continue;
      }
      if (!started) {
        ctx.moveTo(x(input), y(value));
        started = true;
      } else {
        ctx.lineTo(x(input), y(value));
      }
    }
    ctx.strokeStyle = COLORS.yellowBright;
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  if (maxX > 1 && minX < 1) {
    drawRange(minX, 0.92);
    drawRange(1.08, maxX);
    ctx.beginPath();
    ctx.moveTo(x(1), margin.top);
    ctx.lineTo(x(1), height - margin.bottom);
    ctx.strokeStyle = COLORS.coral;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, "pole", x(1), margin.top - 5, "center", COLORS.coral);
  } else {
    drawRange(minX, maxX);
  }
  zeros.forEach((zero) => {
    ctx.beginPath();
    ctx.arc(x(zero), zeroY, 4, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.yellow;
    ctx.fill();
  });
  if (selected >= minX && selected <= maxX && Math.abs(selected - 1) > 0.08) {
    const value = zeta(selected, 0).re;
    if (Number.isFinite(value) && Math.abs(value) <= 1e5) {
      ctx.beginPath();
      ctx.arc(x(selected), y(value), 5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.yellow;
      ctx.fill();
    }
  }
  return selected === 1 ? Infinity : zeta(selected, 0).re;
}

export function drawRealZeta(canvas, selected) {
  return drawRealGraph(canvas, -3, 3, selected);
}

export function drawCriticalStrip(canvas, sigma, t) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const left = 44;
  const right = 18;
  const top = 20;
  const bottom = 32;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const x = (value) => left + value * plotWidth;
  const y = (value) => top + (1 - value / 80) * plotHeight;
  ctx.fillStyle = "rgba(244, 205, 121, 0.08)";
  ctx.fillRect(x(0), top, plotWidth, plotHeight);
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  [0, 20, 40, 60, 80].forEach((tick) => {
    ctx.moveTo(left, y(tick));
    ctx.lineTo(width - right, y(tick));
  });
  ctx.stroke();
  ctx.setLineDash([4, 4]);
  [0, 1].forEach((edge) => {
    ctx.beginPath();
    ctx.moveTo(x(edge), top);
    ctx.lineTo(x(edge), height - bottom);
    ctx.strokeStyle = COLORS.muted;
    ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x(0.5), top);
  ctx.lineTo(x(0.5), height - bottom);
  ctx.strokeStyle = COLORS.yellow;
  ctx.lineWidth = 2;
  ctx.stroke();
  firstZeroHeights.forEach((zero, index) => {
    if (zero > 80) return;
    ctx.beginPath();
    ctx.arc(x(0.5), y(zero), 3.5, 0, Math.PI * 2);
    ctx.fillStyle = index === 0 ? COLORS.coral : COLORS.yellowBright;
    ctx.fill();
  });
  ctx.beginPath();
  ctx.arc(x(sigma), y(t), 5, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.yellowGold;
  ctx.fill();
  ctx.font = canvasFont();
  ctx.fillStyle = COLORS.muted;
  ctx.textAlign = "center";
  [0, 0.5, 1].forEach((tick) =>
    ctx.fillText(String(tick), x(tick), height - 11),
  );
  [0, 20, 40, 60, 80].forEach((tick) =>
    ctx.fillText(String(tick), left - 18, y(tick)),
  );
  ctx.textAlign = "right";
  ctx.fillText("σ", width - right, height - 11);
  ctx.textAlign = "left";
  ctx.fillText("t", left + 6, top + 8);
}

export function drawTrivialZeros(canvas, count) {
  const zeros = Array.from({ length: count }, (_, index) => -2 * (index + 1));
  drawRealGraph(canvas, -13, 0, -0.5, zeros);
  return zeros;
}

export function drawCompare(canvas, count, power) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const a = axes(ctx, width, height, {
    left: 52,
    right: 20,
    top: 22,
    bottom: 36,
    xLines: 3,
    yLines: 4,
  });
  const sums = partialSums(power, count);
  const sumValue = sums[count - 1];
  const productValue = primeProduct(count, power);
  const target = zeta(power, 0).re;
  const values = [sumValue, productValue, target];
  const maxValue = Math.max(...values.filter(Number.isFinite), 1) * 1.15;
  const y = (value) => a.top + a.plotHeight * (1 - value / maxValue);
  const centers = [
    a.left + a.plotWidth * 0.2,
    a.left + a.plotWidth * 0.5,
    a.left + a.plotWidth * 0.8,
  ];
  const captions = ["first N terms", "first N primes", "ζ(s) approx."];
  const colors = [COLORS.yellowBright, COLORS.yellowGold, COLORS.yellow];
  ctx.font = canvasFont(FONT_SIZE.small);
  values.forEach((value, index) => {
    if (!Number.isFinite(value)) return;
    const barWidth = Math.min(55, a.plotWidth / 4);
    ctx.fillStyle = colors[index];
    ctx.fillRect(
      centers[index] - barWidth / 2,
      y(value),
      barWidth,
      height - a.bottom - y(value),
    );
    label(
      ctx,
      value.toFixed(3),
      centers[index],
      y(value) - 10,
      "center",
      colors[index],
    );
    label(ctx, captions[index], centers[index], height - 15);
  });
  return { sum: sumValue, product: productValue, target };
}

function drawPlaneAxes(ctx, width, height, xRange, yRange, title) {
  const margin = 30;
  const plotWidth = width - margin * 2;
  const plotHeight = height - margin * 2;
  const xZero =
    margin + ((0 - xRange[0]) / (xRange[1] - xRange[0])) * plotWidth;
  const yZero =
    margin + ((yRange[1] - 0) / (yRange[1] - yRange[0])) * plotHeight;
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(margin, yZero);
  ctx.lineTo(width - margin, yZero);
  ctx.moveTo(xZero, margin);
  ctx.lineTo(xZero, height - margin);
  ctx.stroke();
  ctx.fillStyle = COLORS.muted;
  ctx.font = canvasFont();
  ctx.textAlign = "left";
  ctx.fillText(title, margin, 15);
  ctx.textAlign = "center";
  ctx.fillText(String(xRange[0]), margin, height - 9);
  ctx.fillText(String(xRange[1]), width - margin, height - 9);
  ctx.textAlign = "left";
  ctx.fillText("Re", width - margin + 7, yZero);
  ctx.fillText("Im", xZero + 7, margin + 5);
  return {
    x: (value) =>
      margin + ((value - xRange[0]) / (xRange[1] - xRange[0])) * plotWidth,
    y: (value) =>
      margin + ((yRange[1] - value) / (yRange[1] - yRange[0])) * plotHeight,
    xZero,
    yZero,
  };
}

export function drawComplexPoint(inputCanvas, outputCanvas, sigma, t, value) {
  const input = prepare(inputCanvas);
  input.ctx.clearRect(0, 0, input.width, input.height);
  const plane = drawPlaneAxes(
    input.ctx,
    input.width,
    input.height,
    [-1, 2.2],
    [-15, 15],
    "s = σ + ti",
  );
  const px = plane.x(sigma);
  const py = plane.y(t);
  input.ctx.beginPath();
  input.ctx.arc(px, py, 7, 0, Math.PI * 2);
  input.ctx.fillStyle = COLORS.yellow;
  input.ctx.fill();
  input.ctx.strokeStyle = COLORS.yellow;
  input.ctx.beginPath();
  input.ctx.moveTo(px, plane.yZero);
  input.ctx.lineTo(px, py);
  input.ctx.stroke();

  const output = prepare(outputCanvas);
  output.ctx.clearRect(0, 0, output.width, output.height);
  const outputPlane = drawPlaneAxes(
    output.ctx,
    output.width,
    output.height,
    [-1, 1],
    [-1, 1],
    "ζ(s)",
  );
  if (!Number.isFinite(value.re) || !Number.isFinite(value.im)) return;
  const re = Math.tanh(value.re / 5);
  const im = Math.tanh(value.im / 5);
  const vx = outputPlane.x(re);
  const vy = outputPlane.y(im);
  output.ctx.strokeStyle = COLORS.yellowGold;
  output.ctx.lineWidth = 2;
  output.ctx.beginPath();
  output.ctx.moveTo(outputPlane.xZero, outputPlane.yZero);
  output.ctx.lineTo(vx, vy);
  output.ctx.stroke();
  output.ctx.beginPath();
  output.ctx.arc(vx, vy, 6, 0, Math.PI * 2);
  output.ctx.fillStyle = COLORS.yellowGold;
  output.ctx.fill();
}

export function drawTrace(canvas, maxT) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const plane = drawPlaneAxes(
    ctx,
    width,
    height,
    [-6, 6],
    [-6, 6],
    "ζ(1/2 + ti)",
  );
  ctx.beginPath();
  const samples = Math.max(80, Math.ceil(maxT * 9));
  let started = false;
  for (let i = 0; i <= samples; i++) {
    const value = zeta(0.5, (maxT * i) / samples);
    if (
      !Number.isFinite(value.re) ||
      !Number.isFinite(value.im) ||
      Math.hypot(value.re, value.im) > 20
    ) {
      started = false;
      continue;
    }
    const x = plane.x(value.re);
    const y = plane.y(value.im);
    if (!started) {
      ctx.moveTo(x, y);
      started = true;
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.strokeStyle = COLORS.yellowBright;
  ctx.lineWidth = 2;
  ctx.stroke();

  firstZeroHeights.forEach((zero, index) => {
    if (zero > maxT) return;
    const value = zeta(0.5, zero);
    ctx.beginPath();
    ctx.arc(
      plane.x(value.re),
      plane.y(value.im),
      index === 0 ? 5 : 3.5,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = index === 0 ? COLORS.coral : COLORS.yellow;
    ctx.fill();
  });
}

export function drawZeros(canvas, count) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const margin = 45;
  const axisY = height * 0.58;
  const scaleX = (t) => margin + (t / 80) * (width - margin * 2);
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(margin, axisY);
  ctx.lineTo(width - margin, axisY);
  ctx.stroke();
  ctx.font = canvasFont();
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.muted;
  [0, 20, 40, 60, 80].forEach((tick) => {
    const x = scaleX(tick);
    ctx.beginPath();
    ctx.moveTo(x, axisY - 5);
    ctx.lineTo(x, axisY + 5);
    ctx.strokeStyle = COLORS.grid;
    ctx.stroke();
    ctx.fillText(String(tick), x, axisY + 20);
  });
  ctx.textAlign = "left";
  ctx.fillText("t (height)", width - margin, axisY + 37);
  ctx.fillStyle = COLORS.muted;
  ctx.fillText("real part σ", 14, 23);
  ctx.font = canvasFont(FONT_SIZE.large);
  ctx.fillStyle = COLORS.yellowGold;
  ctx.fillText("0", 25, axisY);
  ctx.fillStyle = COLORS.yellow;
  ctx.fillText("1/2", 25, axisY - 34);
  ctx.fillStyle = COLORS.yellowGold;
  ctx.fillText("1", 25, axisY - 68);
  ctx.strokeStyle = COLORS.yellowGold;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(margin, axisY - 68);
  ctx.lineTo(width - margin, axisY - 68);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = COLORS.yellow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(margin, axisY - 34);
  ctx.lineTo(width - margin, axisY - 34);
  ctx.stroke();
  firstZeroHeights.slice(0, count).forEach((zero, index) => {
    ctx.beginPath();
    ctx.arc(scaleX(zero), axisY - 34, index === 0 ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = index === 0 ? COLORS.coral : COLORS.yellowBright;
    ctx.fill();
  });
}

export function drawPrimeProduct(canvas, count) {
  const { ctx, width, height } = prepare(canvas);
  ctx.clearRect(0, 0, width, height);
  const a = axes(ctx, width, height, {
    left: 54,
    right: 20,
    top: 20,
    bottom: 34,
  });
  const values = [];
  for (let n = 1; n <= count; n++) values.push(primeProduct(n));
  const limit = (Math.PI * Math.PI) / 6;
  const y = (value) => a.top + a.plotHeight * (1 - (value - 1) / 0.75);
  const x = (index) => a.left + (index / Math.max(count - 1, 1)) * a.plotWidth;
  ctx.font = canvasFont();
  ctx.textBaseline = "middle";
  [1, 1.25, 1.5, 1.75].forEach((tick) =>
    label(ctx, tick.toFixed(2), a.left - 9, y(tick), "right"),
  );
  [0, 0.5, 1].forEach((fraction) => {
    label(
      ctx,
      String(Math.max(1, Math.round(fraction * (count - 1)) + 1)),
      a.left + fraction * a.plotWidth,
      height - 15,
    );
  });
  const targetY = y(limit);
  ctx.strokeStyle = COLORS.yellow;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(a.left, targetY);
  ctx.lineTo(width - a.right, targetY);
  ctx.stroke();
  ctx.setLineDash([]);
  label(ctx, "π²/6", width - a.right, targetY - 10, "right", COLORS.yellow);
  ctx.beginPath();
  values.forEach((value, index) => {
    if (index === 0) ctx.moveTo(x(index), y(value));
    else ctx.lineTo(x(index), y(value));
  });
  ctx.strokeStyle = COLORS.yellowGold;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  values.forEach((value, index) => {
    ctx.beginPath();
    ctx.arc(x(index), y(value), 3, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.yellowBright;
    ctx.fill();
  });
  label(ctx, "number of prime factors", width - a.right, height - 5, "right");
  return { value: values[values.length - 1], prime: primes[count - 1] };
}
