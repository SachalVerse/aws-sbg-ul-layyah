'use client';

import { useState } from 'react';

export default function NotifyTab({ adminId, onMsg }: { adminId: string; onMsg: (msg: string) => void }) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!subject || !message) return;
    setSending(true);
    try {
      const res = await fetch('/api/admin/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, Subject: subject, Message: message }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(`Sent to ${data.recipientCount} students.`);
        setSubject('');
        setMessage('');
      } else {
        onMsg(data.error || 'Failed.');
      }
    } catch { onMsg('Network error.'); }
    setSending(false);
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-white mb-6">Broadcast Email</h2>
      <div className="max-w-2xl">
        <div className="p-6 bg-[#1a1a24] border border-white/10">
          <p className="text-sm text-gray-400 mb-4">Send an email announcement to all registered students.</p>
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Subject</label>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} required placeholder="e.g. Upcoming Workshop: Build with AWS Lambda"
                className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white placeholder-gray-500 text-sm" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Message</label>
              <textarea rows={10} value={message} onChange={(e) => setMessage(e.target.value)} required placeholder="Write your announcement here..."
                className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white placeholder-gray-500 text-sm" />
            </div>
            <button type="submit" disabled={sending}
              className="px-6 py-3 bg-orange text-white font-bold text-sm disabled:opacity-50 flex items-center gap-2">
              {sending && <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {sending ? 'Sending...' : 'Send to All Students'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
