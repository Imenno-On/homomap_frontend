import { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Header } from './Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Upload, FileVideo, CheckCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { useProcessVideo } from '../api/hooks';
import { ProcessingStatus, ProcessingStage } from './video-upload/ProcessingStatus';

interface User {
  email: string;
  name: string;
}

interface UploadPageProps {
  user: User;
  onNavigate: (page: any) => void;
  onLogout: () => void;
}

export function UploadPage({ user, onNavigate, onLogout }: UploadPageProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<number | null>(null);
  const [processingStage, setProcessingStage] = useState<ProcessingStage>('uploading');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const processVideoMutation = useProcessVideo();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type.startsWith('video/')) {
        setFile(selectedFile);
        setError(null);
      } else {
        setError('Пожалуйста, выберите видео файл');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setError(null);
    setProcessingStage('uploading');
    
    try {
      console.log('[UploadPage] Начало загрузки файла:', file.name);
      // Симулируем этапы обработки (в реальности бэкенд может отправлять события через WebSocket)
      setProcessingStage('homography');
      
      const result = await processVideoMutation.mutateAsync(file);
      
      console.log('[UploadPage] Результат обработки:', {
        project_id: result.project_id,
        hasPreviewImage: !!result.preview_image,
        hasScaleInfo: !!result.scale_info,
        hasRoomDimensions: !!result.room_dimensions,
        trajectoryPointsCount: result.trajectory_points?.length,
      });
      
      // Обновляем этапы на основе времени обработки из ответа
      if (result.processing_time) {
        // Можно использовать реальные данные о времени для более точного прогресса
        setProcessingStage('step_analysis');
        setTimeout(() => {
          setProcessingStage('calculating');
          setTimeout(() => {
            setProcessingStage('completed');
            // Проверяем, что project_id валидный
            if (result.project_id && result.project_id > 0) {
              console.log('[UploadPage] Устанавливаем project_id:', result.project_id);
              setProjectId(result.project_id);
            } else {
              console.warn('[UploadPage] project_id невалидный или равен 0:', result.project_id);
              // Если project_id нет, но обработка завершена, все равно показываем успех
              // Возможно, нужно будет получить project_id из другого источника
            }
          }, 500);
        }, 500);
      } else {
        setProcessingStage('completed');
        if (result.project_id && result.project_id > 0) {
          console.log('[UploadPage] Устанавливаем project_id:', result.project_id);
      setProjectId(result.project_id);
        } else {
          console.warn('[UploadPage] project_id невалидный:', result.project_id);
        }
      }
    } catch (err: any) {
      console.error('[UploadPage] Ошибка обработки:', err);
      setError(err.response?.data?.detail || 'Ошибка обработки видео. Попробуйте еще раз.');
      setProcessingStage('uploading');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type.startsWith('video/')) {
        setFile(droppedFile);
        setError(null);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Header user={user} currentPage="upload" onNavigate={onNavigate} onLogout={onLogout} />

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl mb-2">Загрузка видео</h1>
          <p className="text-xl text-slate-600">
            Загрузите видео помещения для создания карты гомографии
          </p>
        </div>

        <div className="grid gap-6">
          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle>Требования к видео</CardTitle>
              <CardDescription>
                Для получения наилучших результатов следуйте этим рекомендациям
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Камера должна быть статичной (закреплённой)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Первый кадр должен быть без человека в кадре</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Человек должен пройти по сложной траектории в помещении</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Для точного расчета размеров человек должен сделать минимум 3-4 четких шага</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Хорошее освещение помещения</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Рекомендуемая длительность: 30-120 секунд</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Форматы: MP4, MOV, AVI</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Upload Area */}
          <Card>
            <CardHeader>
              <CardTitle>Выберите файл</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="border-2 border-dashed border-slate-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors cursor-pointer"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                {!file ? (
                  <>
                    <Upload className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-xl mb-2">Перетащите видео сюда</p>
                    <p className="text-slate-500 mb-4">или нажмите для выбора файла</p>
                    <Button type="button" variant="outline">
                      Выбрать файл
                    </Button>
                  </>
                ) : (
                  <div className="space-y-4">
                    <FileVideo className="w-16 h-16 text-blue-500 mx-auto" />
                    <div>
                      <p className="text-xl mb-1">{file.name}</p>
                      <p className="text-slate-500">
                        {(file.size / (1024 * 1024)).toFixed(2)} МБ
                      </p>
                    </div>
                    {!processVideoMutation.isLoading && !processVideoMutation.isSuccess && (
                      <div className="flex gap-2 justify-center">
                        <Button 
                          onClick={handleUpload} 
                          className="gap-2"
                          disabled={processVideoMutation.isLoading}
                        >
                          <Upload className="w-4 h-4" />
                          Загрузить и обработать
                        </Button>
                        <Button
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFile(null);
                            setError(null);
                          }}
                        >
                          Отменить
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {error && (
                <Alert variant="destructive" className="mt-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Ошибка</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {processVideoMutation.isLoading && (
                <div className="mt-6">
                  <ProcessingStatus
                    stage={processingStage}
                    error={error}
                  />
                </div>
              )}

              {processVideoMutation.isSuccess && projectId && projectId > 0 && (
                <Alert className="mt-6 border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertTitle className="text-green-800">Обработка завершена!</AlertTitle>
                  <AlertDescription className="text-green-700">
                    Карта гомографии успешно создана. Вы можете просмотреть результаты.
                  </AlertDescription>
                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={() => {
                        localStorage.setItem('selectedProjectId', projectId.toString());
                        onNavigate('result');
                      }}
                      className="gap-2"
                    >
                      Посмотреть результат
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setFile(null);
                        setProjectId(null);
                        processVideoMutation.reset();
                      }}
                    >
                      Загрузить ещё
                    </Button>
                  </div>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Info Alert */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Важная информация</AlertTitle>
            <AlertDescription>
              Система использует средний размер шага человека (75 см) для калибровки масштаба. 
              Для точного расчета размеров убедитесь, что на видео человек делает минимум 3-4 четких шага.
              Точность результата зависит от качества видео, освещения и соблюдения требований к съёмке.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
