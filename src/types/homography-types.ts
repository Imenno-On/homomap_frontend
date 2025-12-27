/**
 * TypeScript типы для данных гомографии помещения с анализом шагов
 */

export interface ScaleInfo {
  scale_factor: number; // см на пиксель
  median_peak_distance: number;
  real_step_length_cm: number; // 75 см (константа)
  num_peaks: number;
}

export interface RoomDimensions {
  width_m: number; // ширина в метрах
  length_m: number; // длина в метрах
  area_sq_m: number; // площадь в кв. метрах
}

export interface ProcessingTime {
  homography: number;
  step_analysis: number;
  total: number;
}

/**
 * Полный ответ от бэкенда при обработке видео
 */
export interface BackendResponse {
  homography_matrix: number[][]; // Исходная матрица гомографии
  scaled_homography_matrix: number[][] | null; // Масштабированная матрица
  floor_polygons: number[][][]; // Полигоны пола [[[x1,y1], [x2,y2], ...]]
  wall_polygons: number[][][]; // Полигоны стен
  trajectory_points: [number, number, number][]; // Точки траектории [x, y, расстояние_между_стопами]
  step_peaks: number[]; // Значения локальных максимумов расстояний между стопами
  scale_info: ScaleInfo | null;
  room_dimensions: RoomDimensions | null;
  preview_image: string; // base64 изображение первого кадра
  processing_time: ProcessingTime;
}

/**
 * Расширенный интерфейс Project с новыми полями
 */
export interface ExtendedProject {
  id: number;
  title: string | null;
  description: string | null;
  owner_id: number;
  homography_matrix: number[][] | null;
  scaled_homography_matrix: number[][] | null;
  floor_polygons: number[][][] | null;
  wall_polygons: number[][][] | null;
  trajectory_points: [number, number, number][] | null;
  step_peaks: number[] | null;
  scale_info: ScaleInfo | null;
  room_dimensions: RoomDimensions | null;
  accuracy_score: number | null;
  video_path: string;
  preview_path: string | null;
  preview_image: string | null; // base64 изображение
  processing_time: ProcessingTime | null;
  status: string;
  created_at: string;
  updated_at: string | null;
}

/**
 * Режим отображения визуализации
 */
export type VisualizationMode = 'pixels' | 'meters';

/**
 * Настройки визуализации
 */
export interface VisualizationSettings {
  showTrajectory: boolean;
  showFloorPolygons: boolean;
  showWallPolygons: boolean;
  mode: VisualizationMode;
}

