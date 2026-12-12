import { useEffect, useRef, useState } from 'react';
import './ChatPopup.css';
import imgX from '../../assets/customize-drink/x-square.svg';
import { useLanguage } from '../../hooks/LanguageContext.jsx';
import { generateChatbotResponse } from '../../api.js';

// Browser speech-to-text (Web Speech API). Chrome, Edge and Safari have it; Firefox doesn't, so the mic button is hidden there.
const SpeechRecognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined;

// Chat popup for the kiosk: shows the conversation as message bubbles, with a text entry and submit button.
export default function ChatPopup({ closeChat }) {
  const { lang, t } = useLanguage();
  const [input, setInput] = useState('');
  // Each message is { role: 'user' | 'bot', text } or { role: 'bot', error: true } for a failed reply.
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const threadRef = useRef(null);
  const recognitionRef = useRef(null); // The active SpeechRecognition session, if any
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState(false); // Mic permission denied or speech service unavailable

  // Keep the newest message in view.
  useEffect(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [messages, loading]);

  // If the popup closes while listening, stop the mic without sending anything.
  useEffect(() => () => recognitionRef.current?.abort(), []);

  async function sendMessage(rawText) {
    const text = rawText.trim();
    if (!text || loading) return;
    setInput(''); // Clear the input field immediately for better UX

    // Earlier successful messages give the model context for follow-up questions.
    const history = messages.filter((m) => !m.error).map(({ role, text }) => ({ role, text }));
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setLoading(true);
    try {
      // The backend answers in the kiosk's current language, so the reply needs no translating here.
      const reply = await generateChatbotResponse(text, lang, history);
      setMessages((prev) => [...prev, { role: 'bot', text: reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'bot', error: true }]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  // Tap to start listening; the question shows in the text box as it's spoken.
  // Listening only stops when the mic is tapped again, which sends what was heard.
  function toggleListening() {
    if (isListening) {
      recognitionRef.current.stopRequested = true;
      recognitionRef.current.stop(); // onend below sends the transcript
      return;
    }
    if (loading) return;
    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'es' ? 'es-US' : 'en-US'; // listen in the kiosk's current language
    recognition.interimResults = true; // update the text box while the customer is still speaking
    recognition.continuous = true; // keep listening through pauses
    recognition.stopRequested = false;
    // The browser still ends sessions on its own (long silence, ~1 min limit), so onend restarts it until the
    // customer taps stop. Each session's results start fresh, so text from earlier sessions is kept here.
    let earlier = '';
    let current = '';
    let failed = false;
    recognition.onresult = (e) => {
      current = Array.from(e.results, (r) => r[0].transcript).join('');
      setInput(`${earlier} ${current}`.trim());
    };
    recognition.onerror = (e) => {
      if (e.error === 'no-speech') return; // just silence; onend restarts listening
      // "aborted" means the popup closed; anything else means the mic or speech service failed.
      if (e.error !== 'aborted') setMicError(true);
      failed = true;
    };
    recognition.onend = () => {
      earlier = `${earlier} ${current}`.trim();
      current = '';
      if (!failed && !recognition.stopRequested) {
        recognition.start(); // the browser stopped on its own; keep listening
        return;
      }
      setIsListening(false);
      recognitionRef.current = null;
      if (!failed) sendMessage(earlier);
    };

    setMicError(false);
    setInput('');
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }

  return (
    <div className="chat-popup" role="main" tabIndex={-1}>
      <button type="button" onClick={closeChat} className="chat-close" aria-label={t("Close")}>
        <img src={imgX} alt="" />
      </button>
      <h2 id="chat-title" className="chat-title" aria-hidden="true">{t('Ask Us Anything')}</h2>

      <div className="chat-thread" role="log" aria-label={t("Chatbot Conversation")} tabIndex={0} ref={threadRef} >
        {/* Fixed UI text is translated at render time so it picks up translations as they load. */}
        <div id="chat-greeting" className="chat-msg chat-msg-bot">{t('Hi! Ask me anything about our menu.')}</div>
        {messages.map((m, i) => (
          <div key={i} className={`chat-msg chat-msg-${m.role}`}>
            {m.error ? t('Sorry, something went wrong. Please try again.') : m.text}
          </div>
        ))}
        {loading && <div className="chat-msg chat-msg-bot chat-msg-typing">{t('Thinking...')}</div>}
        {micError && (
          <div className="chat-msg chat-msg-bot chat-msg-typing">
            {t("Couldn't use the microphone. Please type your question instead.")}
          </div>
        )}
      </div>

      <form className="chat-form" onSubmit={handleSubmit} aria-label={t("Ask a question")}>
        <input
          type="text"
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isListening ? t('Listening...') : t('Type your question...')}
          readOnly={isListening}
          autoFocus
        />
        {SpeechRecognition && (
          <button
            type="button"
            className={`chat-mic${isListening ? ' chat-mic-on' : ''}`}
            onClick={toggleListening}
            disabled={loading && !isListening}
            // aria-pressed={isListening}
            aria-label={isListening ? t('Stop and send') : t('Ask with your voice')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" />
            </svg>
          </button>
        )}
        <button type="submit" className="chat-submit" disabled={loading || isListening || !input.trim()}>
          {t('Submit')}
        </button>
      </form>
    </div>
  );
}
