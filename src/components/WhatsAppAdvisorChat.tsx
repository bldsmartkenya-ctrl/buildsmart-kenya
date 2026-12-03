import React, { useState } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import { WHATSAPP_BASE_URL } from '../data/trades';

interface WhatsAppAdvisorChatProps {
  onOpenAdvisor?: () => void;
}

export const WhatsAppAdvisorChat: React.FC<WhatsAppAdvisorChatProps> = ({ onOpenAdvisor }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [msgInput, setMsgInput] = useState('');

  const whatsappHref = `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
    msgInput.trim() || 'Hello BuildSmart Kenya, I need help with a construction quote.'
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 no-print">
      {isOpen ? (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-80 overflow-hidden animate-in fade-in duration-200">
          <div className="bg-[#0B192C] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Live WhatsApp Advisor</p>
                <p className="text-[10px] text-emerald-400 font-semibold">Online · Reply in 2 mins</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-300 hover:text-white cursor-pointer"
              aria-label="Close WhatsApp Advisor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 bg-slate-50 space-y-3 text-xs text-slate-700">
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <p className="font-bold text-slate-900">Jambo! Need help with your build?</p>
              <p className="text-[11px] text-slate-600">
                Ask about cement quantities, fundi rates in Kiambu/Nairobi, or roof estimates. We connect you directly to our lead estimator.
              </p>
            </div>

            <div className="space-y-2">
              <textarea
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                placeholder="Type your question here (e.g. How many bags of cement for 3BR house?)..."
                rows={3}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#0B192C]"
              />
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setMsgInput('');
                  setIsOpen(false);
                }}
                className="w-full py-2.5 px-4 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Chat on WhatsApp</span>
              </a>
              {onOpenAdvisor && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAdvisor();
                  }}
                  className="w-full py-2 px-4 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#0B192C]" />
                  <span>Open AI Project Advisor</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2.5 rounded-full shadow-2xl flex items-center gap-2 transition-transform hover:scale-105 cursor-pointer"
          title="WhatsApp & AI Project Advisor"
        >
          <MessageSquare className="w-4 h-4 fill-white shrink-0" />
          <span className="text-xs font-bold whitespace-nowrap">WhatsApp &amp; Advisor</span>
        </button>
      )}
    </div>
  );
};
