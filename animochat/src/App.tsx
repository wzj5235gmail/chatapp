import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { characters } from './data/characters';
import type { Character } from './data/characters';

interface Message {
  sender: 'ai' | 'user';
  text: string;
}

const App: React.FC = () => {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSelectCharacter = (char: Character) => {
    setSelectedCharacter(char);
    setMessages([{ sender: 'ai', text: char.firstMessage }]);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !selectedCharacter) return;

    const userMsg: Message = { sender: 'user', text: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: inputValue, character: selectedCharacter })
      });

      if (!response.ok) throw new Error('网络请求失败');
      
      const data = await response.json();
      setMessages(prev => [...prev, { sender: 'ai', text: data.reply }]);

      // 智能播放：优先使用高清 Base64，否则使用备用 URL
      let audioSource = data.audioBase64 || data.audioUrl;
      
      if (audioSource) {
        const audio = new Audio(audioSource);
        audio.play().catch(e => {
          console.warn('播放被拦截，需要用户交互:', e);
        });
      }
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, { sender: 'ai', text: '抱歉，后端连接出了一点小问题... (哼，才、才不是因为你呢！)' }]);
    } finally {
      setIsTyping(false);
    }
  };

  // 移除旧的 speak 函数
  /* const speak = ... */

  if (!selectedCharacter) {
    return (
      <div className="app-container">
        <div style={{ padding: '30px 20px', textAlign: 'center' }}>
          <h1 style={{ color: 'var(--primary)', marginBottom: '10px' }}>心动次元</h1>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>选择你的二次元羁绊，开启跨次元对话</p>
        </div>
        <div className="character-list">
          {characters.map(char => (
            <div key={char.id} className="character-card" onClick={() => handleSelectCharacter(char)}>
              <img src={char.avatar} alt={char.name} />
              <div className="card-info">
                <h3>{char.name} <span className="tag">{char.tag}</span></h3>
                <p style={{ fontSize: '0.85rem', color: '#666' }}>{char.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="chat-header">
        <button className="back-btn" onClick={() => setSelectedCharacter(null)}>←</button>
        <div style={{ marginLeft: '10px' }}>
          <div style={{ fontWeight: 'bold' }}>{selectedCharacter.name}</div>
          <div style={{ fontSize: '0.7rem', color: '#4caf50' }}>● 在线中</div>
        </div>
      </div>

      <div className="avatar-display">
        <img src={selectedCharacter.expressions.default} alt={selectedCharacter.name} />
      </div>

      <div className="chat-content">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
        {isTyping && (
          <div className="message ai" style={{ fontStyle: 'italic', opacity: 0.7 }}>
            打字中...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="chat-input-area">
        <input 
          type="text" 
          placeholder="输入消息..." 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
        />
        <button className="send-btn" onClick={handleSendMessage}>发送</button>
      </div>
    </div>
  );
};

export default App;
