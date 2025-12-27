import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Header } from './Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Download, Grid3x3, Info, Image as ImageIcon, FileJson, Loader2 } from 'lucide-react';
import { Badge } from './ui/badge';
import { useProject } from '../api/hooks';
import { projectsApi } from '../api/projects';
import { RoomVisualization } from './visualization/RoomVisualization';
import { DimensionsPanel } from './results/DimensionsPanel';

interface User {
  email: string;
  name: string;
}

interface ResultPageProps {
  user: User;
  requestId: string | null;
  onNavigate: (page: any) => void;
  onLogout: () => void;
}

export function ResultPage({ user, requestId, onNavigate, onLogout }: ResultPageProps) {
  const [selectedView, setSelectedView] = useState<'visualization' | 'matrix'>('visualization');
  const visualizationRef = useRef<HTMLDivElement>(null);

  // Получаем projectId из requestId или localStorage
  const projectId = requestId ? parseInt(requestId, 10) : parseInt(localStorage.getItem('selectedProjectId') || '0', 10);
  
  console.log('[ResultPage] Загрузка проекта:', {
    requestId,
    projectId,
    fromLocalStorage: localStorage.getItem('selectedProjectId'),
  });
  
  const { data: project, isLoading, error } = useProject(projectId || null);

  useEffect(() => {
    if (project) {
      console.log('[ResultPage] Проект загружен:', {
        id: project.id,
        hasPreviewImage: !!project.preview_image,
        previewImageLength: project.preview_image?.length,
        hasPreviewPath: !!project.preview_path,
        previewPath: project.preview_path,
        hasScaleInfo: !!project.scale_info,
        scaleInfo: project.scale_info,
        hasRoomDimensions: !!project.room_dimensions,
        roomDimensions: project.room_dimensions,
        trajectoryPointsCount: project.trajectory_points?.length,
        trajectoryPointsType: Array.isArray(project.trajectory_points) ? 'array' : typeof project.trajectory_points,
        trajectoryPointsSample: project.trajectory_points?.slice(0, 3),
        floorPolygonsCount: project.floor_polygons?.length,
        wallPolygonsCount: project.wall_polygons?.length,
        stepPeaksCount: project.step_peaks?.length,
        stepPeaks: project.step_peaks?.slice(0, 5),
      });
    }
  }, [project]);

  const homographyMatrix = project?.homography_matrix || [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];

  const metadata = {
    processedAt: project?.created_at ? new Date(project.created_at).toLocaleString('ru-RU') : new Date().toLocaleString('ru-RU'),
    videoFileName: project?.title || 'video.mp4',
  };

  const downloadJSON = () => {
    if (!project) return;

    const data = {
      project_id: project.id,
      homography_matrix: project.homography_matrix,
      scaled_homography_matrix: project.scaled_homography_matrix,
      floor_polygons: project.floor_polygons,
      wall_polygons: project.wall_polygons,
      trajectory_points: project.trajectory_points,
      step_peaks: project.step_peaks,
      scale_info: project.scale_info,
      room_dimensions: project.room_dimensions,
      accuracy_score: project.accuracy_score,
      processing_time: project.processing_time,
      metadata: {
        title: project.title,
        created_at: project.created_at,
        video_path: project.video_path,
      },
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `homography_matrix_${project.id}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPNG = async () => {
    if (!visualizationRef.current) return;
    try {
      // Ищем canvas элемент в RoomVisualization
      const canvasElement = visualizationRef.current.querySelector('canvas');
      if (!canvasElement) {
        console.warn('Canvas element not found for PNG export');
        return;
      }

      // Создаем новый canvas для экспорта с высоким разрешением
      const exportCanvas = document.createElement('canvas');
      const exportCtx = exportCanvas.getContext('2d');
      if (!exportCtx) return;

      // Увеличиваем разрешение в 2 раза
      exportCanvas.width = canvasElement.width * 2;
      exportCanvas.height = canvasElement.height * 2;

      // Копируем содержимое canvas
      exportCtx.drawImage(canvasElement, 0, 0, exportCanvas.width, exportCanvas.height);

      exportCanvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `homography_visualization_${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
      });
    } catch (error) {
      console.error('Error downloading PNG:', error);
    }
  };

  const downloadSVG = async () => {
    if (!visualizationRef.current || !project) return;

      try {
      // Для SVG экспорта конвертируем canvas в SVG
      const canvasElement = visualizationRef.current.querySelector('canvas');
      if (!canvasElement) {
        console.warn('Canvas element not found for SVG export');
        return;
      }

      // Получаем изображение с canvas
      const canvasDataUrl = canvasElement.toDataURL('image/png');

      // Создаем SVG с встроенным изображением
      const width = canvasElement.width;
      const height = canvasElement.height;

      const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <image href="${canvasDataUrl}" x="0" y="0" width="${width}" height="${height}" />
</svg>`;

      const blob = new Blob([svgContent], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `homography_visualization_${Date.now()}.svg`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (e) {
        console.error('Error downloading SVG:', e);
      }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Header user={user} currentPage="result" onNavigate={onNavigate} onLogout={onLogout} />

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400 mx-auto mb-4" />
            <p className="text-slate-500">Загрузка данных проекта...</p>
          </div>
        ) : error || !project ? (
          <div className="text-center py-12 space-y-4">
            <p className="text-red-600">Ошибка загрузки проекта</p>
            <Button onClick={() => onNavigate('profile')}>
              Вернуться к проектам
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-4xl mb-2">Результаты анализа</h1>
                <p className="text-xl text-slate-600">
                  Карта гомографии помещения успешно построена
                </p>
              </div>
              <Badge className="bg-green-100 text-green-800 border-green-200">
                {project.status === 'completed' ? 'Обработано' : project.status}
              </Badge>
            </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Visualization */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Визуализация</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={downloadJSON}
                    >
                      <Download className="w-4 h-4" />
                      Скачать данные
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs value={selectedView} onValueChange={(v) => setSelectedView(v as any)}>
                  <TabsList className="grid w-full grid-cols-2 mb-4">
                    <TabsTrigger value="visualization" className="gap-2">
                      <ImageIcon className="w-4 h-4" />
                      Визуализация на кадре
                    </TabsTrigger>
                    <TabsTrigger value="matrix" className="gap-2">
                      <FileJson className="w-4 h-4" />
                      Матрица
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="visualization" className="space-y-4">
                    <div ref={visualizationRef}>
                      <RoomVisualization
                        previewImage={project.preview_image}
                        previewPath={project.preview_path}
                        floorPolygons={project.floor_polygons || []}
                        wallPolygons={project.wall_polygons || []}
                        trajectoryPoints={(() => {
                          // Обрабатываем trajectory_points - может быть массивом массивов или null
                          const points = project.trajectory_points;
                          if (!points) return [];
                          if (!Array.isArray(points)) return [];
                          // Проверяем формат: должен быть массив массивов [x, y, distance]
                          return points.map((point: any) => {
                            if (Array.isArray(point) && point.length >= 2) {
                              return [
                                typeof point[0] === 'number' ? point[0] : parseFloat(point[0]) || 0,
                                typeof point[1] === 'number' ? point[1] : parseFloat(point[1]) || 0,
                                point.length >= 3 && typeof point[2] === 'number' ? point[2] : 0
                              ] as [number, number, number];
                            }
                            return null;
                          }).filter((p: any): p is [number, number, number] => p !== null);
                        })()}
                        roomDimensions={project.room_dimensions}
                        scaleInfo={project.scale_info}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="matrix">
                    <div className="space-y-4">
                      <div className="bg-slate-900 text-green-400 p-6 rounded-lg font-mono overflow-x-auto">
                        <div className="text-sm mb-4 text-slate-400">// Матрица гомографии 3×3</div>
                        <div className="space-y-1">
                          {homographyMatrix && Array.isArray(homographyMatrix) && homographyMatrix.map((row, i) => (
                            <div key={i} className="flex gap-4">
                              <span className="text-slate-500">[</span>
                              {Array.isArray(row) && row.map((val, j) => (
                                <span key={j} className="inline-block w-24 text-right">
                                  {typeof val === 'number' ? val.toFixed(3) : val}
                                </span>
                              ))}
                              <span className="text-slate-500">]</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg">
                        <p className="mb-2">
                          Матрица преобразует координаты изображения в реальные метрические координаты помещения.
                        </p>
                        <p>
                          Используйте эту матрицу для привязки точек на видео к реальным координатам в метрах.
                        </p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Dimensions Panel */}
            <DimensionsPanel
              roomDimensions={project.room_dimensions}
              scaleInfo={project.scale_info}
              trajectoryPoints={project.trajectory_points}
              processingTime={project.processing_time}
              showDebug={false}
            />

            {/* File Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Grid3x3 className="w-5 h-5" />
                  Информация
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-slate-500 mb-1">Файл</div>
                  <div className="break-all">{metadata.videoFileName}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Обработано</div>
                  <div>{metadata.processedAt}</div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Экспорт данных</CardTitle>
                <CardDescription className="text-xs">
                  JSON - матрица; PNG/SVG - визуализация
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full gap-2" onClick={downloadJSON}>
                  <Download className="w-4 h-4" />
                  Скачать JSON
                </Button>
                <Button variant="outline" className="w-full gap-2" onClick={downloadPNG}>
                  <Download className="w-4 h-4" />
                  Скачать PNG
                </Button>
                <Button variant="outline" className="w-full gap-2" onClick={downloadSVG}>
                  <Download className="w-4 h-4" />
                  Скачать SVG
                </Button>
              </CardContent>
            </Card>

            {/* Next Steps */}
            <Card>
              <CardHeader>
                <CardTitle>Следующие шаги</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => onNavigate('upload')}
                >
                  Загрузить новое видео
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => onNavigate('profile')}
                >
                  Посмотреть историю
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
}