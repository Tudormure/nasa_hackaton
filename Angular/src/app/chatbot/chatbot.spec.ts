// chatbot.component.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatbotComponent } from './chatbot.ts'; 
import { ChatbotService } from '../chatbot.service.js';
import { of, throwError } from 'rxjs';

describe('ChatbotComponent', () => {
  let component: ChatbotComponent;
  let fixture: ComponentFixture<ChatbotComponent>;
  let chatbotService: jasmine.SpyObj<ChatbotService>;

  beforeEach(async () => {
    const chatbotServiceSpy = jasmine.createSpyObj('ChatbotService', [
      'sendMessage',
      'clearHistory',
      'getHistory'
    ]);

    await TestBed.configureTestingModule({
      imports: [ChatbotComponent], // Import the standalone component
      providers: [
        { provide: ChatbotService, useValue: chatbotServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatbotComponent);
    component = fixture.componentInstance;
    chatbotService = TestBed.inject(ChatbotService) as jasmine.SpyObj<ChatbotService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add welcome message on init', () => {
    fixture.detectChanges(); // triggers ngOnInit
    
    expect(component.messages.length).toBe(1);
    expect(component.messages[0].role).toBe('bot');
    expect(component.messages[0].content).toContain('Hello');
  });

  it('should send message successfully', () => {
    const mockResponse = { success: true, reply: 'Test reply', timestamp: new Date().toISOString() };
    chatbotService.sendMessage.and.returnValue(of(mockResponse));
    
    component.userMessage = 'Test message';
    component.sendMessage();
    
    expect(component.messages.length).toBe(2); // user message + bot reply
    expect(component.messages[0].role).toBe('user');
    expect(component.messages[0].content).toBe('Test message');
    expect(component.isLoading).toBe(false);
  });

  it('should handle error when sending message', () => {
    const mockError = new Error('Network error');
    chatbotService.sendMessage.and.returnValue(throwError(() => mockError));
    
    component.userMessage = 'Test message';
    component.sendMessage();
    
    expect(component.isLoading).toBe(false);
    expect(component.messages[component.messages.length - 1].content).toContain('Error');
  });

  it('should not send empty message', () => {
    component.userMessage = '   ';
    const initialLength = component.messages.length;
    
    component.sendMessage();
    
    expect(component.messages.length).toBe(initialLength);
    expect(chatbotService.sendMessage).not.toHaveBeenCalled();
  });

  it('should clear chat and history', () => {
    component.messages = [
      { role: 'user', content: 'Test', timestamp: new Date() },
      { role: 'bot', content: 'Response', timestamp: new Date() }
    ];
    
    component.clearChat();
    
    expect(chatbotService.clearHistory).toHaveBeenCalled();
    expect(component.messages.length).toBe(1); // Only welcome message
    expect(component.messages[0].content).toContain('Chat cleared');
  });

  it('should trigger sendMessage on Enter key', () => {
    spyOn(component, 'sendMessage');
    const event = new KeyboardEvent('keypress', { key: 'Enter' });
    
    component.onKeyPress(event);
    
    expect(component.sendMessage).toHaveBeenCalled();
  });

  it('should not trigger sendMessage on Enter + Shift', () => {
    spyOn(component, 'sendMessage');
    const event = new KeyboardEvent('keypress', { key: 'Enter', shiftKey: true });
    
    component.onKeyPress(event);
    
    expect(component.sendMessage).not.toHaveBeenCalled();
  });
});