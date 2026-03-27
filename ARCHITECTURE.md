# Архитектура RantelTaskManager

## Общая структура

Приложение построено по принципу **Feature-based architecture** с использованием Angular 19+ Standalone Components и Signals для управления состоянием.

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser Tab 1                         │
│  ┌─────────────┐   ┌──────────────┐   ┌─────────────────┐  │
│  │   Feature   │   │    Core      │   │   Cross-Tab     │  │
│  │ Components  │◄──│   Services   │◄──│     Sync        │  │
│  └─────────────┘   └──────────────┘   └────────┬────────┘  │
└─────────────────────────────────────────────────┼───────────┘
                                                  │
                                    BroadcastChannel API
                                                  │
┌─────────────────────────────────────────────────┼───────────┐
│                        Browser Tab 2            │           │
│  ┌─────────────┐   ┌──────────────┐   ┌────────┴────────┐  │
│  │   Feature   │   │    Core      │   │   Cross-Tab     │  │
│  │ Components  │◄──│   Services   │◄──│     Sync        │  │
│  └─────────────┘   └──────────────┘   └─────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │     JSON Server       │
              │      (db.json)        │
              └───────────────────────┘
```

## Слои приложения

### 1. Core Layer (Ядро)

**Сервисы:**
- `TaskApiService` - HTTP-клиент для работы с JSON Server
- `TaskStateService` - фасад для управления состоянием задач
- `CrossTabSyncService` - синхронизация между вкладками

**Модели:**
- `task.model.ts` - TypeScript интерфейсы и типы

**Валидаторы:**
- `task.validators.ts` - кастомные валидаторы форм

### 2. Feature Layer (Функционал)

**Tasks Feature:**
- `TasksComponent` - главный контейнер
- `TaskListComponent` - отображение списка задач
- `TaskFiltersComponent` - фильтры и поиск
- `TaskFormDialogComponent` - форма создания/редактирования

## Управление состоянием

### Signals-based State

```typescript
// Основные сигналы состояния
readonly tasks = signal<Task[]>([]);
readonly filters = signal<TaskFilters>({...});
readonly sort = signal<TaskSort>({...});

// Вычисляемые сигналы
readonly filteredTasks = computed(() => {
  // Фильтрация и сортировка
});

readonly taskCounts = computed(() => {
  // Статистика по задачам
});
```

**Преимущества:**
- Автоматическое отслеживание изменений
- Производительность (fine-grained reactivity)
- Простота использования
- Отсутствие необходимости в отписках

## Межвкладочная синхронизация

### Механизм

Используется **BroadcastChannel API** - нативный браузерный API для обмена сообщениями между контекстами.

```typescript
// Структура сообщения
interface SyncMessage {
  type: 'tasks_updated' | 'filters_changed' | 'sort_changed';
  payload?: unknown;
  timestamp: number;
  tabId: string;
}
```

### Поток данных

1. **Изменение данных** → `TaskStateService` обновляет локальное состояние
2. **Broadcast** → `CrossTabSyncService.broadcast()` отправляет сообщение
3. **Получение** → Другие вкладки получают сообщение через `messages$`
4. **Обработка** → `TaskStateService` реагирует на сообщение

### Защита от проблем

**Предотвращение циклов:**
- Каждая вкладка имеет уникальный `tabId`
- Сообщения от своей вкладки игнорируются
- Timestamp для дедупликации

**Защита от дубликатов:**
- Отслеживание `lastProcessedTimestamp`
- Сообщения с меньшим timestamp отбрасываются

```typescript
private handleMessage(message: SyncMessage): void {
  // Игнорируем свои сообщения
  if (message.tabId === this.tabId) return;
  
  // Предотвращаем дубликаты
  if (message.timestamp <= this.lastProcessedTimestamp) return;
  
  this.lastProcessedTimestamp = message.timestamp;
  this.messageSubject.next(message);
}
```

## API Layer

### JSON Server

Используется JSON Server - простой mock REST API на основе db.json файла.

**Endpoint mapping (routes.json):**
```json
{
  "/api/*": "/$1"
}
```

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | /api/tasks | Список задач |
| GET | /api/tasks/:id | Задача по ID |
| POST | /api/tasks | Создание задачи |
| PATCH | /api/tasks/:id | Обновление задачи |
| DELETE | /api/tasks/:id | Удаление задачи |

### Обработка ошибок

Централизованная обработка в `TaskApiService`:
- Network errors → "Не удалось подключиться к серверу"
- 404 → "Задача не найдена"
- 500 → "Внутренняя ошибка сервера"

## Trade-offs и решения

### 1. Signals vs NgRx

**Выбор:** Angular Signals

**Причины:**
- Нативная поддержка Angular 19
- Меньше boilerplate кода
- Достаточно для масштаба приложения

**Компромисс:** Меньше инструментов для отладки (DevTools)

### 2. BroadcastChannel vs localStorage

**Выбор:** BroadcastChannel API

**Причины:**
- Современный API
- Не требует сериализации
- Семантичный код

**Компромисс:** Не поддерживается в старых браузерах

### 3. JSON Server vs полноценный backend

**Выбор:** JSON Server

**Причины:**
- Простота для тестового задания
- Нулевая настройка
- Автоматический REST API

**Компромисс:** Нет валидации на сервере (вся валидация на клиенте)

## Производительность

- **Lazy loading** для роутов
- **trackBy** через `@for track`
- **Debounce** для поиска (300ms)
- **Signals** для fine-grained reactivity
