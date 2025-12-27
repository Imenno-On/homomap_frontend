import { Button } from './ui/button';
import { Header } from './Header';
import { Card } from './ui/card';
import { Upload, Grid3x3, Clock, Zap, Camera, CheckCircle } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface User {
  email: string;
  name: string;
}

interface HomePageProps {
  user: User | null;
  onNavigate: (page: any) => void;
  onLogout: () => void;
}

export function HomePage({ user, onNavigate, onLogout }: HomePageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Header user={user} currentPage="home" onNavigate={onNavigate} onLogout={onLogout} />

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-block bg-blue-100 text-blue-700 px-4 py-2 rounded-full">
              Компьютерное зрение
            </div>
            <h1 className="text-5xl lg:text-6xl">
              Получите матрицу гомографии помещений автоматически
            </h1>
            <p className="text-xl text-slate-600">
              HomoMapper преобразует обычное видео в точную матрицу гомографии. Никакого специального оборудования — только ваша камера.
            </p>
            <div className="flex flex-wrap gap-4">
              {user ? (
                <>
                  <Button size="lg" onClick={() => onNavigate('upload')} className="gap-2">
                    <Upload className="w-5 h-5" />
                    Начать работу
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => onNavigate('profile')}>
                    Мои проекты
                  </Button>
                </>
              ) : (
                <Button size="lg" onClick={() => onNavigate('login')} className="gap-2">
                  Войти
                </Button>
              )}
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1649877508777-1554357604eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21wdXRlciUyMHZpc2lvbiUyMGFpfGVufDF8fHx8MTc2MjA3MzA0MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Computer Vision Technology"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-xl shadow-xl border hidden lg:block">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-3 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div>Точность до 95%</div>
                  <div className="text-sm text-slate-500">В стандартных условиях</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-100 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl mb-4">Преимущества системы</h2>
            <p className="text-xl text-slate-600">
              Быстрое и точное картирование без специального оборудования
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow">
              <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center">
                <Camera className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl">Простое оборудование</h3>
              <p className="text-slate-600">
                Для работы достаточно обычной статичной видеокамеры. Никаких дорогих бинокулярных систем или лазерных измерителей.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow">
              <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl">Быстрая обработка</h3>
              <p className="text-slate-600">
                Процесс анализа занимает считанные минуты. Снимите короткое видео и получите результат без ожидания.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow">
              <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center">
                <Grid3x3 className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl">Точная карта</h3>
              <p className="text-slate-600">
                Система автоматически строит матрицу гомографии помещения в метрической системе координат.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow">
              <div className="bg-orange-100 w-12 h-12 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl">Экономия времени</h3>
              <p className="text-slate-600">
                Забудьте о ручных замерах и длительной калибровке. Автоматизация ускоряет процесс в десятки раз.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow">
              <div className="bg-red-100 w-12 h-12 rounded-lg flex items-center justify-center">
                <Upload className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl">Простой интерфейс</h3>
              <p className="text-slate-600">
                Загрузите видео через удобный веб-интерфейс и получите готовый план помещения для дальнейшего использования.
              </p>
            </Card>

            <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow">
              <div className="bg-cyan-100 w-12 h-12 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-cyan-600" />
              </div>
              <h3 className="text-xl">Цифровизация</h3>
              <p className="text-slate-600">
                Получайте цифровые копии планов помещений для архитектурных, дизайнерских и инженерных задач.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl mb-4">Как это работает</h2>
          <p className="text-xl text-slate-600">
            Три простых шага до получения результата
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-blue-500 text-white rounded-full flex items-center justify-center mx-auto text-2xl">
              1
            </div>
            <h3 className="text-xl">Запишите видео</h3>
            <p className="text-slate-600">
              Снимите короткое видео помещения на статичную камеру. Человек должен пройти по сложной траектории в кадре.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-blue-500 text-white rounded-full flex items-center justify-center mx-auto text-2xl">
              2
            </div>
            <h3 className="text-xl">Загрузите файл</h3>
            <p className="text-slate-600">
              Загрузите видео через наш интерфейс. Система автоматически начнет анализ и построение карты.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-blue-500 text-white rounded-full flex items-center justify-center mx-auto text-2xl">
              3
            </div>
            <h3 className="text-xl">Получите результат</h3>
            <p className="text-slate-600">
              Скачайте готовую матрицу гомографии и визуализацию плана помещения в удобном формате.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 text-white py-16">
        <div className="container mx-auto px-4 text-center space-y-6">
          <h2 className="text-4xl">Готовы начать?</h2>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Загрузите ваше первое видео и получите точную карту помещения за несколько минут
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => onNavigate(user ? 'upload' : 'login')}
            className="gap-2"
          >
            <Upload className="w-5 h-5" />
            {user ? 'Загрузить видео' : 'Войти и начать'}
          </Button>
        </div>
      </section>
    </div>
  );
}
