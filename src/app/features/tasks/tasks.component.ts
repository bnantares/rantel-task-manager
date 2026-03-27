import { Component, inject, OnInit } from "@angular/core";
import { TaskStateService } from "../../core/services/task-state.service";
import { MatDialog, MatDialogModule } from "@angular/material/dialog";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { Task, TaskCreate, TaskUpdate } from "../../core/models/task.model";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatToolbarModule } from "@angular/material/toolbar";
import { TaskListComponent } from "./task-list/task-list.component";
import { TaskFormDialogComponent } from "./task-form-dialog/task-form-dialog.component";
import { TaskFiltersComponent } from "./task-filters/task-filters.component";

@Component({
    selector: 'app-tasks',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatToolbarModule,
        MatButtonModule,
        MatIconModule,
        MatProgressBarModule,
        MatSnackBarModule,
        MatDialogModule,
        TaskListComponent,
        TaskFiltersComponent
    ],
    templateUrl: './tasks.component.html',
    styleUrls: ['/tasks.component.scss']
})

export class TasksComponent implements OnInit {
    readonly taskState = inject(TaskStateService);
    private readonly dialog = inject(MatDialog);
    private readonly snackBar = inject(MatSnackBar);

    ngOnInit(): void {
        console.log('loaded')
        this.taskState.loadTasks();
    }

    openCreateDialog(): void {
        console.log('Открыли модалку')
        const dialogRef = this.dialog.open(TaskFormDialogComponent, {
            width: '500px',
            height: '500px',
            data: { mode: 'create' },
            panelClass: 'task-dialog'
        });

        dialogRef.afterClosed().subscribe((result: TaskCreate | undefined) => {
            if (result) {
                this.taskState.createTask(result);
                this.snackBar.open('Задача создана', 'OK', { duration: 3000 });
            }
        });
    }

    openEditDialog(task: Task): void {
        console.log('Открыли модалку редактирования')
        const dialogRef = this.dialog.open(TaskFormDialogComponent, {
            width: '500px',
            height: '500px',
            data: { mode: 'edit', task },
            panelClass: 'task-dialog'
        });

        dialogRef.afterClosed().subscribe((result: TaskUpdate | undefined) => {
            if (result) {
                this.taskState.updateTask(task.id, result);
                this.snackBar.open('Задача обновлена', 'OK', { duration: 3000 });
            }
        });
    }

    onDeleteTask(task: Task): void {
        if (confirm(`Удалить задачу "${task.title}"?`)) {
            this.taskState.deleteTask(task.id);
            this.snackBar.open('Задача удалена', 'OK', { duration: 3000 });
        }
    }

    onStatusChange(event: { task: Task; status: Task['status'] }): void {
        this.taskState.updateTask(event.task.id, { status: event.status });
    }

}