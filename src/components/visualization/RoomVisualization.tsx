import { useRef, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { ToggleGroup, ToggleGroupItem } from '../ui/toggle-group';
import { Eye, EyeOff, Ruler, Grid3x3 } from 'lucide-react';
import {
  drawPolygon,
  drawTrajectory,
  drawDimensions,
  calculateBounds,
} from '../../utils/canvas-drawing';
import { VisualizationSettings, VisualizationMode } from '../../types/homography-types';
import { RoomDimensions } from '../../types/homography-types';

interface RoomVisualizationProps {
  previewImage: string | null; // base64 или URL
  previewPath: string | null; // путь к превью на сервере
  floorPolygons: number[][][];
  wallPolygons: number[][][];
  trajectoryPoints: [number, number, number][];
  roomDimensions: RoomDimensions | null;
  scaleInfo: {
    scale_factor: number;
  } | null;
}

export function RoomVisualization({
  previewImage,
  previewPath,
  floorPolygons,
  wallPolygons,
  trajectoryPoints,
  roomDimensions,
  scaleInfo,
}: RoomVisualizationProps) {
  console.log('[RoomVisualization] Получены props:', {
    hasPreviewImage: !!previewImage,
    previewImageLength: previewImage?.length,
    hasPreviewPath: !!previewPath,
    previewPath,
    floorPolygonsCount: floorPolygons?.length || 0,
    wallPolygonsCount: wallPolygons?.length || 0,
    trajectoryPointsCount: trajectoryPoints?.length || 0,
    hasRoomDimensions: !!roomDimensions,
    hasScaleInfo: !!scaleInfo,
    scaleInfo,
    roomDimensions,
    floorPolygons: floorPolygons?.slice(0, 1), // Первый полигон для примера
    wallPolygons: wallPolygons?.slice(0, 1), // Первый полигон для примера
    trajectoryPoints: trajectoryPoints?.slice(0, 3), // Первые 3 точки для примера
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [settings, setSettings] = useState<VisualizationSettings>({
    showTrajectory: true,
    showFloorPolygons: true,
    showWallPolygons: true,
    mode: 'pixels',
  });
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Загружаем изображение превью
  useEffect(() => {
    console.log('[RoomVisualization] Загрузка превью:', {
      hasPreviewImage: !!previewImage,
      previewImageLength: previewImage?.length,
      hasPreviewPath: !!previewPath,
      previewPath,
    });

    if (!previewImage && !previewPath) {
      console.warn('[RoomVisualization] Нет ни previewImage, ни previewPath');
      setImageError(true);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    const loadImage = () => {
      img.onload = () => {
        console.log('[RoomVisualization] Изображение успешно загружено');
        setImageLoaded(true);
        setImageError(false);
      };
      img.onerror = (error) => {
        console.error('[RoomVisualization] Ошибка загрузки изображения:', error, {
          src: img.src.substring(0, 100),
          hasPreviewImage: !!previewImage,
          hasPreviewPath: !!previewPath,
        });
        setImageError(true);
        setImageLoaded(false);
      };

      if (previewImage) {
        // Если это base64
        if (previewImage.startsWith('data:')) {
          console.log('[RoomVisualization] Используем previewImage как data URL');
          img.src = previewImage;
        } else {
          console.log('[RoomVisualization] Используем previewImage как base64 (добавляем префикс)');
          img.src = `data:image/jpeg;base64,${previewImage}`;
        }
      } else if (previewPath) {
        // Загружаем с сервера
        const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
        let url = previewPath;
        if (!previewPath.startsWith('http')) {
          if (previewPath.startsWith('/previews')) {
            url = `${baseURL}${previewPath}`;
          } else {
            url = `${baseURL}/previews/${previewPath}`;
          }
        }
        console.log('[RoomVisualization] Загружаем изображение с URL:', url);
        img.src = url;
      }
    };

    loadImage();
  }, [previewImage, previewPath]);

  // Рисуем на canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const container = containerRef.current;
    if (!container) return;

    // Получаем размеры контейнера
    const containerRect = container.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;

    // Загружаем изображение для получения его размеров
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const draw = () => {
      img.onload = () => {
        console.log('[RoomVisualization] Изображение загружено для отрисовки:', {
          imgWidth: img.width,
          imgHeight: img.height,
          containerWidth,
          containerHeight,
        });
        // Вычисляем размеры canvas с учетом соотношения сторон
        const imgAspect = img.width / img.height;
        const containerAspect = containerWidth / containerHeight;

        let canvasWidth: number;
        let canvasHeight: number;

        if (imgAspect > containerAspect) {
          canvasWidth = containerWidth;
          canvasHeight = containerWidth / imgAspect;
        } else {
          canvasHeight = containerHeight;
          canvasWidth = containerHeight * imgAspect;
        }

        canvas.width = canvasWidth;
        canvas.height = canvasHeight;

        // Очищаем canvas
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        // Рисуем изображение
        ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

        // Вычисляем масштаб для преобразования координат
        const scaleX = canvasWidth / img.width;
        const scaleY = canvasHeight / img.height;

        ctx.save();
        ctx.scale(scaleX, scaleY);

        console.log('[RoomVisualization] Отрисовка элементов:', {
          showFloorPolygons: settings.showFloorPolygons,
          floorPolygonsCount: floorPolygons.length,
          showWallPolygons: settings.showWallPolygons,
          wallPolygonsCount: wallPolygons.length,
          showTrajectory: settings.showTrajectory,
          trajectoryPointsCount: trajectoryPoints.length,
        });

        // Рисуем полигоны пола
        if (settings.showFloorPolygons && floorPolygons.length > 0) {
          console.log('[RoomVisualization] Рисуем полигоны пола:', floorPolygons.length);
          for (const polygon of floorPolygons) {
            if (polygon && polygon.length >= 3) {
              drawPolygon(ctx, polygon, {
                fillColor: '#3b82f6',
                strokeColor: '#1e40af',
                strokeWidth: 2,
                fillOpacity: 0.2,
              });
            } else {
              console.warn('[RoomVisualization] Некорректный полигон пола:', polygon);
            }
          }
        } else {
          console.log('[RoomVisualization] Полигоны пола не отображаются:', {
            showFloorPolygons: settings.showFloorPolygons,
            floorPolygonsCount: floorPolygons.length,
          });
        }

        // Рисуем полигоны стен
        if (settings.showWallPolygons && wallPolygons.length > 0) {
          console.log('[RoomVisualization] Рисуем полигоны стен:', wallPolygons.length);
          for (const polygon of wallPolygons) {
            // Проверяем, что полигон валидный (минимум 3 точки, каждая точка - массив из 2 элементов)
            if (polygon && Array.isArray(polygon) && polygon.length >= 3) {
              // Проверяем, что все точки валидные
              const validPoints = polygon.filter((point: any) => 
                Array.isArray(point) && point.length >= 2 && 
                typeof point[0] === 'number' && typeof point[1] === 'number' &&
                !isNaN(point[0]) && !isNaN(point[1])
              );
              
              if (validPoints.length >= 3) {
                drawPolygon(ctx, validPoints, {
                  fillColor: '#64748b',
                  strokeColor: '#475569',
                  strokeWidth: 2,
                  fillOpacity: 0.15,
                });
              } else {
                console.warn('[RoomVisualization] Полигон стены имеет недостаточно валидных точек:', {
                  total: polygon.length,
                  valid: validPoints.length,
                  polygon: polygon.slice(0, 3), // Первые 3 для отладки
                });
              }
            } else {
              console.warn('[RoomVisualization] Некорректный полигон стены:', {
                isArray: Array.isArray(polygon),
                length: polygon?.length,
                polygon: polygon,
              });
            }
          }
        } else {
          console.log('[RoomVisualization] Полигоны стен не отображаются:', {
            showWallPolygons: settings.showWallPolygons,
            wallPolygonsCount: wallPolygons.length,
          });
        }

        // Рисуем траекторию
        if (settings.showTrajectory && trajectoryPoints.length > 0) {
          console.log('[RoomVisualization] Рисуем траекторию:', trajectoryPoints.length, 'точек');
          console.log('[RoomVisualization] Первые 3 точки траектории:', trajectoryPoints.slice(0, 3));
          
          // Проверяем формат точек
          const firstPoint = trajectoryPoints[0];
          if (firstPoint && Array.isArray(firstPoint) && firstPoint.length >= 2) {
            // Преобразуем в правильный формат, если нужно
            const formattedPoints: [number, number, number][] = trajectoryPoints.map((point: any) => {
              if (Array.isArray(point) && point.length >= 2) {
                return [
                  typeof point[0] === 'number' ? point[0] : parseFloat(point[0]),
                  typeof point[1] === 'number' ? point[1] : parseFloat(point[1]),
                  point.length >= 3 && typeof point[2] === 'number' ? point[2] : 0
                ] as [number, number, number];
              }
              return [0, 0, 0] as [number, number, number];
            }).filter((point: [number, number, number]) => 
              !isNaN(point[0]) && !isNaN(point[1]) && isFinite(point[0]) && isFinite(point[1])
            );
            
            if (formattedPoints.length >= 2) {
              drawTrajectory(ctx, formattedPoints, {
                lineColor: '#ef4444',
                pointColor: '#dc2626',
                lineWidth: 2,
                pointRadius: 3,
                showPoints: true,
              });
            } else {
              console.warn('[RoomVisualization] Недостаточно валидных точек для траектории:', formattedPoints.length);
            }
          } else {
            console.warn('[RoomVisualization] Некорректный формат первой точки траектории:', firstPoint);
          }
        } else {
          console.log('[RoomVisualization] Траектория не отображается:', {
            showTrajectory: settings.showTrajectory,
            trajectoryPointsCount: trajectoryPoints.length,
            trajectoryPoints: trajectoryPoints.slice(0, 3), // Первые 3 для отладки
          });
        }

        ctx.restore();

        // Рисуем размеры, если они есть и режим - метры
        if (settings.mode === 'meters' && roomDimensions && scaleInfo) {
          const bounds = calculateBounds(floorPolygons, wallPolygons, trajectoryPoints);
          const scaledBounds = {
            minX: bounds.minX * scaleX,
            minY: bounds.minY * scaleY,
            maxX: bounds.maxX * scaleX,
            maxY: bounds.maxY * scaleY,
          };
          drawDimensions(ctx, roomDimensions, scaledBounds, {
            textColor: '#1e293b',
            fontSize: 14,
            offset: 20,
          });
        }
      };

      img.onerror = (error) => {
        console.error('[RoomVisualization] Ошибка загрузки изображения для отрисовки:', error, {
          src: img.src.substring(0, 100),
        });
        setImageError(true);
      };

      if (previewImage) {
        if (previewImage.startsWith('data:')) {
          console.log('[RoomVisualization] Используем previewImage как data URL для отрисовки');
          img.src = previewImage;
        } else {
          console.log('[RoomVisualization] Используем previewImage как base64 для отрисовки');
          img.src = `data:image/jpeg;base64,${previewImage}`;
        }
      } else if (previewPath) {
        const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
        let url = previewPath;
        if (!previewPath.startsWith('http')) {
          if (previewPath.startsWith('/previews')) {
            url = `${baseURL}${previewPath}`;
          } else {
            url = `${baseURL}/previews/${previewPath}`;
          }
        }
        console.log('[RoomVisualization] Загружаем изображение с URL для отрисовки:', url);
        img.src = url;
      } else {
        console.warn('[RoomVisualization] Нет ни previewImage, ни previewPath для отрисовки');
      }
    };

    draw();
  }, [
    imageLoaded,
    floorPolygons,
    wallPolygons,
    trajectoryPoints,
    settings,
    roomDimensions,
    scaleInfo,
    previewImage,
    previewPath,
  ]);

  // Обработка изменения размера окна
  useEffect(() => {
    const handleResize = () => {
      // Перерисовываем при изменении размера
      const canvas = canvasRef.current;
      if (canvas && imageLoaded) {
        // Триггерим перерисовку через изменение зависимостей
        setSettings((prev) => ({ ...prev }));
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [imageLoaded]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>План помещения</CardTitle>
          <div className="flex items-center gap-2">
            <ToggleGroup
              type="single"
              value={settings.mode}
              onValueChange={(value) => {
                if (value) {
                  setSettings((prev) => ({ ...prev, mode: value as VisualizationMode }));
                }
              }}
            >
              <ToggleGroupItem value="pixels" aria-label="Пиксели">
                <Grid3x3 className="w-4 h-4" />
              </ToggleGroupItem>
              <ToggleGroupItem value="meters" aria-label="Метры" disabled={!scaleInfo}>
                <Ruler className="w-4 h-4" />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Canvas контейнер */}
        <div
          ref={containerRef}
          className="bg-slate-100 rounded-lg p-4 aspect-[4/3] flex items-center justify-center relative overflow-hidden"
        >
          {imageError ? (
            <div className="text-center text-slate-400">
              <p>Не удалось загрузить превью</p>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-full"
              style={{ objectFit: 'contain' }}
            />
          )}
        </div>

        {/* Элементы управления */}
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Switch
              id="show-trajectory"
              checked={settings.showTrajectory}
              onCheckedChange={(checked) =>
                setSettings((prev) => ({ ...prev, showTrajectory: checked }))
              }
            />
            <Label htmlFor="show-trajectory" className="flex items-center gap-2 cursor-pointer">
              {settings.showTrajectory ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
              Траектория движения
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="show-floor"
              checked={settings.showFloorPolygons}
              onCheckedChange={(checked) =>
                setSettings((prev) => ({ ...prev, showFloorPolygons: checked }))
              }
            />
            <Label htmlFor="show-floor" className="flex items-center gap-2 cursor-pointer">
              {settings.showFloorPolygons ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
              Контуры пола
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="show-walls"
              checked={settings.showWallPolygons}
              onCheckedChange={(checked) =>
                setSettings((prev) => ({ ...prev, showWallPolygons: checked }))
              }
            />
            <Label htmlFor="show-walls" className="flex items-center gap-2 cursor-pointer">
              {settings.showWallPolygons ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
              Контуры стен
            </Label>
          </div>
        </div>

        {settings.mode === 'meters' && !scaleInfo && (
          <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
            Режим отображения в метрах недоступен, так как не удалось определить масштаб по шагам.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

