/* TradeCalc Open — pure calculation functions. No DOM access. */
(function (root) {
  'use strict';

  function isFinitePositive(n) {
    return typeof n === 'number' && Number.isFinite(n) && n > 0;
  }

  function positionSize(balance, riskPercent, stopLossPips, pipValuePerLot) {
    if (!isFinitePositive(balance) || !isFinitePositive(riskPercent) || riskPercent > 100) return null;
    if (!isFinitePositive(stopLossPips) || !isFinitePositive(pipValuePerLot)) return null;
    var riskAmount = balance * (riskPercent / 100);
    var standardLots = riskAmount / (stopLossPips * pipValuePerLot);
    if (!Number.isFinite(standardLots) || standardLots <= 0) return null;
    return {
      riskAmount: riskAmount,
      standardLots: standardLots,
      miniLots: standardLots * 10,
      microLots: standardLots * 100,
      pipValue: standardLots * pipValuePerLot
    };
  }

  function liquidationPrice(direction, entryPrice, leverage, mmrPercent) {
    if (direction !== 'long' && direction !== 'short') return null;
    if (!isFinitePositive(entryPrice) || !isFinitePositive(leverage) || leverage > 125) return null;
    if (typeof mmrPercent !== 'number' || !Number.isFinite(mmrPercent) || mmrPercent < 0 || mmrPercent >= 100) return null;
    var mmr = mmrPercent / 100;
    var price = direction === 'long'
      ? entryPrice * (1 - 1 / leverage + mmr)
      : entryPrice * (1 + 1 / leverage - mmr);
    if (!Number.isFinite(price) || price <= 0) return null;
    return price;
  }

  function cryptoPosition(direction, entryPrice, margin, leverage) {
    if (direction !== 'long' && direction !== 'short') return null;
    if (!isFinitePositive(entryPrice) || !isFinitePositive(margin) || !isFinitePositive(leverage) || leverage > 125) return null;
    var notional = margin * leverage;
    var quantity = notional / entryPrice;
    return { notional: notional, quantity: quantity, margin: margin };
  }

  function roePercent(direction, entryPrice, exitPrice, leverage) {
    if (direction !== 'long' && direction !== 'short') return null;
    if (!isFinitePositive(entryPrice) || !isFinitePositive(exitPrice) || !isFinitePositive(leverage) || leverage > 125) return null;
    var move = direction === 'long' ? (exitPrice - entryPrice) / entryPrice : (entryPrice - exitPrice) / entryPrice;
    return move * leverage * 100;
  }

  function breakEvenWinRate(rewardRatio) {
    if (!isFinitePositive(rewardRatio)) return null;
    return (1 / (1 + rewardRatio)) * 100;
  }

  function riskReward(entryPrice, stopLoss, takeProfit, direction) {
    if (direction !== 'long' && direction !== 'short') return null;
    if (!isFinitePositive(entryPrice) || !isFinitePositive(stopLoss) || !isFinitePositive(takeProfit)) return null;
    var risk = direction === 'long' ? entryPrice - stopLoss : stopLoss - entryPrice;
    var reward = direction === 'long' ? takeProfit - entryPrice : entryPrice - takeProfit;
    if (!(risk > 0) || !(reward > 0)) return null;
    var rr = reward / risk;
    return {
      riskDistance: risk,
      rewardDistance: reward,
      rewardRatio: rr,
      breakEvenWinRate: breakEvenWinRate(rr)
    };
  }

  function projectBalance(balance, winRatePercent, rewardRatio, riskPercentPerTrade, trades) {
    if (!isFinitePositive(balance) || !isFinitePositive(rewardRatio)) return null;
    if (typeof winRatePercent !== 'number' || !Number.isFinite(winRatePercent) || winRatePercent < 0 || winRatePercent > 100) return null;
    if (!isFinitePositive(riskPercentPerTrade) || riskPercentPerTrade > 100) return null;
    var count = trades == null ? 50 : trades;
    if (!isFinitePositive(count)) return null;
    var p = winRatePercent / 100;
    var r = riskPercentPerTrade / 100;
    var winFactor = 1 + r * rewardRatio;
    var lossFactor = 1 - r;
    var multiplier = Math.pow(winFactor, p * count) * Math.pow(lossFactor, (1 - p) * count);
    if (!Number.isFinite(multiplier) || multiplier < 0) return null;
    return { multiplier: multiplier, endingBalance: balance * multiplier, trades: count };
  }

  function drawdownRecovery(lossPercent) {
    if (!isFinitePositive(lossPercent) || lossPercent >= 100) return null;
    return (lossPercent / (100 - lossPercent)) * 100;
  }

  var api = {
    positionSize: positionSize,
    liquidationPrice: liquidationPrice,
    cryptoPosition: cryptoPosition,
    roePercent: roePercent,
    breakEvenWinRate: breakEvenWinRate,
    riskReward: riskReward,
    projectBalance: projectBalance,
    drawdownRecovery: drawdownRecovery
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.TCOMath = api;
})(typeof window !== 'undefined' ? window : globalThis);
