import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageService, Message } from '../../services/message.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-global-message',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './global-message.component.html',
  styleUrls: ['./global-message.component.sass']
})
export class GlobalMessageComponent implements OnInit, OnDestroy {
  messages: Message[] = [];
  private subscription: Subscription = new Subscription();

  constructor(private messageService: MessageService) {}

  ngOnInit(): void {
    this.subscription = this.messageService.messages$.subscribe(messages => {
      this.messages = messages;
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  removeMessage(id: string): void {
    this.messageService.removeMessage(id);
  }

  getMessageClass(message: Message): string {
    return `message-${message.type}`;
  }
} 