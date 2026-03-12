'use client';

import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface DieType {
  sides: number;
  label: string;
  color: string;
}

interface RollResult {
  dieType: number;
  rolls: number[];
  total: number;
  timestamp: number;
}

const DICE_TYPES: DieType[] = [
  { sides: 4, label: 'D4', color: 'text-red-400' },
  { sides: 6, label: 'D6', color: 'text-orange-400' },
  { sides: 8, label: 'D8', color: 'text-yellow-400' },
  { sides: 10, label: 'D10', color: 'text-green-400' },
  { sides: 12, label: 'D12', color: 'text-cyan-400' },
  { sides: 20, label: 'D20', color: 'text-blue-400' },
  { sides: 100, label: 'D100', color: 'text-purple-400' },
];

export default function DiceRoller() {
  const { t } = useLanguage();
  const [selectedDie, setSelectedDie] = useState<DieType>(DICE_TYPES[5]); // D20 default
  const [diceCount, setDiceCount] = useState(1);
  const [modifier, setModifier] = useState(0);
  const [results, setResults] = useState<RollResult[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [currentRoll, setCurrentRoll] = useState<number[] | null>(null);

  const rollDice = useCallback(() => {
    setIsRolling(true);

    // Animate rolling effect
    let animationCount = 0;
    const animationInterval = setInterval(() => {
      const fakeRolls = Array.from({ length: diceCount }, () =>
        Math.floor(Math.random() * selectedDie.sides) + 1
      );
      setCurrentRoll(fakeRolls);
      animationCount++;

      if (animationCount >= 10) {
        clearInterval(animationInterval);

        // Final roll
        const finalRolls = Array.from({ length: diceCount }, () =>
          Math.floor(Math.random() * selectedDie.sides) + 1
        );
        const total = finalRolls.reduce((sum, roll) => sum + roll, 0) + modifier;

        setCurrentRoll(finalRolls);
        setIsRolling(false);

        const newResult: RollResult = {
          dieType: selectedDie.sides,
          rolls: finalRolls,
          total,
          timestamp: Date.now(),
        };

        setResults((prev) => [newResult, ...prev.slice(0, 19)]);
      }
    }, 50);
  }, [selectedDie, diceCount, modifier]);

  const clearHistory = () => {
    setResults([]);
    setCurrentRoll(null);
  };

  const formatRollNotation = (): string => {
    let notation = `${diceCount}d${selectedDie.sides}`;
    if (modifier > 0) notation += `+${modifier}`;
    if (modifier < 0) notation += `${modifier}`;
    return notation;
  };

  const displayTotal = currentRoll
    ? currentRoll.reduce((sum, roll) => sum + roll, 0) + modifier
    : null;

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🎲</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_diceRoller_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_diceRoller_desc')}
        </p>
      </div>

      {/* Die Type Selection */}
      <div className="border border-gray-700 p-4 mb-4">
        <div className="text-gray-500 text-xs mb-3">{t('miniApp_diceRoller_selectDieType')}</div>
        <div className="flex flex-wrap gap-2">
          {DICE_TYPES.map((die) => (
            <button
              key={die.sides}
              onClick={() => setSelectedDie(die)}
              className={`px-4 py-2 border transition-colors font-mono ${
                selectedDie.sides === die.sides
                  ? `border-gray-500 bg-gray-800 ${die.color}`
                  : 'border-gray-700 text-gray-500 hover:text-white hover:border-gray-500'
              }`}
            >
              {die.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dice Count and Modifier */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="border border-gray-700 p-4">
          <div className="text-gray-500 text-xs mb-2">{t('miniApp_diceRoller_numberOfDice')}</div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDiceCount(Math.max(1, diceCount - 1))}
              className="w-10 h-10 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
            >
              -
            </button>
            <span className="text-2xl text-white font-mono w-8 text-center">
              {diceCount}
            </span>
            <button
              onClick={() => setDiceCount(Math.min(20, diceCount + 1))}
              className="w-10 h-10 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
            >
              +
            </button>
          </div>
        </div>

        <div className="border border-gray-700 p-4">
          <div className="text-gray-500 text-xs mb-2">{t('miniApp_diceRoller_modifier')}</div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setModifier(modifier - 1)}
              className="w-10 h-10 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
            >
              -
            </button>
            <span className={`text-2xl font-mono w-12 text-center ${
              modifier > 0 ? 'text-green-400' : modifier < 0 ? 'text-red-400' : 'text-white'
            }`}>
              {modifier > 0 ? `+${modifier}` : modifier}
            </span>
            <button
              onClick={() => setModifier(modifier + 1)}
              className="w-10 h-10 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Roll Notation Display */}
      <div className="text-center mb-4">
        <span className="text-gray-500 text-sm">{t('miniApp_diceRoller_rolling')}: </span>
        <span className={`font-mono ${selectedDie.color}`}>
          {formatRollNotation()}
        </span>
      </div>

      {/* Roll Button */}
      <button
        onClick={rollDice}
        disabled={isRolling}
        className={`w-full py-4 text-lg font-mono mb-6 transition-all ${
          isRolling
            ? 'bg-gray-700 text-gray-400 cursor-wait'
            : 'bg-cyan-400 text-black hover:bg-cyan-300'
        }`}
      >
        {isRolling ? t('miniApp_diceRoller_rollingAnim') : `${t('miniApp_diceRoller_roll')} ${formatRollNotation()}`}
      </button>

      {/* Current Roll Display */}
      {currentRoll && (
        <div className="border border-gray-700 p-6 mb-6">
          <div className="text-gray-500 text-xs mb-4 text-center">{t('miniApp_diceRoller_result')}</div>

          {/* Individual dice results */}
          {diceCount > 1 && (
            <div className="flex flex-wrap justify-center gap-2 mb-4">
              {currentRoll.map((roll, index) => (
                <div
                  key={index}
                  className={`w-12 h-12 border border-gray-600 flex items-center justify-center font-mono text-lg ${
                    roll === selectedDie.sides ? 'text-green-400 border-green-400' :
                    roll === 1 ? 'text-red-400 border-red-400' :
                    'text-white'
                  } ${isRolling ? 'animate-pulse' : ''}`}
                >
                  {roll}
                </div>
              ))}
            </div>
          )}

          {/* Total */}
          <div className="text-center">
            <div className={`text-6xl font-mono ${selectedDie.color} ${isRolling ? 'animate-pulse' : ''}`}>
              {displayTotal}
            </div>
            {modifier !== 0 && diceCount > 0 && (
              <div className="text-gray-500 text-sm mt-2">
                {currentRoll.reduce((sum, r) => sum + r, 0)} {modifier > 0 ? '+' : ''}{modifier} = {displayTotal}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Roll History */}
      {results.length > 0 && (
        <div className="border border-gray-700 p-4">
          <div className="flex justify-between items-center mb-3">
            <div className="text-gray-500 text-xs">{t('miniApp_diceRoller_rollHistory')}</div>
            <button
              onClick={clearHistory}
              className="text-gray-500 text-xs hover:text-red-400 transition-colors"
            >
              {t('miniApp_common_clear')}
            </button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {results.map((result, index) => (
              <div
                key={result.timestamp}
                className={`flex justify-between items-center py-2 border-b border-gray-800 ${
                  index === 0 ? 'text-white' : 'text-gray-500'
                }`}
              >
                <span className="font-mono text-sm">
                  {result.rolls.length}d{result.dieType}
                  {result.rolls.length > 1 && (
                    <span className="text-gray-500 ml-2">
                      [{result.rolls.join(', ')}]
                    </span>
                  )}
                </span>
                <span className="font-mono font-bold">
                  {result.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Roll Buttons */}
      <div className="mt-6">
        <div className="text-gray-500 text-xs mb-3">{t('miniApp_diceRoller_quickRolls')}</div>
        <div className="flex flex-wrap gap-2">
          {[
            { notation: '1d20', dice: 1, sides: 20, mod: 0 },
            { notation: '2d6', dice: 2, sides: 6, mod: 0 },
            { notation: '1d20+5', dice: 1, sides: 20, mod: 5 },
            { notation: '4d6', dice: 4, sides: 6, mod: 0 },
            { notation: '1d100', dice: 1, sides: 100, mod: 0 },
          ].map((quick) => (
            <button
              key={quick.notation}
              onClick={() => {
                const die = DICE_TYPES.find(d => d.sides === quick.sides);
                if (die) {
                  setSelectedDie(die);
                  setDiceCount(quick.dice);
                  setModifier(quick.mod);
                  // Small delay to let state update, then roll
                  setTimeout(() => {
                    const rolls = Array.from({ length: quick.dice }, () =>
                      Math.floor(Math.random() * quick.sides) + 1
                    );
                    const total = rolls.reduce((sum, roll) => sum + roll, 0) + quick.mod;
                    setCurrentRoll(rolls);
                    setResults((prev) => [{
                      dieType: quick.sides,
                      rolls,
                      total,
                      timestamp: Date.now(),
                    }, ...prev.slice(0, 19)]);
                  }, 100);
                }
              }}
              className="px-3 py-2 border border-gray-700 text-gray-400 hover:text-cyan-400 hover:border-cyan-400 transition-colors font-mono text-sm"
            >
              {quick.notation}
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="text-gray-500 text-xs mt-6 space-y-1">
        <p>{t('miniApp_diceRoller_infoStandard')}</p>
        <p>{t('miniApp_diceRoller_infoHighlights')}</p>
        <p>{t('miniApp_diceRoller_infoNotation')}</p>
      </div>
    </div>
  );
}
