'use client';

import { useEffect, useState, useCallback } from 'react';

const AGENT_SERVER_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_AGENT_URL || 'https://omnimind-whatsapp-agent.vercel.app';

export default function WhatsAppAgentTab({ onMsg }: { onMsg: (msg: string) => void }) {
  const [agentHealth, setAgentHealth] = useState<any>(null);
  const [portalLogs, setPortalLogs] = useState<any[]>([]);
  const [agentLogs, setAgentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Live AI & Outbound WhatsApp Tester
  const [testPrompt, setTestPrompt] = useState(
    'Event ki registration fee kitni hai aur JazzCash number kya hai?'
  );
  const [testPhone, setTestPhone] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [testingAi, setTestingAi] = useState(false);

  const loadStatusAndLogs = useCallback(async () => {
    setLoading(true);
    try {
      const [healthRes, pLogsRes, aLogsRes] = await Promise.all([
        fetch(`${AGENT_SERVER_URL}/health`).then((r) => r.json()).catch(() => null),
        fetch('/api/whatsapp/logs', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
        fetch(`${AGENT_SERVER_URL}/api/whatsapp/logs`).then((r) => r.json()).catch(() => null),
      ]);
      if (healthRes) setAgentHealth(healthRes);
      if (pLogsRes?.logs) setPortalLogs(pLogsRes.logs);
      if (aLogsRes?.logs) setAgentLogs(aLogsRes.logs);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    loadStatusAndLogs();
  }, [loadStatusAndLogs]);

  async function handleTestGroqAgent(e: React.FormEvent) {
    e.preventDefault();
    if (!testPrompt.trim()) return;
    setTestingAi(true);
    setAiReply('');
    try {
      const res = await fetch(`${AGENT_SERVER_URL}/api/groq/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: testPrompt,
          sender_id: 'admin_console',
          send_to_whatsapp: testPhone.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAiReply(data.reply);
        onMsg(
          testPhone.trim()
            ? 'Groq AI reply generated & dispatched to WhatsApp!'
            : `Groq (${data.model_used || 'AI'}) replied in ${data.latency_ms || 0}ms.`
        );
        loadStatusAndLogs();
      } else {
        onMsg(data.error || 'Groq AI test failed.');
      }
    } catch {
      onMsg('Error reaching WhatsApp Agent Server.');
    }
    setTestingAi(false);
  }

  const combinedLogs = portalLogs.length > 0 ? portalLogs : agentLogs;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="adm-card adm-card-glow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1.5">
            Cloud Microservice · Neon S3 Bucket `awscheck`
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-white">
            💬 WhatsApp Cloud API &amp; Groq AI Agent Console
          </h2>
          <p className="text-xs text-[#9494b0] mt-1">
            Connected live to{' '}
            <a
              href={AGENT_SERVER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#c9a3ff] font-semibold hover:underline"
            >
              {AGENT_SERVER_URL}
            </a>{' '}
            and Neon Object Storage (`aws-us-east-1`, `production`) for automated registration help &amp; QR pass delivery.
          </p>
        </div>
        <button
          type="button"
          onClick={loadStatusAndLogs}
          className="adm-btn-ghost text-xs shrink-0"
        >
          ↻ Refresh Status &amp; Logs
        </button>
      </div>

      {/* Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="adm-card space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0]">
              Agent Endpoint
            </span>
            <span className="adm-badge adm-badge-approved">
              {agentHealth?.status === 'online' ? 'Online' : 'Connected'}
            </span>
          </div>
          <a
            href={AGENT_SERVER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-bold text-[#c9a3ff] truncate block hover:underline"
          >
            {AGENT_SERVER_URL.replace(/^https?:\/\//, '')} ↗
          </a>
          <p className="text-[11px] text-[#9494b0]">Vercel Serverless Webhook</p>
        </div>

        <div className="adm-card space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0] block">
            WhatsApp Cloud API
          </span>
          <p className="text-base font-extrabold text-white">+92 344 0442160</p>
          <p className="text-[11px] text-[#9494b0] font-mono">Phone ID: 1355032347704139</p>
        </div>

        <div className="adm-card space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0]">
              Groq AI Engine
            </span>
            <span className="adm-badge adm-badge-purple">Active</span>
          </div>
          <p className="text-sm font-extrabold text-white font-mono">openai/gpt-oss-20b</p>
          <p className="text-[11px] text-[#9494b0]">Webhook `/webhook` · Verified</p>
        </div>

        <div className="adm-card space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0]">
              Neon S3 Storage
            </span>
            <span className="adm-badge adm-badge-approved">Proxy Active</span>
          </div>
          <p className="text-base font-extrabold text-white">Bucket: awscheck</p>
          <p className="text-[11px] text-[#9494b0]">Payment Slips &amp; Media Assets</p>
        </div>
      </div>

      {/* Live AI & Outbound WhatsApp Tester */}
      <div className="adm-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-white">
              ⚡ Live AI Helpdesk &amp; Outbound Message Tester
            </h3>
            <p className="text-xs text-[#9494b0] mt-0.5">
              Preview how the chapter WhatsApp AI responds to student questions or dispatch a live reply to a WhatsApp number.
            </p>
          </div>
        </div>

        <form onSubmit={handleTestGroqAgent} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
              Test Question / Prompt *
            </label>
            <input
              type="text"
              value={testPrompt}
              onChange={(e) => setTestPrompt(e.target.value)}
              placeholder="Ask about AWS event registration fee or JazzCash number..."
              className="adm-input"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
              Optional: Send to WhatsApp Number
            </label>
            <input
              type="text"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              placeholder="e.g. 03001234567 (blank = preview only)"
              className="adm-input"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={testingAi}
              className="adm-btn-primary w-full py-2.5 disabled:opacity-50"
            >
              {testingAi ? 'Running...' : 'Run Agent →'}
            </button>
          </div>
        </form>

        {aiReply && (
          <div className="p-4 rounded-xl bg-[#9b59f5]/[0.08] border border-[#9b59f5]/35 text-xs text-white whitespace-pre-wrap leading-relaxed">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="adm-badge adm-badge-purple">Agent Response</span>
              <span className="text-[11px] text-[#9494b0] font-mono">openai/gpt-oss-20b</span>
            </div>
            {aiReply}
          </div>
        )}
      </div>

      {/* Recent WhatsApp Payment Verification & Chat Logs */}
      <div className="adm-card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white">
            📋 Recent WhatsApp Helpdesk &amp; Verification Logs ({combinedLogs.length})
          </h3>
          <span className="text-[11px] text-[#9494b0]">Synced with Neon PostgreSQL</span>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-[#9494b0] animate-pulse">
            Loading WhatsApp conversation logs from Neon PostgreSQL...
          </div>
        ) : combinedLogs.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#9494b0]">
            No WhatsApp interactions logged yet.
          </div>
        ) : (
          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {combinedLogs.map((log: any, idx: number) => (
              <div
                key={log.id || idx}
                className="p-4 rounded-xl bg-white/[0.025] border border-white/10 hover:border-[#9b59f5]/35 transition-colors space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <strong className="text-white">
                      {log.sender_name || log.sender_phone || 'Student Inquiry'}
                    </strong>
                    {log.sender_phone && (
                      <span className="text-[#9494b0] font-mono text-[11px]">
                        ({log.sender_phone})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {log.ai_model && (
                      <span className="adm-badge adm-badge-purple">{log.ai_model}</span>
                    )}
                    {log.created_at && (
                      <span className="text-[11px] text-[#9494b0]">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-xs text-[#c7c7da]">
                  <span className="text-[#9494b0] font-semibold">Incoming: </span>
                  {log.incoming_text || log.message || '—'}
                </div>

                <div className="text-xs text-emerald-300 whitespace-pre-wrap pt-2 border-t border-white/10 leading-relaxed">
                  <span className="text-[#c9a3ff] font-semibold">Agent Reply: </span>
                  {log.reply_text || log.reply || '—'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
