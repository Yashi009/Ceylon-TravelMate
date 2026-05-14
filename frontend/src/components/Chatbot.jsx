
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Chatbot.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleSend = async () => {
    if (input.trim()) {
      const newMessages = [...messages, { text: input, sender: 'user', timestamp: new Date() }];
      setMessages(newMessages);
      setInput('');
      setIsLoading(true);

      try {
        const response = await axios.post('/api/chat', { messages: newMessages });
        const botMessage = response.data.reply;
        setMessages([...newMessages, { text: botMessage, sender: 'bot', timestamp: new Date() }]);
      } catch (error) {
        console.error('Error fetching response:', error);
        const errorMsg = error.response?.data?.error || 'Sorry, something went wrong.';
        setMessages([
          ...newMessages,
          { text: errorMsg, sender: 'bot', timestamp: new Date() },
        ]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const handleQuickSuggestion = (suggestion) => {
    setInput(suggestion);
    handleSend();
  };

  const suggestions = [
    "Best places to visit in Sri Lanka",
    "Plan a 5 day trip",
    "Honeymoon destinations",
    "Budget travel packages",
    "Adventure trips",
  ];

  return (
    <div className={`chatbot-container ${isOpen ? 'open' : ''}`}>
      <div className="chat-icon" onClick={toggleChat}>
        <div className="icon-inner-container">
          <img src="/images/Ai.png" alt="AI Assist" className="icon-img" />
        </div>
      </div>
      
      <div className="chat-window">
        <div className="chat-header">
          <div className="header-left">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 3L14.5 9L21 11.5L14.5 14L12 21L9.5 14L3 11.5L9.5 9L12 3Z" fill="#10B981" />
            </svg>
            <span>AI Assist</span>
          </div>
          <button className="close-btn" onClick={toggleChat}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="chat-body">
          {messages.length === 0 ? (
            <div className="welcome-section">
              <div className="orb-container">
                <div className="orb-glow"></div>
                <img src="/images/Ai.png" alt="AI" className="ai-orb" />
              </div>
              <p className="welcome-text">What do you want to know about your Sri Lanka trip?</p>
              
              <div className="suggestions-list">
                {suggestions.map((suggestion, index) => (
                  <button 
                    key={index} 
                    className="suggestion-btn"
                    onClick={() => handleQuickSuggestion(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
                <span style={{ fontSize: '13px', color: '#9ca3af', cursor: 'pointer', marginRight: '10px' }}>Show more</span>
              </div>
            </div>
          ) : (
            <div className="messages-container" style={{ paddingTop: '20px' }}>
              {messages.map((msg, index) => (
                <div key={index} className={`chat-message ${msg.sender === 'user' ? 'user' : 'bot'}`}>
                  <div className="message-content">
                    <div className="message-text">{msg.text}</div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="chat-message bot">
                  <div className="message-content" style={{ padding: '12px 20px', background: '#f9fafb' }}>
                    <div className="typing-indicator" style={{ border: 'none', background: 'transparent', padding: 0 }}>
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="chat-footer">
          <div className="input-container">
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything..."
            />
            <div className="input-actions">
              <button className="topics-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 3L14.5 9L21 11.5L14.5 14L12 21L9.5 14L3 11.5L9.5 9L12 3Z" fill="#10B981" />
                </svg>
                Topics
              </button>
              <button 
                className={`send-btn ${input.trim() ? 'active' : ''}`} 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
              >
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
