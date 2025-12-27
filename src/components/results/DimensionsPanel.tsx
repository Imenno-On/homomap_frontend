import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Info, Ruler, Square, Footprints, Clock } from 'lucide-react';
import { formatDimension, formatArea } from '../../utils/scale-calculator';
import { RoomDimensions, ScaleInfo, ProcessingTime } from '../../types/homography-types';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible';
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface DimensionsPanelProps {
  roomDimensions: RoomDimensions | null;
  scaleInfo: ScaleInfo | null;
  trajectoryPoints: [number, number, number][] | null;
  processingTime: ProcessingTime | null;
  showDebug?: boolean;
}

export function DimensionsPanel({
  roomDimensions,
  scaleInfo,
  trajectoryPoints,
  processingTime,
  showDebug = false,
}: DimensionsPanelProps) {
  const [isDebugOpen, setIsDebugOpen] = useState(showDebug);

  const numSteps = scaleInfo?.num_peaks ?? 0;
  const avgStepDistance = scaleInfo?.median_peak_distance ?? 0;

  return (
    <div className="space-y-6">
      {/* Размеры помещения */}
      {roomDimensions && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ruler className="w-5 h-5" />
              Размеры помещения
            </CardTitle>
            <CardDescription>Реальные размеры в метрах</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-slate-500 mb-1">Ширина</div>
                <div className="text-2xl font-semibold">
                  {formatDimension(roomDimensions.width_m)}
                </div>
              </div>
              <div>
                <div className="text-sm text-slate-500 mb-1">Длина</div>
                <div className="text-2xl font-semibold">
                  {formatDimension(roomDimensions.length_m)}
                </div>
              </div>
            </div>
            <div className="pt-4 border-t">
              <div className="text-sm text-slate-500 mb-1">Площадь</div>
              <div className="text-2xl font-semibold flex items-center gap-2">
                <Square className="w-5 h-5" />
                {formatArea(roomDimensions.area_sq_m)}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Информация о шагах */}
      {scaleInfo && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Footprints className="w-5 h-5" />
              Анализ шагов
            </CardTitle>
            <CardDescription>Данные о движении человека</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm text-slate-500 mb-1">Обнаружено шагов</div>
              <div className="text-xl font-semibold">{numSteps}</div>
            </div>
            <div>
              <div className="text-sm text-slate-500 mb-1">
                Среднее расстояние между стопами
              </div>
              <div className="text-xl font-semibold">
                {avgStepDistance.toFixed(1)} пикселей
              </div>
              <div className="text-xs text-slate-400 mt-1">
                ≈ {(avgStepDistance * scaleInfo.scale_factor).toFixed(1)} см
              </div>
            </div>
            <div className="pt-4 border-t">
              <div className="text-sm text-slate-500 mb-1">Масштаб</div>
              <div className="text-sm">
                <Badge variant="outline">
                  {scaleInfo.scale_factor.toFixed(3)} см/пиксель
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Предупреждение, если шаги не обнаружены */}
      {!scaleInfo && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <Info className="w-5 h-5" />
              Калибровка не выполнена
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-yellow-700 mb-2">
              Не удалось определить шаги для калибровки масштаба. Попробуйте другое видео с более четкими шагами.
            </p>
            {trajectoryPoints && trajectoryPoints.length === 0 && (
              <p className="text-xs text-yellow-600 mt-2">
                Траектория движения не обнаружена. Убедитесь, что на видео виден человек, который делает шаги.
              </p>
            )}
            {trajectoryPoints && trajectoryPoints.length > 0 && (
              <p className="text-xs text-yellow-600 mt-2">
                Обнаружено {trajectoryPoints.length} точек траектории, но недостаточно данных для калибровки масштаба.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Время обработки (отладочная информация) */}
      {processingTime && (
        <Collapsible open={isDebugOpen} onOpenChange={setIsDebugOpen}>
          <Card>
            <CollapsibleTrigger className="w-full">
              <CardHeader className="cursor-pointer hover:bg-slate-50 transition-colors">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Время обработки
                  </CardTitle>
                  {isDebugOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="space-y-2 pt-0">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Анализ геометрии:</span>
                  <span className="font-mono">
                    {processingTime.homography.toFixed(2)} с
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Анализ шагов:</span>
                  <span className="font-mono">
                    {processingTime.step_analysis.toFixed(2)} с
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t font-semibold">
                  <span>Всего:</span>
                  <span className="font-mono">
                    {processingTime.total.toFixed(2)} с
                  </span>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      {/* Статистика траектории */}
      {trajectoryPoints && trajectoryPoints.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Траектория движения</CardTitle>
            <CardDescription>Статистика пути</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-slate-500 mb-1">Точек траектории</div>
            <div className="text-xl font-semibold">{trajectoryPoints.length}</div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

