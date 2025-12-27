import { Progress } from '../ui/progress';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { AlertCircle } from 'lucide-react';

export type ProcessingStage = 
  | 'uploading'
  | 'homography'
  | 'step_analysis'
  | 'calculating'
  | 'completed';

interface ProcessingStatusProps {
  stage: ProcessingStage;
  progress?: number; // 0-100
  error?: string | null;
}

const stageLabels: Record<ProcessingStage, string> = {
  uploading: 'Загрузка видео...',
  homography: 'Анализ геометрии помещения...',
  step_analysis: 'Анализ шагов человека...',
  calculating: 'Расчет размеров...',
  completed: 'Обработка завершена',
};

const stageProgress: Record<ProcessingStage, number> = {
  uploading: 10,
  homography: 30,
  step_analysis: 60,
  calculating: 90,
  completed: 100,
};

export function ProcessingStatus({ stage, progress, error }: ProcessingStatusProps) {
  const currentProgress = progress ?? stageProgress[stage];
  const isCompleted = stage === 'completed';
  const isError = !!error;

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            {!isCompleted && !isError && (
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
            )}
            {isCompleted && !isError && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
            <span className="font-medium">{stageLabels[stage]}</span>
          </div>
          <span className="text-slate-500">{Math.round(currentProgress)}%</span>
        </div>
        <Progress value={currentProgress} className="h-2" />
      </div>

      {stage === 'step_analysis' && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Для точного расчета размеров убедитесь, что на видео человек делает минимум 3-4 четких шага
          </AlertDescription>
        </Alert>
      )}

      <p className="text-sm text-slate-500">
        {stage === 'homography' && 'Определяем ключевые точки и строим матрицу гомографии...'}
        {stage === 'step_analysis' && 'Анализируем движение человека и определяем шаги...'}
        {stage === 'calculating' && 'Вычисляем реальные размеры помещения на основе шагов...'}
        {stage === 'completed' && 'Все этапы обработки завершены успешно!'}
      </p>
    </div>
  );
}

