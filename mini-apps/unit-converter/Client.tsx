'use client';

import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

type UnitCategory = 'length' | 'weight' | 'temperature' | 'volume' | 'area' | 'speed' | 'time' | 'data';

interface Unit {
  id: string;
  name: string;
  symbol: string;
  toBase: (value: number) => number;
  fromBase: (value: number) => number;
}

interface Category {
  id: UnitCategory;
  name: string;
  emoji: string;
  units: Unit[];
}

const CATEGORIES: Category[] = [
  {
    id: 'length',
    name: 'Length',
    emoji: '📏',
    units: [
      { id: 'mm', name: 'Millimeter', symbol: 'mm', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'cm', name: 'Centimeter', symbol: 'cm', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      { id: 'm', name: 'Meter', symbol: 'm', toBase: (v) => v, fromBase: (v) => v },
      { id: 'km', name: 'Kilometer', symbol: 'km', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'in', name: 'Inch', symbol: 'in', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
      { id: 'ft', name: 'Foot', symbol: 'ft', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { id: 'yd', name: 'Yard', symbol: 'yd', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
      { id: 'mi', name: 'Mile', symbol: 'mi', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
      { id: 'nmi', name: 'Nautical Mile', symbol: 'nmi', toBase: (v) => v * 1852, fromBase: (v) => v / 1852 },
    ],
  },
  {
    id: 'weight',
    name: 'Weight',
    emoji: '⚖️',
    units: [
      { id: 'mg', name: 'Milligram', symbol: 'mg', toBase: (v) => v / 1000000, fromBase: (v) => v * 1000000 },
      { id: 'g', name: 'Gram', symbol: 'g', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'kg', name: 'Kilogram', symbol: 'kg', toBase: (v) => v, fromBase: (v) => v },
      { id: 't', name: 'Metric Ton', symbol: 't', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'oz', name: 'Ounce', symbol: 'oz', toBase: (v) => v * 0.028349523125, fromBase: (v) => v / 0.028349523125 },
      { id: 'lb', name: 'Pound', symbol: 'lb', toBase: (v) => v * 0.45359237, fromBase: (v) => v / 0.45359237 },
      { id: 'st', name: 'Stone', symbol: 'st', toBase: (v) => v * 6.35029318, fromBase: (v) => v / 6.35029318 },
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    emoji: '🌡️',
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', name: 'Fahrenheit', symbol: '°F', toBase: (v) => (v - 32) * 5/9, fromBase: (v) => v * 9/5 + 32 },
      { id: 'k', name: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    emoji: '🧪',
    units: [
      { id: 'ml', name: 'Milliliter', symbol: 'mL', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'l', name: 'Liter', symbol: 'L', toBase: (v) => v, fromBase: (v) => v },
      { id: 'm3', name: 'Cubic Meter', symbol: 'm³', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'tsp', name: 'Teaspoon (US)', symbol: 'tsp', toBase: (v) => v * 0.00492892, fromBase: (v) => v / 0.00492892 },
      { id: 'tbsp', name: 'Tablespoon (US)', symbol: 'tbsp', toBase: (v) => v * 0.0147868, fromBase: (v) => v / 0.0147868 },
      { id: 'floz', name: 'Fluid Ounce (US)', symbol: 'fl oz', toBase: (v) => v * 0.0295735, fromBase: (v) => v / 0.0295735 },
      { id: 'cup', name: 'Cup (US)', symbol: 'cup', toBase: (v) => v * 0.236588, fromBase: (v) => v / 0.236588 },
      { id: 'pt', name: 'Pint (US)', symbol: 'pt', toBase: (v) => v * 0.473176, fromBase: (v) => v / 0.473176 },
      { id: 'gal', name: 'Gallon (US)', symbol: 'gal', toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
    ],
  },
  {
    id: 'area',
    name: 'Area',
    emoji: '📐',
    units: [
      { id: 'mm2', name: 'Square Millimeter', symbol: 'mm²', toBase: (v) => v / 1000000, fromBase: (v) => v * 1000000 },
      { id: 'cm2', name: 'Square Centimeter', symbol: 'cm²', toBase: (v) => v / 10000, fromBase: (v) => v * 10000 },
      { id: 'm2', name: 'Square Meter', symbol: 'm²', toBase: (v) => v, fromBase: (v) => v },
      { id: 'ha', name: 'Hectare', symbol: 'ha', toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
      { id: 'km2', name: 'Square Kilometer', symbol: 'km²', toBase: (v) => v * 1000000, fromBase: (v) => v / 1000000 },
      { id: 'in2', name: 'Square Inch', symbol: 'in²', toBase: (v) => v * 0.00064516, fromBase: (v) => v / 0.00064516 },
      { id: 'ft2', name: 'Square Foot', symbol: 'ft²', toBase: (v) => v * 0.092903, fromBase: (v) => v / 0.092903 },
      { id: 'ac', name: 'Acre', symbol: 'ac', toBase: (v) => v * 4046.86, fromBase: (v) => v / 4046.86 },
      { id: 'mi2', name: 'Square Mile', symbol: 'mi²', toBase: (v) => v * 2589988.11, fromBase: (v) => v / 2589988.11 },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    emoji: '🚀',
    units: [
      { id: 'mps', name: 'Meters per Second', symbol: 'm/s', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kph', name: 'Kilometers per Hour', symbol: 'km/h', toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
      { id: 'mph', name: 'Miles per Hour', symbol: 'mph', toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
      { id: 'fps', name: 'Feet per Second', symbol: 'ft/s', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { id: 'knot', name: 'Knot', symbol: 'kn', toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
    ],
  },
  {
    id: 'time',
    name: 'Time',
    emoji: '⏱️',
    units: [
      { id: 'ms', name: 'Millisecond', symbol: 'ms', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 's', name: 'Second', symbol: 's', toBase: (v) => v, fromBase: (v) => v },
      { id: 'min', name: 'Minute', symbol: 'min', toBase: (v) => v * 60, fromBase: (v) => v / 60 },
      { id: 'h', name: 'Hour', symbol: 'h', toBase: (v) => v * 3600, fromBase: (v) => v / 3600 },
      { id: 'd', name: 'Day', symbol: 'd', toBase: (v) => v * 86400, fromBase: (v) => v / 86400 },
      { id: 'wk', name: 'Week', symbol: 'wk', toBase: (v) => v * 604800, fromBase: (v) => v / 604800 },
      { id: 'mo', name: 'Month (30 days)', symbol: 'mo', toBase: (v) => v * 2592000, fromBase: (v) => v / 2592000 },
      { id: 'yr', name: 'Year (365 days)', symbol: 'yr', toBase: (v) => v * 31536000, fromBase: (v) => v / 31536000 },
    ],
  },
  {
    id: 'data',
    name: 'Data',
    emoji: '💾',
    units: [
      { id: 'b', name: 'Bit', symbol: 'b', toBase: (v) => v / 8, fromBase: (v) => v * 8 },
      { id: 'B', name: 'Byte', symbol: 'B', toBase: (v) => v, fromBase: (v) => v },
      { id: 'KB', name: 'Kilobyte', symbol: 'KB', toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
      { id: 'MB', name: 'Megabyte', symbol: 'MB', toBase: (v) => v * 1048576, fromBase: (v) => v / 1048576 },
      { id: 'GB', name: 'Gigabyte', symbol: 'GB', toBase: (v) => v * 1073741824, fromBase: (v) => v / 1073741824 },
      { id: 'TB', name: 'Terabyte', symbol: 'TB', toBase: (v) => v * 1099511627776, fromBase: (v) => v / 1099511627776 },
    ],
  },
];

function formatNumber(num: number): string {
  if (num === 0) return '0';
  if (Math.abs(num) < 0.000001 || Math.abs(num) >= 1000000000) {
    return num.toExponential(6);
  }
  if (Number.isInteger(num)) return num.toLocaleString();

  const precision = Math.abs(num) < 0.01 ? 8 : Math.abs(num) < 1 ? 6 : 4;
  return parseFloat(num.toPrecision(precision)).toLocaleString(undefined, { maximumFractionDigits: 10 });
}

export default function UnitConverter() {
  const { t } = useLanguage();
  const [category, setCategory] = useState<UnitCategory>('length');
  const [fromUnit, setFromUnit] = useState('m');
  const [toUnit, setToUnit] = useState('ft');
  const [inputValue, setInputValue] = useState('1');

  const currentCategory = CATEGORIES.find(c => c.id === category)!;
  const fromUnitData = currentCategory.units.find(u => u.id === fromUnit);
  const toUnitData = currentCategory.units.find(u => u.id === toUnit);

  const handleCategoryChange = useCallback((newCategory: UnitCategory) => {
    setCategory(newCategory);
    const cat = CATEGORIES.find(c => c.id === newCategory)!;
    setFromUnit(cat.units[0].id);
    setToUnit(cat.units[1]?.id || cat.units[0].id);
  }, []);

  const swapUnits = useCallback(() => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  }, [fromUnit, toUnit]);

  const convert = useCallback((): string => {
    const value = parseFloat(inputValue);
    if (isNaN(value) || !fromUnitData || !toUnitData) return '—';

    const baseValue = fromUnitData.toBase(value);
    const result = toUnitData.fromBase(baseValue);
    return formatNumber(result);
  }, [inputValue, fromUnitData, toUnitData]);

  const result = convert();

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">📐</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_unitConverter_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_unitConverter_desc')}
        </p>
      </div>

      {/* Category Selector */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_unitConverter_category')}</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-4 py-2 border transition-colors ${
                category === cat.id
                  ? 'border-cyan-400 text-cyan-400 bg-cyan-400/10'
                  : 'border-gray-700 text-gray-400 hover:border-gray-500'
              }`}
            >
              <span className="mr-2">{cat.emoji}</span>
              {t(`miniApp_unitConverter_cat_${cat.id}` as any)}
            </button>
          ))}
        </div>
      </div>

      {/* Converter */}
      <div className="border border-gray-700 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] gap-4 items-end">
          {/* From */}
          <div>
            <label className="text-gray-500 text-xs block mb-2">{t('miniApp_unitConverter_from')}</label>
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-white mb-3 focus:border-cyan-400 focus:outline-none"
            >
              {currentCategory.units.map(unit => (
                <option key={unit.id} value={unit.id}>
                  {unit.name} ({unit.symbol})
                </option>
              ))}
            </select>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 p-3 text-white text-xl font-mono focus:border-cyan-400 focus:outline-none"
              placeholder={t('miniApp_unitConverter_enterValue')}
            />
          </div>

          {/* Swap Button */}
          <button
            onClick={swapUnits}
            className="hidden md:block text-gray-500 hover:text-cyan-400 transition-colors p-2 self-center mb-3"
            title={t('miniApp_unitConverter_swapUnits')}
          >
            ⇄
          </button>

          {/* To */}
          <div>
            <label className="text-gray-500 text-xs block mb-2">{t('miniApp_unitConverter_to')}</label>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-white mb-3 focus:border-cyan-400 focus:outline-none"
            >
              {currentCategory.units.map(unit => (
                <option key={unit.id} value={unit.id}>
                  {unit.name} ({unit.symbol})
                </option>
              ))}
            </select>
            <div className="bg-gray-800 border border-gray-700 p-3">
              <div className="text-cyan-400 text-xl font-mono break-all">
                {result}
              </div>
              <div className="text-gray-500 text-sm mt-1">
                {toUnitData?.symbol}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile swap button */}
        <button
          onClick={swapUnits}
          className="md:hidden w-full mt-4 text-gray-500 hover:text-cyan-400 transition-colors p-2 border border-gray-700"
        >
          ⇄ {t('miniApp_unitConverter_swapUnits')}
        </button>
      </div>

      {/* Quick Conversions */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_unitConverter_quickConversions')}</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {currentCategory.units
            .filter(u => u.id !== fromUnit)
            .slice(0, 6)
            .map(unit => {
              const value = parseFloat(inputValue);
              if (isNaN(value) || !fromUnitData) return null;
              const baseValue = fromUnitData.toBase(value);
              const converted = unit.fromBase(baseValue);
              return (
                <div
                  key={unit.id}
                  className="bg-gray-900 border border-gray-800 p-3 flex justify-between items-center cursor-pointer hover:border-gray-600"
                  onClick={() => setToUnit(unit.id)}
                >
                  <span className="text-gray-400">{unit.name}</span>
                  <span className="text-white font-mono">
                    {formatNumber(converted)} <span className="text-gray-500">{unit.symbol}</span>
                  </span>
                </div>
              );
            })}
        </div>
      </div>

      {/* Common Conversions Reference */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_unitConverter_commonConversions')}</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-500">
          {category === 'length' && (
            <>
              <div>1 inch = 2.54 cm</div>
              <div>1 foot = 30.48 cm</div>
              <div>1 mile = 1.609 km</div>
              <div>1 meter = 3.281 feet</div>
            </>
          )}
          {category === 'weight' && (
            <>
              <div>1 lb = 0.454 kg</div>
              <div>1 kg = 2.205 lb</div>
              <div>1 oz = 28.35 g</div>
              <div>1 stone = 14 lb</div>
            </>
          )}
          {category === 'temperature' && (
            <>
              <div>0°C = 32°F = 273.15K</div>
              <div>100°C = 212°F</div>
              <div>°F = °C × 9/5 + 32</div>
              <div>K = °C + 273.15</div>
            </>
          )}
          {category === 'volume' && (
            <>
              <div>1 gallon = 3.785 L</div>
              <div>1 cup = 236.6 mL</div>
              <div>1 fl oz = 29.57 mL</div>
              <div>1 tbsp = 3 tsp</div>
            </>
          )}
          {category === 'area' && (
            <>
              <div>1 acre = 4,047 m²</div>
              <div>1 hectare = 2.471 acres</div>
              <div>1 ft² = 0.093 m²</div>
              <div>1 mi² = 640 acres</div>
            </>
          )}
          {category === 'speed' && (
            <>
              <div>1 mph = 1.609 km/h</div>
              <div>1 knot = 1.852 km/h</div>
              <div>100 km/h = 62.14 mph</div>
              <div>1 m/s = 3.6 km/h</div>
            </>
          )}
          {category === 'time' && (
            <>
              <div>1 day = 86,400 seconds</div>
              <div>1 week = 168 hours</div>
              <div>1 year = 365.25 days</div>
              <div>1 hour = 3,600 seconds</div>
            </>
          )}
          {category === 'data' && (
            <>
              <div>1 KB = 1,024 bytes</div>
              <div>1 MB = 1,024 KB</div>
              <div>1 GB = 1,024 MB</div>
              <div>1 byte = 8 bits</div>
            </>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_unitConverter_infoBrowser')}</p>
        <p>{t('miniApp_unitConverter_infoPrecision')}</p>
      </div>
    </div>
  );
}
