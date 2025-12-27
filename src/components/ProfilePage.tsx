import { useState } from 'react';
import { Button } from './ui/button';
import { Header } from './Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User as UserIcon, Calendar, FileVideo, Eye, Trash2, Download, Loader2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { useProjects, useDeleteProject, useMe } from '../api/hooks';
import { projectsApi } from '../api/projects';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface User {
  email: string;
  name: string;
}

interface ProfilePageProps {
  user: User;
  onNavigate: (page: any) => void;
  onNavigateToResult: (projectId: number) => void;
  onLogout: () => void;
}

export function ProfilePage({ user, onNavigate, onNavigateToResult, onLogout }: ProfilePageProps) {
  const { data: projects, isLoading, error } = useProjects();
  const { data: currentUser } = useMe();
  const deleteProjectMutation = useDeleteProject();

  const handleDelete = async (id: number) => {
    try {
      await deleteProjectMutation.mutateAsync(id);
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Завершено</Badge>;
      case 'processing':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Обработка</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Ошибка</Badge>;
      default:
        return <Badge className="bg-slate-100 text-slate-800 border-slate-200">{status}</Badge>;
    }
  };

  const totalProcessed = projects?.filter((p) => p.status === 'completed').length || 0;
  const projectsList = projects || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Header user={user} currentPage="profile" onNavigate={onNavigate} onLogout={onLogout} />

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl mb-2">Личный кабинет</h1>
          <p className="text-xl text-slate-600">
            Управляйте вашими проектами и результатами
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5" />
                  Профиль
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-slate-500 mb-1">Email</div>
                  <div className="break-all">{currentUser?.email || user.email}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">ID пользователя</div>
                  <div>{currentUser?.id || '—'}</div>
                </div>
              </CardContent>
            </Card>

            {/* Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Статистика</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-slate-500 mb-1">Всего запросов</div>
                  <div className="text-2xl">{projectsList.length}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Обработано успешно</div>
                  <div className="text-2xl text-green-600">{totalProcessed}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Всего проектов</div>
                  <div className="text-2xl">{projectsList.length}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* History Table */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>История запросов</CardTitle>
                    <CardDescription>
                      Все ваши загруженные видео и результаты анализа
                    </CardDescription>
                  </div>
                  <Button onClick={() => onNavigate('upload')} className="gap-2">
                    <FileVideo className="w-4 h-4" />
                    Новый запрос
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500">Загрузка проектов...</p>
                  </div>
                ) : error ? (
                  <div className="text-center py-12 space-y-4">
                    <p className="text-red-600">Ошибка загрузки проектов</p>
                    <Button onClick={() => window.location.reload()}>
                      Обновить страницу
                    </Button>
                  </div>
                ) : projectsList.length === 0 ? (
                  <div className="text-center py-12 space-y-4">
                    <FileVideo className="w-16 h-16 text-slate-300 mx-auto" />
                    <div>
                      <p className="text-xl mb-2">История пуста</p>
                      <p className="text-slate-500">
                        Загрузите ваше первое видео для начала работы
                      </p>
                    </div>
                    <Button onClick={() => onNavigate('upload')}>
                      Загрузить видео
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Превью</TableHead>
                          <TableHead>Название</TableHead>
                          <TableHead>Дата</TableHead>
                          <TableHead>Статус</TableHead>
                          <TableHead className="text-right">Действия</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {projectsList.map((project) => (
                          <TableRow key={project.id}>
                            <TableCell>
                              {project.preview_path ? (
                                <div className="w-20 h-12 rounded overflow-hidden bg-slate-100">
                                  <ImageWithFallback
                                    src={projectsApi.getPreviewUrl(project.preview_path) || ''}
                                    alt={project.title || 'Preview'}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="w-20 h-12 rounded bg-slate-100 flex items-center justify-center">
                                  <FileVideo className="w-4 h-4 text-slate-400" />
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <FileVideo className="w-4 h-4 text-slate-500" />
                                <span className="max-w-[200px] truncate">
                                  {project.title || `Проект #${project.id}`}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <Calendar className="w-4 h-4" />
                                {formatDate(project.created_at)}
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(project.status)}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                {project.status === 'completed' && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      localStorage.setItem('selectedProjectId', project.id.toString());
                                      onNavigateToResult(project.id);
                                    }}
                                    className="gap-1"
                                  >
                                    <Eye className="w-4 h-4" />
                                    <span className="hidden sm:inline">Открыть</span>
                                  </Button>
                                )}
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                      disabled={deleteProjectMutation.isLoading}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Удалить проект?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Это действие нельзя отменить. Файл и все результаты анализа будут удалены.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleDelete(project.id)}
                                        className="bg-red-600 hover:bg-red-700"
                                      >
                                        Удалить
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
