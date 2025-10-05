// chatbot.component.ts - Updated for widget mode
import { Component, Input, OnInit } from '@angular/core';
import { ChatbotService, Message } from '../chatbot.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.html',
  styleUrls: ['./chatbot.css'],
  imports: [FormsModule, CommonModule]
})
export class ChatbotComponent implements OnInit {
  messages: Message[] = [];
  userMessage: string = '';
  isLoading: boolean = false;
  isOpen: boolean = false;
  isDarkMode: boolean = true; // Add dark mode state (default: dark)



  constructor(private chatbotService: ChatbotService) {}

  ngOnInit(): void {
    this.addBotMessage('Hello! I\'m your new assistant. How can I help you today?');
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
  }

  sendMessage(): void {
    const message = this.userMessage.trim();
    if (!message || this.isLoading) return;

    this.addUserMessage(message);
    this.userMessage = '';
    this.isLoading = true;

    this.chatbotService.sendMessage(message).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.addBotMessage(response.reply);
      },
      error: (error) => {
        this.isLoading = false;
        this.addBotMessage(`Error: ${error.message}`);
        console.error('Chat error:', error);
      }
    });
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  clearChat(): void {
    this.messages = [];
    this.chatbotService.clearHistory();
    this.addBotMessage('Chat cleared. How can I help you?');
  }

  private addUserMessage(content: string): void {
    this.messages.push({
      role: 'user',
      content: content,
      timestamp: new Date()
    });
    this.scrollToBottom();
  }

  private addBotMessage(content: string): void {
    this.messages.push({
      role: 'bot',
      content: content,
      timestamp: new Date()
    });
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const chatContainer = document.querySelector('.chat-messages');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 100);
  }
}