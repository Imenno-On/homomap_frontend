/**
 * Утилиты для расчета масштаба
 */

/**
 * Конвертирует пиксели в метры
 */
export function pixelsToMeters(pixels: number, scaleFactor: number): number {
  // scaleFactor в см/пиксель
  return (pixels * scaleFactor) / 100;
}

/**
 * Конвертирует метры в пиксели
 */
export function metersToPixels(meters: number, scaleFactor: number): number {
  // scaleFactor в см/пиксель
  return (meters * 100) / scaleFactor;
}

/**
 * Форматирует размер для отображения
 */
export function formatDimension(value: number, unit: 'm' | 'cm' = 'm'): string {
  if (unit === 'cm') {
    return `${value.toFixed(1)} см`;
  }
  if (value < 1) {
    return `${(value * 100).toFixed(0)} см`;
  }
  return `${value.toFixed(2)} м`;
}

/**
 * Форматирует площадь для отображения
 */
export function formatArea(value: number): string {
  if (value < 1) {
    return `${(value * 10000).toFixed(0)} см²`;
  }
  return `${value.toFixed(2)} м²`;
}

