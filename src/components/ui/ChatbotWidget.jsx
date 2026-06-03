import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Mic, Bot, Minimize2 } from 'lucide-react';
import { chatbotResponse } from '../../utils/aiEngine';
import { useLang } from '../../context/LanguageContext';

const welcomeMsg = {
  id: 0,
  role: 'bot',
  text: '**Namaste! 🙏 I\'m Nyaya AI**\n\nYour intelligent legal assistant. Ask me anything about Indian laws, your rights, court procedures, or any legal situation!\n\n*Type your question or speak using the mic button.*'
};

function renderMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
}

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([welcomeMsg]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const messagesEndRef = useRef(null);
  const { t } = useLang();
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), role: 'user', text };
    // Snapshot the conversation so far as {role, content} history for context.
    const history = messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text,
    }));
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const response = chatbotResponse(text, history);
      setTyping(false);
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'bot', text: response }]);
    }, 1200 + Math.random() * 600);
  };

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice not supported in this browser. Please use Chrome.');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setListening(false);
      sendMessage(transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
    setListening(true);
    recognitionRef.current = recognition;
  };

  const quickQueries = ['How to file FIR?', 'My rights if arrested', 'Free legal aid', 'BNS vs IPC'];

  return (
    <>
      {/* FAB */}
      <button
        id="chatbot-fab"
        className="chatbot-fab"
        onClick={() => setOpen(!open)}
        title={t('askNyaya')}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="chatbot-window" id="chatbot-window">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-avatar">
              <Bot size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Nyaya AI</div>
              <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>⚖️ Legal Intelligence Assistant</div>
            </div>
            <button className="btn btn-ghost btn-icon" style={{ color: 'white' }} onClick={() => setOpen(false)}>
              <Minimize2 size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`chat-msg ${msg.role}`}>
                <div
                  className="chat-bubble"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.text) }}
                />
              </div>
            ))}
            {typing && (
              <div className="chat-msg bot">
                <div className="chat-bubble">
                  <div className="typing-dots">
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Queries */}
          {messages.length <= 1 && (
            <div style={{ padding: '0 0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {quickQueries.map(q => (
                <button key={q} className="tag" style={{ fontSize: '0.7rem' }} onClick={() => sendMessage(q)}>{q}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="chatbot-input">
            <input
              id="chatbot-input"
              className="form-input"
              style={{ flex: 1 }}
              placeholder={listening ? t('listening') : t('typeMessage')}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
            />
            <button
              id="chatbot-voice-btn"
              className={`btn btn-ghost btn-icon ${listening ? 'text-danger' : ''}`}
              onClick={startVoice}
              title="Voice Input"
            >
              <Mic size={18} style={{ color: listening ? 'var(--color-danger)' : undefined }} />
            </button>
            <button
              id="chatbot-send-btn"
              className="btn btn-primary btn-icon"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() && !listening}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
