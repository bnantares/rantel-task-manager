import { Injectable, inject, signal, computed, OnDestroy } from '@angular/core';
import { Task, TaskCreate, TaskUpdate, TaskFilters, TaskSort, PRIORITY_ORDER } from '../models/task.model';
import { TaskApiService } from './task-api.service';
import { CrossTabSyncService } from './cross-tab-sync.service';
import { Subject, takeUntil } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TaskStateService implements OnDestroy {
  private readonly api = inject(TaskApiService);
  private readonly syncService = inject(CrossTabSyncService);
  private readonly destroy$ = new Subject<void>();

  // Core state signals
  readonly tasks = signal<Task[]>([]);
  readonly selectedTaskId = signal<string | null>(null);

  // Filter state
  readonly filters = signal<TaskFilters>({
    status: null,
    priority: null,
    deadline: null,
    search: ''
  });

  // Sort state
  readonly sort = signal<TaskSort>({
    field: 'created_at',
    order: 'desc'
  });

  // Loading and error from API service
  readonly loading = this.api.loading;
  readonly error = this.api.error;

  // Computed: filtered and sorted tasks
  readonly filteredTasks = computed(() => {
    let result = [...this.tasks()];
    const f = this.filters();
    const s = this.sort();

    // Apply search filter
    if (f.search.trim()) {
      const searchLower = f.search.toLowerCase().trim();
      result = result.filter(task =>
        task.title.toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    if (f.status) {
      result = result.filter(task => task.status === f.status);
    }

    // Apply priority filter
    if (f.priority) {
      result = result.filter(task => task.priority === f.priority);
    }

    // Apply deadline filter
    if (f.deadline) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekEnd = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

      result = result.filter(task => {
        if (!task.deadline) return false;
        const deadline = new Date(task.deadline);

        switch (f.deadline) {
          case 'overdue':
            return deadline < today;
          case 'today':
            return deadline >= today && deadline < new Date(today.getTime() + 24 * 60 * 60 * 1000);
          case 'week':
            return deadline >= today && deadline <= weekEnd;
          default:
            return true;
        }
      });
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;

      switch (s.field) {
        case 'created_at':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
        case 'deadline':
          const aDeadline = a.deadline ? new Date(a.deadline).getTime() : Infinity;
          const bDeadline = b.deadline ? new Date(b.deadline).getTime() : Infinity;
          comparison = aDeadline - bDeadline;
          break;
        case 'priority':
          comparison = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
          break;
      }

      return s.order === 'asc' ? comparison : -comparison;
    });

    return result;
  });

  // Computed: task counts by status
  readonly taskCounts = computed(() => {
    const all = this.tasks();
    return {
      total: all.length,
      todo: all.filter(t => t.status === 'todo').length,
      in_progress: all.filter(t => t.status === 'in_progress').length,
      done: all.filter(t => t.status === 'done').length
    };
  });

  // Selected task
  readonly selectedTask = computed(() => {
    const id = this.selectedTaskId();
    if (!id) return null;
    return this.tasks().find(t => t.id === id) || null;
  });

  constructor() {
    this.setupCrossTabSync();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all tasks from API
   */
  loadTasks(): void {
    this.api.getTasks()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (tasks) => {
          this.tasks.set(tasks);
        },
        error: () => {
          // Error is already handled in API service
        }
      });
  }

  /**
   * Create a new task
   */
  createTask(taskData: TaskCreate): void {
    this.api.createTask(taskData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (task) => {
          this.tasks.update(tasks => [...tasks, task]);
          this.syncService.broadcast({ type: 'tasks_updated' });
        }
      });
  }

  /**
   * Update an existing task
   */
  updateTask(id: string, taskData: TaskUpdate): void {
    this.api.updateTask(id, taskData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          this.tasks.update(tasks =>
            tasks.map(t => t.id === id ? updated : t)
          );
          this.syncService.broadcast({ type: 'tasks_updated' });
        }
      });
  }

  /**
   * Delete a task
   */
  deleteTask(id: string): void {
    this.api.deleteTask(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.tasks.update(tasks => tasks.filter(t => t.id !== id));
          if (this.selectedTaskId() === id) {
            this.selectedTaskId.set(null);
          }
          this.syncService.broadcast({ type: 'tasks_updated' });
        }
      });
  }

  /**
   * Update filters
   */
  setFilters(filters: Partial<TaskFilters>): void {
    this.filters.update(current => ({ ...current, ...filters }));
    this.syncService.broadcast({
      type: 'filters_changed',
      payload: this.filters()
    });
  }

  /**
   * Reset all filters
   */
  resetFilters(): void {
    this.filters.set({
      status: null,
      priority: null,
      deadline: null,
      search: ''
    });
    this.syncService.broadcast({
      type: 'filters_changed',
      payload: this.filters()
    });
  }

  /**
   * Update sort
   */
  setSort(sort: Partial<TaskSort>): void {
    this.sort.update(current => ({ ...current, ...sort }));
    this.syncService.broadcast({
      type: 'sort_changed',
      payload: this.sort()
    });
  }

  /**
   * Select a task
   */
  selectTask(id: string | null): void {
    this.selectedTaskId.set(id);
  }

  /**
   * Clear error
   */
  clearError(): void {
    this.api.error.set(null);
  }

  /**
   * Setup cross-tab synchronization
   */
  private setupCrossTabSync(): void {
    this.syncService.messages$
      .pipe(takeUntil(this.destroy$))
      .subscribe((message) => {
        switch (message.type) {
          case 'tasks_updated':
            // Reload tasks from API when another tab updates
            this.loadTasks();
            break;
          case 'filters_changed':
            if (message.payload) {
              this.filters.set(message.payload as TaskFilters);
            }
            break;
          case 'sort_changed':
            if (message.payload) {
              this.sort.set(message.payload as TaskSort);
            }
            break;
        }
      });
  }
}
