export type Category = 'length' | 'weight' | 'temperature' | 'data' | 'speed';

export interface Unit {
  id: string;
  label: string;
  /** Multiply a value in this unit by `toBase` to get the category base unit. */
  toBase: number;
}

export const CATEGORIES: Record<Category, { label: string; base: string; units: Unit[] }> = {
  length: {
    label: 'Length',
    base: 'metre',
    units: [
      { id: 'mm', label: 'Millimetres (mm)', toBase: 0.001 },
      { id: 'cm', label: 'Centimetres (cm)', toBase: 0.01 },
      { id: 'm', label: 'Metres (m)', toBase: 1 },
      { id: 'km', label: 'Kilometres (km)', toBase: 1000 },
      { id: 'in', label: 'Inches (in)', toBase: 0.0254 },
      { id: 'ft', label: 'Feet (ft)', toBase: 0.3048 },
      { id: 'yd', label: 'Yards (yd)', toBase: 0.9144 },
      { id: 'mi', label: 'Miles (mi)', toBase: 1609.344 },
    ],
  },
  weight: {
    label: 'Weight',
    base: 'gram',
    units: [
      { id: 'mg', label: 'Milligrams (mg)', toBase: 0.001 },
      { id: 'g', label: 'Grams (g)', toBase: 1 },
      { id: 'kg', label: 'Kilograms (kg)', toBase: 1000 },
      { id: 't', label: 'Tonnes (t)', toBase: 1_000_000 },
      { id: 'oz', label: 'Ounces (oz)', toBase: 28.349523125 },
      { id: 'lb', label: 'Pounds (lb)', toBase: 453.59237 },
    ],
  },
  temperature: {
    label: 'Temperature',
    base: 'celsius',
    units: [
      { id: 'c', label: 'Celsius (°C)', toBase: 1 },
      { id: 'f', label: 'Fahrenheit (°F)', toBase: 1 },
      { id: 'k', label: 'Kelvin (K)', toBase: 1 },
    ],
  },
  data: {
    label: 'Data',
    base: 'byte',
    units: [
      { id: 'b', label: 'Bytes (B)', toBase: 1 },
      { id: 'kb', label: 'Kilobytes (KB)', toBase: 1000 },
      { id: 'mb', label: 'Megabytes (MB)', toBase: 1000 ** 2 },
      { id: 'gb', label: 'Gigabytes (GB)', toBase: 1000 ** 3 },
      { id: 'kib', label: 'Kibibytes (KiB)', toBase: 1024 },
      { id: 'mib', label: 'Mebibytes (MiB)', toBase: 1024 ** 2 },
      { id: 'gib', label: 'Gibibytes (GiB)', toBase: 1024 ** 3 },
    ],
  },
  speed: {
    label: 'Speed',
    base: 'm/s',
    units: [
      { id: 'ms', label: 'Metres / second (m/s)', toBase: 1 },
      { id: 'kmh', label: 'Kilometres / hour (km/h)', toBase: 1000 / 3600 },
      { id: 'mph', label: 'Miles / hour (mph)', toBase: 1609.344 / 3600 },
      { id: 'kn', label: 'Knots (kn)', toBase: 1852 / 3600 },
    ],
  },
};

function toCelsius(value: number, from: string): number {
  if (from === 'f') return ((value - 32) * 5) / 9;
  if (from === 'k') return value - 273.15;
  return value;
}

function fromCelsius(value: number, to: string): number {
  if (to === 'f') return (value * 9) / 5 + 32;
  if (to === 'k') return value + 273.15;
  return value;
}

export function convert(value: number, category: Category, from: string, to: string): number {
  if (!Number.isFinite(value)) throw new Error('Enter a number to convert.');
  if (category === 'temperature') return fromCelsius(toCelsius(value, from), to);
  const units = CATEGORIES[category].units;
  const fromUnit = units.find((u) => u.id === from);
  const toUnit = units.find((u) => u.id === to);
  if (!fromUnit || !toUnit) throw new Error('Unknown unit.');
  return (value * fromUnit.toBase) / toUnit.toBase;
}

export function formatResult(value: number): string {
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e12 || abs < 1e-6) return value.toExponential(6).replace(/\.?0+e/, 'e');
  return String(Number(value.toPrecision(10)));
}
