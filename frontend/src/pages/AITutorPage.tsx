import React, { useState, useRef, useEffect } from 'react';
import {
  Bot, Send, Sparkles, User, RefreshCw, BookOpen,
  ArrowRight, ShieldCheck, ChevronRight, History
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AIChatMessage } from '../types';
import { LanguageToggle } from '../components/LanguageToggle';

export const AITutorPage: React.FC = () => {
  const { language } = useLanguage();
  const { user } = useAuth();

  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      role: 'assistant',
      content: language === 'ta'
        ? 'வணக்கம்! நான் உங்கள் TNPSC Group 4 AI ஆசிரியர். பொதுத்தமிழ் இலக்கணம், திருக்குறள், இந்திய அரசியலமைப்பு, தமிழ்நாடு நிர்வாகம் மற்றும் கணிதக் குறுக்குவழிகள் குறித்து எந்த சந்தேகமும் கேட்கலாம்!'
        : 'Hello! I am your TNPSC Group 4 AI Tutor. Ask me any doubts on General Tamil Grammar, Thirukkural, Indian Constitution, TN Administration, or Aptitude shortcuts!',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const samplePrompts = [
    { text: 'வேர்ச்சொல்லைக் கண்டறிவதற்கான எளிய விதிகள் யாவை?', category: 'Tamil Grammar' },
    { text: 'இந்திய அரசியலமைப்பு சரத்து 32 (நீதிப்பேராணைகள்) விளக்கம்', category: 'Indian Polity' },
    { text: 'நேரமும் வேலையும் (Time & Work) குறுக்குவழி சூத்திரங்கள்', category: 'Aptitude' },
    { text: 'கீழடி அகழாய்வு மற்றும் வைகை நாகரிகம் முக்கிய குறிப்புகள்', category: 'History & Culture' },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load conversation history on mount
  const loadHistory = async () => {
    try {
      const res = await api.getAIConversationHistory();
      if (res.messages && res.messages.length > 0) {
        const histMsgs: AIChatMessage[] = res.messages.map((m: any) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        }));
        setMessages(prev => [...histMsgs, ...prev]);
        setShowHistory(true);
      }
    } catch {
      // Silently fail — history is optional
    }
  };

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg: AIChatMessage = {
      role: 'user',
      content: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const historyPayload = messages.map((m) => ({ role: m.role, content: m.content }));
      const res = await api.chatWithAI(textToSend, language, historyPayload);

      const aiMsg: AIChatMessage = {
        role: 'assistant',
        content: res.reply,
        retrieved_sources: res.retrieved_sources,
        suggested_followups: res.suggested_followups,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an issue retrieving the answer. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 pb-8 sm:pb-12">
      {/* Header Banner */}
      <div className="bg-white p-4 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs shrink-0">
            <Bot className="w-5 h-5 sm:w-6 sm:h-6 text-teal-400" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight">
                AI TNPSC Study Mentor
              </h1>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200/70">
                RAG Powered
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Bilingual doubt solver with Samacheer Kalvi verified references
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <LanguageToggle variant="navbar" />
          <button
            onClick={loadHistory}
            className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium transition px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
            title="Load conversation history"
          >
            <History className="w-4 h-4" />
            <span>{language === 'ta' ? 'வரலாறு' : 'History'}</span>
          </button>
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 font-medium">
            <ShieldCheck className="w-4 h-4 text-secondary" />
            <span>{language === 'ta' ? 'அங்கீகரிக்கப்பட்ட பாடக் குறிப்புகள்' : 'Verified Syllabus Context'}</span>
          </div>
        </div>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p.text)}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap flex items-center gap-1.5 shadow-2xs transition shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>{p.text}</span>
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-subtle flex flex-col h-[calc(100dvh-280px)] min-h-[380px] sm:h-[520px] overflow-hidden">
        <div className="flex-1 p-3.5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 custom-scrollbar">
          {messages.map((m, idx) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={idx}
                className={`flex items-start gap-2.5 sm:gap-3.5 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                    isUser
                      ? 'bg-secondary text-white'
                      : 'bg-primary text-white shadow-sm'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4 sm:w-5 sm:h-5" /> : <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />}
                </div>

                <div className={`space-y-2 max-w-[86%] sm:max-w-[80%] ${isUser ? 'items-end' : ''}`}>
                  <div
                    className={`p-3 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line font-tamil break-words ${
                      isUser
                        ? 'bg-secondary text-white rounded-tr-none'
                        : 'bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-none shadow-2xs'
                    }`}
                  >
                    {m.content}
                  </div>

                  {/* RAG Context Sources Citation */}
                  {!isUser && m.retrieved_sources && m.retrieved_sources.length > 0 && (
                    <div className="p-3 rounded-xl bg-accent/10 border border-accent/20 text-xs space-y-1">
                      <span className="text-[10px] font-black uppercase text-amber-900 flex items-center gap-1">
                        <BookOpen className="w-3 h-3" />
                        Verified Sources:
                      </span>
                      {m.retrieved_sources.map((src, sIdx) => (
                        <p key={sIdx} className="text-slate-700 font-medium">
                          • <span className="font-bold">{src.source_title}</span>
                          {src.type && <span className="text-slate-400 ml-1">[{src.type}]</span>}
                          : {src.content_snippet}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Suggested Followups */}
                  {!isUser && m.suggested_followups && m.suggested_followups.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {m.suggested_followups.map((sug, suIdx) => (
                        <button
                          key={suIdx}
                          onClick={() => handleSend(sug)}
                          className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg font-medium transition"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center">
                <Bot className="w-5 h-5 text-accent animate-pulse" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 font-semibold flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-secondary" />
                <span>AI Tutor is analyzing curriculum notes and drafting explanation...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="p-4 bg-slate-50/80 border-t border-slate-100">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                language === 'ta'
                  ? 'உங்கள் TNPSC பாட சந்தேகங்களை தமிழில் அல்லது ஆங்கிலத்தில் கேட்கவும்...'
                  : 'Ask your TNPSC doubt in Tamil or English...'
              }
              className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50 bg-white"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="p-3 rounded-2xl bg-primary hover:bg-primary-hover text-white shadow-md disabled:opacity-40 transition"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
