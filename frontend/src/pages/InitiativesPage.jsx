import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { normalizeWorkflowStage } from '../utils/workflow';

export default function InitiativesPage() {
  const {
    initiatives,
    tasks,
    selectedProjectId,
    openModal,
    openDrawer,
    deleteInitiative,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [tab, setTab] = useState('ALL');

  const projectInitiatives = useMemo(
    () =>
      initiatives.filter((item) => {
        if (item.projectId !== selectedProjectId) return false;
        if (tab === 'ALL') return true;
        return item.status === tab;
      }),
    [initiatives, selectedProjectId, tab]
  );

  const countByStatus = (status) =>
    initiatives.filter((i) => i.projectId === selectedProjectId && (status === 'ALL' || i.status === status)).length;

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--color-royal)', letterSpacing: '0.05em', marginBottom: 4 }}>
            {selectedProjectId} &gt; {t('nav_initiatives').toUpperCase()}
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
            {t('initiatives_title')}
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{t('initiatives_subtitle')}</p>
        </div>

        {/* Always uses .btn-primary so it stays consistent with active theme! */}
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => openModal('create-initiative')}
        >
          {t('btn_create_initiative')}
        </button>
      </div>

      <div className="table-tabs" style={{ marginBottom: 18 }}>
        {[
          { id: 'Active', label: isEn ? `Active ${countByStatus('Active')}` : `Đang thực hiện ${countByStatus('Active')}` },
          { id: 'Planned', label: isEn ? `Planned ${countByStatus('Planned')}` : `Kế hoạch ${countByStatus('Planned')}` },
          { id: 'Proposed', label: isEn ? `Proposed ${countByStatus('Proposed')}` : `Đề xuất ${countByStatus('Proposed')}` },
          { id: 'Done', label: isEn ? `Done ${countByStatus('Done')}` : `Hoàn thành ${countByStatus('Done')}` },
          { id: 'ALL', label: isEn ? `All ${countByStatus('ALL')}` : `Tất cả ${countByStatus('ALL')}` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={`tab-btn ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {projectInitiatives.map((init) => {
          const linked = tasks.filter((task) => (init.linkedIssueIds || []).includes(task.id));
          const doneCount = linked.filter((task) => normalizeWorkflowStage(task.status) === 'DONE').length;
          const pct = linked.length > 0 ? Math.round((doneCount / linked.length) * 100) : 0;

          return (
            <div key={init.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className="issue-key">{init.id}</span>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-title)' }}>{init.title}</h3>
                    <span className={`badge ${init.status === 'Active' ? 'badge-green' : 'badge-blue'}`}>
                      {init.status}
                    </span>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{init.description}</p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Target: {init.targetDate}
                  </span>
                  <button
                    type="button"
                    className="btn btn-subtle btn-sm"
                    style={{ color: '#DC2626' }}
                    onClick={() => deleteInitiative(init.id)}
                  >
                    🗑
                  </button>
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
                  <span>
                    {isEn ? 'Completion:' : 'Tiến độ hoàn thành:'}{' '}
                    <strong>
                      {doneCount}/{linked.length} {isEn ? 'issues' : 'công việc'}
                    </strong>
                  </span>
                  <strong>{pct}%</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ flex: 1, height: 8, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--color-royal)' }} />
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(init.linkedIssueIds || []).map((id) => (
                      <button
                        key={id}
                        type="button"
                        className="btn btn-subtle btn-sm"
                        style={{ padding: '2px 8px', fontSize: 11.5, color: 'var(--color-royal)' }}
                        onClick={() => openDrawer(id)}
                      >
                        {id}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {projectInitiatives.length === 0 && (
          <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
            {isEn ? 'No objectives match this filter.' : 'Chưa có mục tiêu nào trong nhóm lọc này.'}
          </div>
        )}
      </div>
    </section>
  );
}
