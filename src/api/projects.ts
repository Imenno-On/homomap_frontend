import { apiClient } from './client';
import { BackendResponse } from '../types/homography-types';

export interface Project {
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
  scale_info: {
    scale_factor: number;
    median_peak_distance: number;
    real_step_length_cm: number;
    num_peaks: number;
  } | null;
  room_dimensions: {
    width_m: number;
    length_m: number;
    area_sq_m: number;
  } | null;
  accuracy_score: number | null;
  video_path: string;
  preview_path: string | null;
  preview_image: string | null;
  processing_time: {
    homography: number;
    step_analysis: number;
    total: number;
  } | null;
  status: string;
  created_at: string;
  updated_at: string | null;
}

export interface HomographyResult {
  project_id: number;
  homography_matrix: number[][];
  scaled_homography_matrix: number[][] | null;
  floor_polygons: number[][][];
  wall_polygons: number[][][];
  trajectory_points: [number, number, number][];
  step_peaks: number[];
  scale_info: {
    scale_factor: number;
    median_peak_distance: number;
    real_step_length_cm: number;
    num_peaks: number;
  } | null;
  room_dimensions: {
    width_m: number;
    length_m: number;
    area_sq_m: number;
  } | null;
  preview_image: string;
  processing_time: {
    homography: number;
    step_analysis: number;
    total: number;
  };
}

export const projectsApi = {
  getAll: async (): Promise<Project[]> => {
    const response = await apiClient.get<Project[]>('/projects/');
    return response.data;
  },

  getById: async (id: number): Promise<Project> => {
    const response = await apiClient.get<Project>(`/projects/${id}`);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/projects/${id}`);
  },

  processVideo: async (file: File): Promise<HomographyResult> => {
    const formData = new FormData();
    formData.append('video_file', file);

    console.log('[API] Отправка запроса на обработку видео:', file.name);
    
    const response = await apiClient.post<BackendResponse>(
      '/homography/process_video',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    const backendData = response.data as any;
    
    console.log('[API] Получен ответ от бэкенда:', {
      hasData: !!backendData,
      responseKeys: backendData ? Object.keys(backendData) : [],
      hasHomographyMatrix: !!backendData?.homography_matrix,
      hasPreviewImage: !!backendData?.preview_image,
      previewImageLength: backendData?.preview_image?.length,
      hasScaleInfo: !!backendData?.scale_info,
      hasRoomDimensions: !!backendData?.room_dimensions,
      hasProjectId: backendData ? 'project_id' in backendData : false,
      projectId: backendData?.project_id,
      projectIdType: typeof backendData?.project_id,
      scaleInfo: backendData?.scale_info,
      roomDimensions: backendData?.room_dimensions,
      trajectoryPointsCount: backendData?.trajectory_points?.length,
      floorPolygonsCount: backendData?.floor_polygons?.length,
      wallPolygonsCount: backendData?.wall_polygons?.length,
      // Первые 200 символов ответа для отладки (без preview_image, так как он большой)
      responseSample: backendData ? JSON.stringify({
        ...backendData,
        preview_image: backendData.preview_image ? `[base64, ${backendData.preview_image.length} chars]` : null
      }).substring(0, 500) : 'null',
    });

    // Преобразуем BackendResponse в HomographyResult
    // Проверяем, есть ли project_id в ответе
    let projectId = 0;
    if (backendData && 'project_id' in backendData && typeof backendData.project_id === 'number' && backendData.project_id > 0) {
      projectId = backendData.project_id;
      console.log('[API] project_id найден в ответе:', projectId);
    } else {
      console.warn('[API] project_id не найден или невалидный:', {
        hasBackendData: !!backendData,
        hasProjectId: backendData ? 'project_id' in backendData : false,
        projectIdValue: backendData?.project_id,
        projectIdType: typeof backendData?.project_id,
      });
    }
    
    const result: HomographyResult = {
      project_id: projectId,
      homography_matrix: backendData.homography_matrix || [],
      scaled_homography_matrix: backendData.scaled_homography_matrix || null,
      floor_polygons: backendData.floor_polygons || [],
      wall_polygons: backendData.wall_polygons || [],
      trajectory_points: backendData.trajectory_points || [],
      step_peaks: backendData.step_peaks || [],
      scale_info: backendData.scale_info,
      room_dimensions: backendData.room_dimensions,
      preview_image: backendData.preview_image || '',
      processing_time: backendData.processing_time,
    };
    
    console.log('[API] Сформированный результат:', {
      project_id: result.project_id,
      hasPreviewImage: !!result.preview_image,
      previewImageLength: result.preview_image?.length,
    });
    
    return result;
  },

  getPreviewUrl: (previewPath: string | null): string | null => {
    if (!previewPath) return null;
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
    // Если путь уже полный, возвращаем как есть
    if (previewPath.startsWith('http')) return previewPath;
    // Нормализуем путь:
    // 1) если путь начинается с '/previews' или 'previews', используем его
    if (previewPath.startsWith('/previews')) return `${baseURL}${previewPath}`;
    if (previewPath.startsWith('previews')) return `${baseURL}/${previewPath}`;

    // 2) если это имя файла (например '2_preview.jpg' или '/2_preview.jpg'), проксируем в /previews/
    const name = previewPath.startsWith('/') ? previewPath.slice(1) : previewPath;
    return `${baseURL}/previews/${name}`;
  },

  getVideoUrl: (videoPath: string): string => {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
    // Если путь уже полный, возвращаем как есть
    if (videoPath.startsWith('http')) return videoPath;
    // Если путь относительный, добавляем базовый URL
    if (videoPath.startsWith('/')) {
      return `${baseURL}${videoPath}`;
    }
    return `${baseURL}/${videoPath}`;
  },
};

