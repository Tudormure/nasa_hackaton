// chatbot.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { ChatbotService } from './chatbot.service';

describe('ChatbotService', () => {
  let service: ChatbotService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChatbotService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with empty conversation history', () => {
    expect(service.getHistory().length).toBe(0);
  });

  it('should clear conversation history', () => {
    // Add some mock history
    service['conversationHistory'] = [
      { role: 'user', content: 'Hello' },
      { role: 'bot', content: 'Hi there!' }
    ];
    
    service.clearHistory();
    
    expect(service.getHistory().length).toBe(0);
  });

  it('should return a copy of conversation history', () => {
    const history = service.getHistory();
    history.push({ role: 'user', content: 'test' });
    
    // Original should not be modified
    expect(service.getHistory().length).toBe(0);
  });
});