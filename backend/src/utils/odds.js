function americanToDecimal(american) {
  const a = Number(american);
  if (a > 0) return 1 + a / 100;
  return 1 + 100 / Math.abs(a);
}

function decimalToAmerican(decimal) {
  const d = Number(decimal);
  if (d >= 2) return Math.round((d - 1) * 100);
  return Math.round(-100 / (d - 1));
}

function decimalToProb(decimal) { return 1 / decimal; }
function probToDecimal(p) { return 1 / p; }
function americanToProb(american) { return decimalToProb(americanToDecimal(american)); }
function probToAmerican(p) { return decimalToAmerican(probToDecimal(p)); }

function devigTwoWay(oddsA, oddsB) {
  const pA = americanToProb(oddsA);
  const pB = americanToProb(oddsB);
  const total = pA + pB;
  return { trueA: pA / total, trueB: pB / total };
}

function kellyFraction(edgeProb, oddsAmerican) {
  const b = americanToDecimal(oddsAmerican) - 1;
  const p = edgeProb;
  const q = 1 - p;
  const f = (b * p - q) / b;
  return Math.max(0, f);
}

function clvPct(entryAmerican, closingAmerican) {
  const entryDec = americanToDecimal(entryAmerican);
  const closeDec = americanToDecimal(closingAmerican);
  return ((closeDec - entryDec) / entryDec) * 100;
}

module.exports = {
  americanToDecimal, decimalToAmerican, decimalToProb, probToDecimal,
  americanToProb, probToAmerican, devigTwoWay, kellyFraction, clvPct
};
