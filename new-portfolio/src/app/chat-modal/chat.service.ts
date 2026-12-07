import { Injectable, signal } from '@angular/core';
import emailjs from '@emailjs/browser';
import { SITE_CONTACT_CONFIG } from '../shared/contact.config';

export interface ChatMessage {
  sender: 'studio' | 'user';
  name?: string;
  contact?: string;
  text: string;
  time: string;
}

const STORAGE_KEYS = {
  userName: 'violet_studio_user_name',
  userContact: 'violet_studio_user_contact',
} as const;

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private emailJsInitialized = false;

  readonly userName = signal<string>('');
  readonly userContact = signal<string>('');
  readonly currentMessage = signal<string>('');
  readonly isSending = signal<boolean>(false);
  readonly showValidationError = signal<boolean>(false);

  readonly whatsappUrl = SITE_CONTACT_CONFIG.messengers.whatsappUrl;
  readonly signalUrl = SITE_CONTACT_CONFIG.messengers.signalUrl;

  readonly messages = signal<ChatMessage[]>([
    {
      sender: 'studio',
      text: 'Привіт! Я на зв’язку. Залиш своє ім’я, імейл та напиши запитання нижче — або переходь одразу у WhatsApp чи Signal.',
      time: this.getCurrentTime(),
    },
  ]);

  initChat(): void {
    if (!this.emailJsInitialized) {
      emailjs.init(SITE_CONTACT_CONFIG.emailjs.publicKey);
      this.emailJsInitialized = true;
    }

    if (typeof localStorage === 'undefined') {
      return;
    }

    const savedName = localStorage.getItem(STORAGE_KEYS.userName);
    const savedContact = localStorage.getItem(STORAGE_KEYS.userContact);

    if (savedName) {
      this.userName.set(savedName);
    }
    if (savedContact) {
      this.userContact.set(savedContact);
    }
  }

  onFieldInput(): void {
    if (
      this.showValidationError() &&
      this.userName().trim() &&
      this.userContact().trim()
    ) {
      this.showValidationError.set(false);
    }
  }

  async sendMessage(onAfterUpdate?: () => void): Promise<void> {
    const name = this.userName().trim();
    const contact = this.userContact().trim();
    const text = this.currentMessage().trim();

    if (!text || this.isSending()) {
      return;
    }

    if (!name || !contact) {
      this.showValidationError.set(true);
      return;
    }

    this.showValidationError.set(false);
    this.isSending.set(true);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.userName, name);
      localStorage.setItem(STORAGE_KEYS.userContact, contact);
    }

    this.messages.update((prev) => [
      ...prev,
      {
        sender: 'user',
        name,
        contact,
        text,
        time: this.getCurrentTime(),
      },
    ]);

    this.currentMessage.set('');
    onAfterUpdate?.();

    const templateParams = {
      from_name: name,
      from_email: contact,
      message: text,
      to_email: SITE_CONTACT_CONFIG.emailjs.toEmail,
    };

    try {
      await emailjs.send(
        SITE_CONTACT_CONFIG.emailjs.serviceId,
        SITE_CONTACT_CONFIG.emailjs.templateId,
        templateParams
      );

      this.messages.update((prev) => [
        ...prev,
        {
          sender: 'studio',
          text: 'Дякую! Твоє повідомлення успішно надіслано мені на пошту. Скоро відповім!',
          time: this.getCurrentTime(),
        },
      ]);
    } catch (error) {
      console.error('EmailJS error:', error);

      this.messages.update((prev) => [
        ...prev,
        {
          sender: 'studio',
          text: 'Повідомлення додано в чат, але сталася помилка при відправці на пошту. Можеш написати мені у WhatsApp чи Signal нижче!',
          time: this.getCurrentTime(),
        },
      ]);
    } finally {
      this.isSending.set(false);
      onAfterUpdate?.();
    }
  }

  private getCurrentTime(): string {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}