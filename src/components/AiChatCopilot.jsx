import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  RefreshCw,
  Sliders,
  Check,
  Zap,
  Bot,
  User,
  Info,
} from 'lucide-react';
import { modifyVexCode, extractChannelParams, detectSolverContext } from '../services/llmEngine';

export function AiChatCopilot({
  currentCode,
  onCodeUpdated,
  snippet,
  onUpdatePush,
  isPushing,
}) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'AI Copilot ready. Prompt me to modify your current VEX code (e.g. "apply color to fracture line", "add speed slider", "animate over time").',
      parms: [],
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [updatedParms, setUpdatedParms] = useState([]);
  const [pushFeedback, setPushFeedback] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickPrompts = [
    'Apply color to fracture line (@Cd)',
    'Animate over time with speed slider',
    'Add noise turbulence & jitter',
    'Taper thickness toward tips (@width)',
    'Expose spare parameters for all values',
  ];

  const activeSolver = detectSolverContext('', currentCode || snippet?.code || '');
  const targetNodeLabel =
    activeSolver.solver === 'POP'
      ? 'popwrangle1 (POP Net)'
      : activeSolver.solver === 'PYRO'
      ? 'volumewrangle1 (Pyro)'
      : activeSolver.solver === 'VELLUM'
      ? 'vellumconstraintwrangle1'
      : 'attribwrangle1';

  const handleSendMessage = async (textToSend) => {
    const prompt = (textToSend || inputPrompt).trim();
    if (!prompt || isProcessing) return;

    const newMessages = [...messages, { role: 'user', text: prompt }];
    setMessages(newMessages);
    setInputPrompt('');
    setIsProcessing(true);
    setPushFeedback(null);

    try {
      const codeToModify = currentCode || snippet?.code || '';
      const liveSolver = detectSolverContext(prompt, codeToModify);

      const res = await modifyVexCode({
        currentCode: codeToModify,
        userPrompt: prompt,
        context: liveSolver.context || snippet?.context || 'SOPs',
        title: snippet?.title || 'VEX Recipe',
      });

      onCodeUpdated(res.updatedCode);
      setUpdatedParms(res.addedParms || []);

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.explanation,
          parms: res.addedParms || [],
        },
      ]);
    } catch (err) {
      console.error('AI Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Encountered an issue modifying the code. Please try again.',
          parms: [],
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTriggerUpdatePush = async () => {
    if (!onUpdatePush) return;
    setPushFeedback('pushing');
    try {
      const res = await onUpdatePush();
      if (res?.success) {
        setPushFeedback('success');
      } else {
        setPushFeedback('fallback');
      }
    } catch {
      setPushFeedback('error');
    }
    setTimeout(() => setPushFeedback(null), 3500);
  };

  return (
    <div
      style={{
        flex: 1,
        height: '100%',
        minHeight: 140,
        backgroundColor: '#070707',
        border: '1px solid rgba(250, 181, 13, 0.28)',
        borderRadius: 14,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.6)',
      }}
    >
      {/* 1. Header */}
      <div
        style={{
          height: 38,
          backgroundColor: '#0c0c0c',
          borderBottom: '1px solid rgba(250, 181, 13, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Sparkles style={{ width: 14, height: 14, color: '#fab50d' }} />
          <span style={{ fontSize: 12, fontWeight: 800, color: '#f3f4f6', letterSpacing: 0.3 }}>
            AI Copilot — Code Modifier & Live Iteration
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              fontSize: 10,
              padding: '2px 8px',
              borderRadius: 4,
              backgroundColor: '#141414',
              color: '#fab50d',
              border: '1px solid rgba(250, 181, 13, 0.3)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Target: {targetNodeLabel}
          </span>
        </div>
      </div>

      {/* 2. Chat Messages Log (Flexible height) */}
      <div
        style={{
          flex: 1,
          minHeight: 65,
          overflowY: 'auto',
          padding: '10px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          backgroundColor: '#030303',
        }}
      >
        {messages.map((m, idx) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: isUser ? 'flex-end' : 'flex-start',
                alignItems: 'flex-start',
                gap: 8,
              }}
            >
              {!isUser && (
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 4,
                    backgroundColor: '#181818',
                    border: '1px solid rgba(250, 181, 13, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  <Bot style={{ width: 12, height: 12, color: '#fab50d' }} />
                </div>
              )}

              <div
                style={{
                  maxWidth: '85%',
                  padding: '7px 12px',
                  borderRadius: 8,
                  backgroundColor: isUser ? '#1a1607' : '#0c0c0c',
                  border: isUser ? '1px solid rgba(250, 181, 13, 0.4)' : '1px solid #1c1c1c',
                  color: isUser ? '#fab50d' : '#e5e7eb',
                  fontSize: 11,
                  lineHeight: 1.4,
                }}
              >
                <div>{m.text}</div>
                {m.parms && m.parms.length > 0 && (
                  <div style={{ marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    <span style={{ fontSize: 9.5, color: '#888', fontFamily: 'var(--font-mono)' }}>Spare Parms:</span>
                    {m.parms.map((p) => (
                      <span
                        key={p}
                        style={{
                          fontSize: 9.5,
                          padding: '1px 5px',
                          borderRadius: 3,
                          backgroundColor: '#161616',
                          color: '#4ade80',
                          border: '1px solid rgba(34, 197, 94, 0.3)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {isProcessing && (
          <div style={{ fontSize: 11, color: '#fab50d', display: 'flex', alignItems: 'center', gap: 6 }}>
            <RefreshCw style={{ width: 12, height: 12, animation: 'spin 1s linear infinite' }} />
            <span>AI Copilot modifying VEX code and calculating spare parameters...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 3. Quick Suggestion Chips */}
      <div
        style={{
          padding: '6px 12px',
          backgroundColor: '#080808',
          borderTop: '1px solid #141414',
          borderBottom: '1px solid #141414',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          overflowX: 'auto',
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: 10, color: '#666', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
          Quick:
        </span>
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(qp)}
            disabled={isProcessing}
            style={{
              padding: '2px 8px',
              borderRadius: 9999,
              backgroundColor: '#111111',
              border: '1px solid #222222',
              color: '#ccc',
              fontSize: 10,
              cursor: isProcessing ? 'wait' : 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#fab50d';
              e.currentTarget.style.color = '#fab50d';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#222222';
              e.currentTarget.style.color = '#ccc';
            }}
          >
            + {qp}
          </button>
        ))}
      </div>

      {/* 4. Input Row & Action Buttons */}
      <div
        style={{
          padding: '8px 12px',
          backgroundColor: '#0c0c0c',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <input
          type="text"
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          placeholder="Ask AI to modify code (e.g. apply color to fracture line, add speed slider)..."
          style={{
            flex: 1,
            backgroundColor: '#020202',
            border: '1px solid rgba(250, 181, 13, 0.35)',
            borderRadius: 6,
            padding: '7px 12px',
            fontSize: 11.5,
            color: '#ffffff',
            outline: 'none',
            fontFamily: 'var(--font-sans)',
          }}
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={isProcessing || !inputPrompt.trim()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '7px 12px',
            borderRadius: 6,
            backgroundColor: isProcessing || !inputPrompt.trim() ? '#1a1a1a' : '#141414',
            border: '1px solid rgba(250, 181, 13, 0.4)',
            color: isProcessing || !inputPrompt.trim() ? '#555' : '#fab50d',
            fontSize: 11,
            fontWeight: 800,
            cursor: isProcessing || !inputPrompt.trim() ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          <Send style={{ width: 12, height: 12 }} />
          <span>Modify</span>
        </button>

        <button
          onClick={handleTriggerUpdatePush}
          disabled={isPushing}
          className="btn-gold-gradient"
          title="Update active Wrangle in Houdini & regenerate spare parameters"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '7px 14px',
            borderRadius: 6,
            fontSize: 11,
            fontWeight: 900,
            cursor: isPushing ? 'wait' : 'pointer',
            whiteSpace: 'nowrap',
            boxShadow: '0 0 12px rgba(250, 181, 13, 0.25)',
          }}
        >
          <Zap style={{ width: 12, height: 12 }} />
          <span>{isPushing ? 'Syncing...' : 'UPDATE PUSH'}</span>
        </button>
      </div>

      {/* Push Feedback Notification */}
      {pushFeedback === 'success' && (
        <div
          style={{
            padding: '5px 12px',
            backgroundColor: '#0c2214',
            color: '#4ade80',
            fontSize: 10.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            borderTop: '1px solid #22c55e',
          }}
        >
          <Check style={{ width: 12, height: 12 }} />
          <span>Updated VEX snippet and created spare parameters in Houdini!</span>
        </div>
      )}

      {pushFeedback === 'fallback' && (
        <div
          style={{
            padding: '5px 12px',
            backgroundColor: '#1c1507',
            color: '#fab50d',
            fontSize: 10.5,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            borderTop: '1px solid #fab50d',
          }}
        >
          <Info style={{ width: 12, height: 12 }} />
          <span>Updated code copied to Clipboard (Houdini bridge offline).</span>
        </div>
      )}
    </div>
  );
}
export default AiChatCopilot;
