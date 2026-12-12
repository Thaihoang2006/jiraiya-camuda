import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

export default function NotificationsPage() {
  const {
    notifications,
    invitations = [],
    respondToInvitation,
    markAllNotificationsRead,
    openNotificationTarget,
  } = useApp();
  const { isEn, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('all');

  const pendingInviteProjIds = new Set((invitations || []).map((inv) => String(inv.projectId)));
  const visibleNotifications = notifications.filter((n) => {
    if (
      String(n.targetType || '').toUpperCase() === 'PROJECT' &&
      pendingInviteProjIds.has(String(n.targetId)) &&
      (String(n.title || '').toLowerCase().includes('lời mời') ||
        String(n.titleEn || '').toLowerCase().includes('invitation'))
    ) {
      return false;
    }
    return true;
  });

  const actionItems = visibleNotifications.filter((n) => n.type === 'warning');
  const unreadItems = visibleNotifications.filter((n) => Boolean(n.unread));

  const filteredNotifications = visibleNotifications.filter((n) => {
    if (activeTab === 'unread') return Boolean(n.unread);
    if (activeTab === 'action') return n.type === 'warning';
    return true;
  });
  const showInvitations = activeTab === 'all' || activeTab === 'action' || activeTab === 'unread';

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)' }}>
          {t('nav_notifications')}
        </h1>
        <button type="button" className="btn btn-secondary btn-sm" onClick={markAllNotificationsRead}>
          {t('mark_all_read')}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[
          {
            id: 'all',
            label: isEn
              ? `All (${visibleNotifications.length + invitations.length})`
              : `Tất cả (${visibleNotifications.length + invitations.length})`,
          },
          {
            id: 'action',
            label: isEn
              ? `Action needed (${actionItems.length + invitations.length})`
              : `Cần xử lý (${actionItems.length + invitations.length})`,
          },
          {
            id: 'unread',
            label: isEn
              ? `Unread (${unreadItems.length + invitations.length})`
              : `Chưa đọc (${unreadItems.length + invitations.length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {showInvitations && invitations.length > 0 && (
        <div className="card" style={{ padding: 16, marginBottom: 16, border: '1px solid rgba(37,99,235,0.28)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>
            {isEn ? 'Pending Project Invitations' : 'Lời mời tham gia dự án'} ({invitations.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {invitations.map((inv) => (
              <div
                key={`inv-${inv.projectId}-${inv.memberId}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--bg-subtle, rgba(37,99,235,0.04))',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div>
                  <strong style={{ color: 'var(--color-royal)' }}>{inv.projectName}</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {isEn ? 'Leader' : 'Trưởng nhóm'}: {inv.leaderName || inv.leaderUsername} · {inv.roleInGroup === 'LEADER' ? t('role_leader') : t('role_member')}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => respondToInvitation(inv.projectId, inv.memberId, true)}
                  >
                    {isEn ? 'Accept' : 'Đồng ý'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => respondToInvitation(inv.projectId, inv.memberId, false)}
                  >
                    {isEn ? 'Decline' : 'Từ chối'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card" style={{ overflow: 'hidden' }}>
        {filteredNotifications.map((n) => (
          <div
            key={n.id}
            className={`notif-popover-item ${n.unread ? 'unread' : ''}`}
            onClick={() => openNotificationTarget(n)}
          >
            <div className="notif-popover-item-content">
              <div className="notif-popover-item-title">
                {isEn && n.titleEn ? n.titleEn : n.title}
              </div>
              <div className="notif-popover-item-desc">
                {isEn && n.messageEn ? n.messageEn : n.message}
              </div>
              <div className="notif-popover-item-time">{isEn && n.timeEn ? n.timeEn : n.time}</div>
            </div>
          </div>
        ))}
        {filteredNotifications.length === 0 && (
          <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
            {t('empty_notifications')}
          </div>
        )}
      </div>
    </section>
  );
}
