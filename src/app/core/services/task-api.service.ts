import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap, retry, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Task, TaskCreate, TaskUpdate } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/tasks`;

  readonly loading = signal<boolean>(false);
  
  readonly error = signal<string | null>(null);

  getTasks(): Observable<Task[]> {
    this.loading.set(true);
    this.error.set(null);
    
    return this.http.get<Task[]>(this.apiUrl).pipe(
      retry(1),
      tap(() => this.loading.set(false)),
      catchError((err) => this.handleError(err))
    );
  }

  getTask(id: string): Observable<Task> {
    this.loading.set(true);
    this.error.set(null);
    
    return this.http.get<Task>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => this.handleError(err))
    );
  }

  createTask(task: TaskCreate): Observable<Task> {
    this.loading.set(true);
    this.error.set(null);
    
    const now = new Date().toISOString();
    const newTask = {
      ...task,
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now
    };
    
    return this.http.post<Task>(this.apiUrl, newTask).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => this.handleError(err))
    );
  }

  updateTask(id: string, task: TaskUpdate): Observable<Task> {
    this.loading.set(true);
    this.error.set(null);
    
    const updateData = {
      ...task,
      updated_at: new Date().toISOString()
    };
    
    return this.http.patch<Task>(`${this.apiUrl}/${id}`, updateData).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => this.handleError(err))
    );
  }

  deleteTask(id: string): Observable<void> {
    this.loading.set(true);
    this.error.set(null);
    
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => this.handleError(err))
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    this.loading.set(false);
    
    let errorMessage = 'Произошла неизвестная ошибка';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Ошибка: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 0:
          errorMessage = 'Не удалось подключиться к серверу. Проверьте интернет-соединение.';
          break;
        case 404:
          errorMessage = 'Задача не найдена';
          break;
        case 400:
          errorMessage = 'Неверные данные запроса';
          break;
        case 500:
          errorMessage = 'Внутренняя ошибка сервера';
          break;
        default:
          errorMessage = error.error?.detail || `Ошибка сервера: ${error.status}`;
      }
    }
    
    this.error.set(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
