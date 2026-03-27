import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Task, TaskStatus, TaskPriority, STATUS_LABELS, PRIORITY_LABELS } from '../../../core/models/task.model';
import { notOnlyWhitespace, futureOrTodayDate } from '../../../core/validators/task.validators';
import { formatDateLocal } from '../../../utils/dateFormatter';

interface DialogData {
    mode: 'create' | 'edit';
    task?: Task;
}

@Component({
    selector: 'app-task-form-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatIconModule
    ],
    templateUrl: './task-form-dialog.component.html',
    styleUrls: ['/task-form-dialog.component.scss']
})

export class TaskFormDialogComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly dialogRef = inject(MatDialogRef<TaskFormDialogComponent>);
    readonly data = inject<DialogData>(MAT_DIALOG_DATA);

    readonly statuses: TaskStatus[] = ['todo', 'in_progress', 'done'];
    readonly priorities: TaskPriority[] = ['low', 'medium', 'high'];

    form!: FormGroup;

    ngOnInit(): void {
        this.initForm();
    }

    private initForm(): void {
        const task = this.data.task;

        this.form = this.fb.group({
            title: [
                task?.title || '',
                [
                    Validators.required,
                    Validators.minLength(3),
                    Validators.maxLength(200),
                    notOnlyWhitespace()
                ]
            ],
            status: [task?.status || 'todo', Validators.required],
            priority: [task?.priority || 'medium', Validators.required],
            deadline: [task?.deadline ? new Date(task.deadline) : null,
                [
                    Validators.required,
                    futureOrTodayDate()
                ]
            ]
        });
    }

    getStatusLabel(status: TaskStatus): string {
        return STATUS_LABELS[status];
    }

    getPriorityLabel(priority: TaskPriority): string {
        return PRIORITY_LABELS[priority];
    }

    clearDeadline(): void {
        this.form.get('deadline')?.setValue(null);
    }

    onSubmit(): void {
        if (this.form.invalid) return;

        const formValue = this.form.value;
        const result = {
            title: formValue.title.trim(),
            status: formValue.status,
            priority: formValue.priority,
            deadline: formValue.deadline ? formatDateLocal(formValue.deadline) : null
        };

        this.dialogRef.close(result);
    }
}