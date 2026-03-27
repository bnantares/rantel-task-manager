import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, Subject } from 'rxjs';
import { TaskStateService } from '../../../core/services/task-state.service';
import { TaskStatus, TaskPriority, STATUS_LABELS, PRIORITY_LABELS } from '../../../core/models/task.model';

@Component({
    selector: 'app-task-filters',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatIconModule,
        MatChipsModule,
        MatTooltipModule
    ],
    templateUrl: './task-filters.component.html',
    styleUrls: ['/task-filters.component.scss']
})

export class TaskFiltersComponent {
    readonly taskState = inject(TaskStateService);

    readonly statuses: TaskStatus[] = ['todo', 'in_progress', 'done'];
    readonly priorities: TaskPriority[] = ['low', 'medium', 'high'];

    private readonly searchSubject = new Subject<string>();

    constructor() {
        // Debounce search input
        this.searchSubject.pipe(
            debounceTime(300)
        ).subscribe(value => {
            this.taskState.setFilters({ search: value });
        });
    }

    getStatusLabel(status: TaskStatus): string {
        return STATUS_LABELS[status];
    }

    getPriorityLabel(priority: TaskPriority): string {
        return PRIORITY_LABELS[priority];
    }

    onSearchInput(event: Event): void {
        const value = (event.target as HTMLInputElement).value;
        this.searchSubject.next(value);
    }

    clearSearch(): void {
        this.taskState.setFilters({ search: '' });
    }

    setStatusFilter(status: TaskStatus | null): void {
        this.taskState.setFilters({ status });
    }

    setPriorityFilter(priority: TaskPriority | null): void {
        this.taskState.setFilters({ priority });
    }

    setDeadlineFilter(deadline: 'overdue' | 'today' | 'week' | null): void {
        this.taskState.setFilters({ deadline });
    }

    setSortField(field: 'created_at' | 'deadline' | 'priority'): void {
        this.taskState.setSort({ field });
    }

    toggleSortOrder(): void {
        const current = this.taskState.sort().order;
        this.taskState.setSort({ order: current === 'asc' ? 'desc' : 'asc' });
    }

    hasActiveFilters(): boolean {
        const f = this.taskState.filters();
        return !!(f.status || f.priority || f.deadline || f.search);
    }

    resetFilters(): void {
        this.taskState.resetFilters();
    }
}

