import {
  Component,
  EventEmitter,
  Output,
  ViewChild,
  ElementRef,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from './chat.service';

export type { ChatMessage } from './chat.service';

@Component({
  selector: 'app-chat-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-modal.component.html',
  styleUrls: [
    './chat-modal.component.css',
    './chat-modal-mobile.css',
  ],
})
export class ChatModalComponent implements OnInit {
  @Output() close = new EventEmitter<void>();
  @ViewChild('scrollContainer') private scrollContainer?: ElementRef<HTMLElement>;

  readonly chatService = inject(ChatService);

  ngOnInit(): void {
    this.chatService.initChat();
  }

  onClose(): void {
    this.close.emit();
  }

  onSend(): void {
    void this.chatService.sendMessage(() => this.scrollToBottom());
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      try {
        const el = this.scrollContainer?.nativeElement;
        if (el) {
          el.scrollTop = el.scrollHeight;
        }
      } catch {}
    }, 100);
  }
}