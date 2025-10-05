// chatbot.service.ts
import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export interface Message {
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

export interface ChatResponse {
  success: boolean;
  reply: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private API_URL = 'http://localhost:3000/chat';
  private conversationHistory: Array<{ role: string; content: string }> = [];

  constructor() {}

  sendMessage(message: string): Observable<ChatResponse> {
    return new Observable(observer => {
      // Add to history
      this.conversationHistory.push({
        role: 'user',
        content: message
      });

      // Create XMLHttpRequest
      const xhr = new XMLHttpRequest();
      xhr.open('POST', this.API_URL, true);
      xhr.setRequestHeader('Content-Type', 'application/json');

      xhr.onload = () => {
        if (xhr.status === 200) {
          try {
            const response: ChatResponse = JSON.parse(xhr.responseText);
            
            // Add bot response to history
            this.conversationHistory.push({
              role: 'bot',
              content: response.reply
            });

            observer.next(response);
            observer.complete();
          } catch (error) {
            observer.error(new Error('Failed to parse response'));
          }
        } else {
          observer.error(new Error(`Server error: ${xhr.status}`));
        }
      };

      xhr.onerror = () => {
        observer.error(new Error('Network error occurred'));
      };

      xhr.ontimeout = () => {
        observer.error(new Error('Request timed out'));
      };

      // Send request with history (excluding current message)
      xhr.send(JSON.stringify({
        message: message,
        history: this.conversationHistory.slice(0, -1)
      }));
    });
  }

  clearHistory(): void {
    this.conversationHistory = [];
  }

  getHistory(): Array<{ role: string; content: string }> {
    return [...this.conversationHistory];
  }
}