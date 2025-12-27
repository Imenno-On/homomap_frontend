# Homomap Frontend

Веб-приложение для создания карты гомографии помещений с анализом шагов человека.

## Описание

Приложение позволяет загружать видео помещения, где человек ходит по комнате. На основе его шагов система автоматически рассчитывает реальные размеры помещения в метрах и генерирует интерактивный план с визуализацией траектории движения.

## Технологии

- **React 18** с TypeScript
- **Vite** - сборщик
- **React Query** - управление состоянием и кэширование
- **Tailwind CSS** - стилизация
- **shadcn/ui** - UI компоненты
- **Canvas API** - визуализация плана помещения

## Функциональность

### Основные возможности

- 📤 **Загрузка видео** - поддержка drag & drop, валидация форматов
- 📊 **Прогресс обработки** - отображение этапов обработки видео
- 🗺️ **Визуализация плана** - интерактивный план помещения с траекторией движения
- 📏 **Расчет размеров** - автоматический расчет реальных размеров в метрах
- 🎨 **Настройки отображения** - переключение между режимами (пиксели/метры), показ/скрытие элементов
- 📥 **Экспорт данных** - экспорт в JSON, PNG, SVG

### Компоненты

- `RoomVisualization` - визуализация плана помещения с Canvas
- `DimensionsPanel` - панель с информацией о размерах и шагах
- `ProcessingStatus` - индикатор прогресса обработки
- `TrajectoryOverlay` - наложение траектории движения на превью

## Установка и запуск

### Требования

- Node.js 18+ 
- npm или yarn

### Установка зависимостей

```bash
cd homography_web
npm install
```

### Настройка окружения

Создайте файл `.env` в корне `homography_web`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### Запуск в режиме разработки

```bash
npm run dev
```

Приложение будет доступно по адресу: `http://localhost:3000`

### Сборка для продакшена

```bash
npm run build
```

Собранные файлы будут в папке `dist/`

## Структура проекта

```
homography_web/
├── src/
│   ├── api/              # API клиент и хуки
│   ├── components/        # React компоненты
│   │   ├── video-upload/  # Компоненты загрузки видео
│   │   ├── visualization/ # Компоненты визуализации
│   │   ├── results/       # Компоненты результатов
│   │   └── ui/            # UI компоненты (shadcn/ui)
│   ├── types/             # TypeScript типы
│   ├── utils/             # Утилиты (Canvas, расчеты)
│   └── App.tsx            # Главный компонент
├── package.json
└── vite.config.ts
```

## API интеграция

Приложение работает с бэкенд API, который должен предоставлять следующие эндпоинты:

- `POST /api/v1/homography/process_video` - обработка видео
- `GET /api/v1/projects/{id}` - получение проекта
- `GET /api/v1/projects/` - список проектов
- `POST /api/v1/users/login` - авторизация
- `POST /api/v1/users/register` - регистрация

## Формат данных

### Ответ от `/process_video`:

```typescript
{
  project_id: number;
  homography_matrix: number[][];
  scaled_homography_matrix: number[][] | null;
  floor_polygons: number[][][];
  wall_polygons: number[][][];
  trajectory_points: [number, number, number][];
  step_peaks: number[];
  scale_info: {
    scale_factor: number; // см/пиксель
    median_peak_distance: number;
    real_step_length_cm: number;
    num_peaks: number;
  } | null;
  room_dimensions: {
    width_m: number;
    length_m: number;
    area_sq_m: number;
  } | null;
  preview_image: string; // base64
  processing_time: {
    homography: number;
    step_analysis: number;
    total: number;
  };
}
```

## Разработка

### Добавление новых компонентов

Компоненты находятся в `src/components/`. Используйте существующие UI компоненты из `src/components/ui/` для консистентности дизайна.

### Работа с Canvas

Утилиты для работы с Canvas находятся в `src/utils/canvas-drawing.ts`. Используйте их для отрисовки полигонов, траекторий и размеров.

## Лицензия

MIT
