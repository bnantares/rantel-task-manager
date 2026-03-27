// Типы задач
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'ass';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskCreate {
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
}

export interface TaskUpdate {
  title?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  deadline?: string | null;
}

// Фильтры и сортировка
export interface TaskFilters {
  status: TaskStatus | null;
  priority: TaskPriority | null;
  deadline: 'overdue' | 'today' | 'week' | null;
  search: string;
}

export type SortField = 'created_at' | 'deadline' | 'priority';
export type SortOrder = 'asc' | 'desc';

export interface TaskSort {
  field: SortField;
  order: SortOrder;
}

// Синхронизация кросс-таб
export interface SyncMessage {
  type: 'tasks_updated' | 'filters_changed' | 'sort_changed';
  payload?: unknown;
  timestamp: number;
  tabId: string;
}

// Статус и приоритет
export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'К выполнению',
  in_progress: 'В процессе',
  done: 'Выполнено',
  ass: 'Задница'
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий'
};

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1
};
