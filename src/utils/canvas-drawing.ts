/**
 * Утилиты для рисования на Canvas
 */

import { VisualizationSettings } from '../types/homography-types';

export interface DrawingContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scale: number;
}

/**
 * Применяет матрицу гомографии к точке
 */
export function applyHomography(
  point: [number, number],
  matrix: number[][]
): [number, number] {
  const [x, y] = point;
  const w = matrix[2][0] * x + matrix[2][1] * y + matrix[2][2];
  const newX = (matrix[0][0] * x + matrix[0][1] * y + matrix[0][2]) / w;
  const newY = (matrix[1][0] * x + matrix[1][1] * y + matrix[1][2]) / w;
  return [newX, newY];
}

/**
 * Рисует полигон на canvas
 */
export function drawPolygon(
  ctx: CanvasRenderingContext2D,
  polygon: number[][],
  options: {
    fillColor?: string;
    strokeColor?: string;
    strokeWidth?: number;
    fillOpacity?: number;
  } = {}
) {
  if (polygon.length < 3) return;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(polygon[0][0], polygon[0][1]);

  for (let i = 1; i < polygon.length; i++) {
    ctx.lineTo(polygon[i][0], polygon[i][1]);
  }

  ctx.closePath();

  if (options.fillColor) {
    ctx.fillStyle = options.fillColor;
    ctx.globalAlpha = options.fillOpacity ?? 0.3;
    ctx.fill();
  }

  if (options.strokeColor) {
    ctx.strokeStyle = options.strokeColor;
    ctx.lineWidth = options.strokeWidth ?? 2;
    ctx.globalAlpha = 1;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Рисует траекторию движения на canvas
 */
export function drawTrajectory(
  ctx: CanvasRenderingContext2D,
  trajectoryPoints: [number, number, number][],
  options: {
    lineColor?: string;
    pointColor?: string;
    lineWidth?: number;
    pointRadius?: number;
    showPoints?: boolean;
  } = {}
) {
  if (trajectoryPoints.length < 2) return;

  ctx.save();

  // Рисуем линию траектории
  ctx.beginPath();
  ctx.strokeStyle = options.lineColor ?? '#3b82f6';
  ctx.lineWidth = options.lineWidth ?? 2;
  ctx.moveTo(trajectoryPoints[0][0], trajectoryPoints[0][1]);

  for (let i = 1; i < trajectoryPoints.length; i++) {
    ctx.lineTo(trajectoryPoints[i][0], trajectoryPoints[i][1]);
  }

  ctx.stroke();

  // Рисуем точки
  if (options.showPoints !== false) {
    ctx.fillStyle = options.pointColor ?? '#3b82f6';
    const radius = options.pointRadius ?? 3;

    for (const point of trajectoryPoints) {
      ctx.beginPath();
      ctx.arc(point[0], point[1], radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Рисует размеры помещения на canvas
 */
export function drawDimensions(
  ctx: CanvasRenderingContext2D,
  dimensions: { width_m: number; length_m: number },
  bounds: { minX: number; minY: number; maxX: number; maxY: number },
  options: {
    textColor?: string;
    fontSize?: number;
    offset?: number;
  } = {}
) {
  ctx.save();
  ctx.fillStyle = options.textColor ?? '#1e293b';
  ctx.font = `${options.fontSize ?? 14}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const offset = options.offset ?? 20;
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;

  // Ширина (сверху)
  ctx.fillText(
    `${dimensions.width_m.toFixed(2)} м`,
    bounds.minX + width / 2,
    bounds.minY - offset
  );

  // Длина (справа)
  ctx.save();
  ctx.translate(bounds.maxX + offset, bounds.minY + height / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillText(`${dimensions.length_m.toFixed(2)} м`, 0, 0);
  ctx.restore();

  ctx.restore();
}

/**
 * Вычисляет границы для всех полигонов
 */
export function calculateBounds(
  floorPolygons: number[][][],
  wallPolygons: number[][][],
  trajectoryPoints: [number, number, number][]
): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  // Проверяем полигоны пола
  for (const polygon of floorPolygons) {
    for (const point of polygon) {
      minX = Math.min(minX, point[0]);
      minY = Math.min(minY, point[1]);
      maxX = Math.max(maxX, point[0]);
      maxY = Math.max(maxY, point[1]);
    }
  }

  // Проверяем полигоны стен
  for (const polygon of wallPolygons) {
    for (const point of polygon) {
      minX = Math.min(minX, point[0]);
      minY = Math.min(minY, point[1]);
      maxX = Math.max(maxX, point[0]);
      maxY = Math.max(maxY, point[1]);
    }
  }

  // Проверяем точки траектории
  for (const point of trajectoryPoints) {
    minX = Math.min(minX, point[0]);
    minY = Math.min(minY, point[1]);
    maxX = Math.max(maxX, point[0]);
    maxY = Math.max(maxY, point[1]);
  }

  // Добавляем отступ
  const padding = 20;
  return {
    minX: minX - padding,
    minY: minY - padding,
    maxX: maxX + padding,
    maxY: maxY + padding,
  };
}

/**
 * Масштабирует координаты для отображения в метрах
 */
export function scaleToMeters(
  point: [number, number],
  scaleFactor: number
): [number, number] {
  // scaleFactor в см/пиксель, переводим в метры
  const metersPerPixel = scaleFactor / 100;
  return [point[0] * metersPerPixel, point[1] * metersPerPixel];
}

