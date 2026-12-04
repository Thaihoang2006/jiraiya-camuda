import React from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, openDrawer } = useApp();
  const { isEn, t } = useLanguage();

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)' }}>
          {t('nav_notifications')}
        </h1>
        <button type="button" className="btn btn-secondary btn-sm" onClick={markAllNotificationsRead}>
          {t('mark_all_read')}
        </button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`notif-popover-item ${n.unread ? 'unread' : ''}`}
            onClick={() => {
              markNotificationRead(n.id);
              if (n.targetId) openDrawer(n.targetId);
            }}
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
        {notifications.length === 0 && (
          <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
            {t('empty_notifications')}
          </div>
        )}
      </div>
    </section>
  );
}
