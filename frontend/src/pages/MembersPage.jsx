import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { getInitials } from '../utils/workflow';

export default function MembersPage() {
  const {
    session,
    activeProject,
    members,
    messages,
    selectedProjectId,
    sendChatMessage,
    openModal,
    removeProjectMember,
  } = useApp();
  const { isEn, t } = useLanguage();
  const [chatText, setChatText] = useState('');

  const displayMembers = useMemo(
    () =>
      activeProject?.members && activeProject.members.length > 0
        ? activeProject.members
        : members,
    [activeProject, members]
  );

  const projectMessages = useMemo(
    () => messages.filter((m) => m.projectId === selectedProjectId),
    [messages, selectedProjectId]
  );

  const handleSend = (e) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    sendChatMessage(chatText);
    setChatText('');
  };

  return (
    <section className="view-section">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
          {t('members_title')}
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
          {isEn
            ? `Group of ${displayMembers.length} members & quick team discussion.`
            : `Danh sách ${displayMembers.length} thành viên trong nhóm và kênh trao đổi nhanh.`}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 18 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontSize: 15.5, fontWeight: 700, margin: 0 }}>
              {isEn ? 'Team Members' : 'Thành viên nhóm'} ({displayMembers.length})
            </h3>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={!activeProject && !selectedProjectId}
              onClick={() => openModal('add-member', { projectId: activeProject?.id || selectedProjectId })}
            >
              {isEn ? '+ Add Member' : '+ Thêm thành viên'}
            </button>
          </div>
          {displayMembers.map((m) => {
            const isSelf =
              session?.email &&
              String(m.email || '').toLowerCase() === String(session.email).toLowerCase();
            return (
            <div
              key={m.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: 'var(--color-royal)',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {getInitials(m.name)}
                </span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{m.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {m.email} · {m.specialty}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {String(m.status || '').toUpperCase() === 'PENDING' && (
                  <span className="badge badge-yellow">
                    {isEn ? 'Pending' : 'Chờ xác nhận'}
                  </span>
                )}
                <span className={`badge ${m.role === 'LEADER' ? 'badge-blue' : 'badge-gray'}`}>
                  {m.role === 'LEADER' ? t('role_leader') : t('role_member')}
                </span>
                {!isSelf && (activeProject?.id || selectedProjectId) && (
                  <button
                    type="button"
                    className="btn btn-sm btn-subtle"
                    style={{ color: '#DC2626', padding: '2px 7px' }}
                    title={isEn ? 'Remove member' : 'Xóa thành viên'}
                    onClick={() => removeProjectMember(activeProject?.id || selectedProjectId, m.id)}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
            );
          })}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', minHeight: 360 }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: 15.5, fontWeight: 700, margin: 0 }}>
              {isEn ? 'Team Chat' : 'Trao đổi nhóm'}
            </h3>
          </div>

          <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
            {projectMessages.map((msg) => (
              <div key={msg.id} className="chat-bubble incoming" style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: 10 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--color-royal)' }}>
                  {msg.sender} · <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>{msg.time}</span>
                </div>
                <div style={{ fontSize: 13, marginTop: 2 }}>{msg.text}</div>
              </div>
            ))}
          </div>

          <form className="chat-input-bar" onSubmit={handleSend}>
            <input
              type="text"
              className="form-control"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder={isEn ? 'Write a message to team...' : 'Nhắn tin cho cả nhóm...'}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              {t('send_comment')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
