import { Injectable, OnDestroy } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { SyncMessage } from '../models/task.model';

@Injectable({
    providedIn: 'root'
})
export class CrossTabSyncService implements OnDestroy {
    private readonly channel: BroadcastChannel | null;
    private readonly tabId: string;
    private readonly messageSubject = new Subject<SyncMessage>();
    private lastProcessedTimestamp = 0;

    readonly messages$: Observable<SyncMessage> = this.messageSubject.asObservable();

    constructor() {
        this.tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Инициализируем BroadcastChannel если он поддерживается браузером
        if (typeof BroadcastChannel !== 'undefined') {
            this.channel = new BroadcastChannel('task_sync_channel');
            this.channel.onmessage = (event: MessageEvent<SyncMessage>) => {
                this.handleMessage(event.data);
            };
        } else {
            this.channel = null;
            console.warn('BroadcastChannel is not supported in this browser');
        }
    }

    ngOnDestroy(): void {
        this.channel?.close();
        this.messageSubject.complete();
    }

    broadcast(message: Omit<SyncMessage, 'timestamp' | 'tabId'>): void {
        if (!this.channel) return;

        const fullMessage: SyncMessage = {
            ...message,
            timestamp: Date.now(),
            tabId: this.tabId
        };

        this.channel.postMessage(fullMessage);
    }

    getTabId(): string {
        return this.tabId;
    }

    private handleMessage(message: SyncMessage): void {
        // Игнорим сообщения от этой же вкладки
        if (message.tabId === this.tabId) return;

        // Избегаем дублирования сообщения
        if (message.timestamp <= this.lastProcessedTimestamp) return;
        this.lastProcessedTimestamp = message.timestamp;

        // Отправляем подписчикам
        this.messageSubject.next(message);
    }
}
