import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Message {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number; // in milliseconds, undefined means manual close only
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private messagesSubject = new BehaviorSubject<Message[]>([]);
  public messages$: Observable<Message[]> = this.messagesSubject.asObservable();

  constructor() {}

  showMessage(text: string, type: 'success' | 'error' | 'info' | 'warning' = 'info', duration?: number): string {
    // Prevent duplicate messages (same text and type)
    const currentMessages = this.messagesSubject.value;
    if (currentMessages.some(msg => msg.text === text && msg.type === type)) {
      return '';
    }
    const id = this.generateId();
    const message: Message = {
      id,
      text,
      type,
      duration
    };
    this.messagesSubject.next([...currentMessages, message]);
    // Auto-remove if duration is specified
    if (duration && duration > 0) {
      setTimeout(() => {
        this.removeMessage(id);
      }, duration);
    }
    return id;
  }

  success(text: string, duration?: number): string {
    return this.showMessage(text, 'success', duration);
  }

  error(text: string, duration?: number): string {
    return this.showMessage(text, 'error', duration);
  }

  info(text: string, duration?: number): string {
    return this.showMessage(text, 'info', duration);
  }

  warning(text: string, duration?: number): string {
    return this.showMessage(text, 'warning', duration);
  }

  removeMessage(id: string): void {
    const currentMessages = this.messagesSubject.value;
    this.messagesSubject.next(currentMessages.filter(msg => msg.id !== id));
  }

  clearAll(): void {
    this.messagesSubject.next([]);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
} 