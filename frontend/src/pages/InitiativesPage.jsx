import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject, normalizeWorkflowStage } from '../utils/workflow';

export default function InitiativesPage() {
  const {
    session,
    activeProject,
    initiatives,
    tasks,
    selectedProjectId,
    openModal,
    openDrawer,
    deleteInitiative,
  } = useApp();
  const { isEn, t } = useLanguage();
  const canManage = canManageProject(activeProject, session);

  const [tab, setTab] = useState('ALL');

  const allProjectInits = useMemo(
    () => initiatives.filter((item) => item.projectId === selectedProjectId),
    [initiatives, selectedProjectId]
  );

  const visibleInits = useMemo(
    () => (tab === 'ALL' ? allProjectInits : allProjectInits.filter((item) => item.status === tab)),
    [allProjectInits, tab]
  );

  const countBy = (st) =>
    st === 'ALL' ? allProjectInits.length : allProjectInits.filter((i) => i.status === st).length;

  const filterTabs = [
    { id: 'Active', label: t('init_tab_active'), count: countBy('Active') },
    { id: 'Planned', label: t('init_tab_planned'), count: countBy('Planned') },
    { id: 'Proposed', label: t('init_tab_proposed'), count: countBy('Proposed') },
    { id: 'Done', label: t('init_tab_completed'), count: countBy('Done') },
    { id: 'ALL', label: t('init_tab_all'), count: countBy('ALL') },
  ];

  return (
    <section id="view-initiatives" className="view-section">
      <div className="page-header" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-royal)', textTransform: 'uppercase', marginBottom: 4 }}>
            <span>{selectedProjectId}</span> › <span>{t('nav_initiatives')}</span>
          </div>
          <h1 style={{ display: 'inline-flex', alignItems: 'center', gap: 8, margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--text-heading)' }}>
            <span>{t('nav_initiatives')}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '4px 0 0' }}>{t('init_subtitle')}</p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {canManage && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openModal('create-initiative')}
              style={{ fontSize: 13, fontWeight: 600 }}
            >
              {t('init_btn_create')}
            </button>
          )}
        </div>
      </div>

      {/* Exact Underline Sub-navigation Filter Tabs */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: 10,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 18 }}>
          {filterTabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`initiative-filter-tab ${active ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 13.5,
                  fontWeight: active ? 600 : 500,
                  color: active ? 'var(--color-royal)' : 'var(--text-muted)',
                  borderBottom: active ? '2px solid var(--color-royal)' : '2px solid transparent',
                  paddingBottom: 8,
                  cursor: 'pointer',
                }}
              >
                <span>{item.label}</span> <span style={{ color: 'var(--text-muted)' }}>{item.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Initiatives Cards matching media_1796235723043_8c578d6d.jpg */}
      {visibleInits.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: 16, fontWeight: 700, color: 'var(--text-heading)' }}>
            {isEn ? 'No initiatives yet' : 'Chưa có mục tiêu nào'}
          </h3>
          <p style={{ margin: '0 0 20px 0', fontSize: 13.5, color: 'var(--text-muted)' }}>
            {isEn ? 'An initiative groups related issues under one goal.' : 'Mục tiêu giúp nhóm các công việc theo cột mốc quan trọng của dự án.'}
          </p>
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={() => openModal('create-initiative')}>
              {t('init_btn_create')}
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {visibleInits.map((init) => {
            const linked = tasks.filter((item) => (init.linkedIssueIds || []).includes(item.id));
            const doneCount = linked.filter((item) => normalizeWorkflowStage(item.status) === 'DONE').length;
            const pct = linked.length > 0 ? Math.round((doneCount / linked.length) * 100) : 0;

            const badgeStyle =
              init.status === 'Active'
                ? { background: '#ECFDF5', color: '#047857', border: '1px solid #A7F3D0' }
                : init.status === 'Planned'
                  ? { background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' }
                  : init.status === 'Proposed'
                    ? { background: '#FAF5FF', color: '#7E22CE', border: '1px solid #E9D5FF' }
                    : { background: '#F1F5F9', color: '#475569', border: '1px solid #CBD5E1' };

            return (
              <div
                key={init.id}
                className="card"
                style={{
                  padding: '18px 20px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  background: '#FFFFFF',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-royal)' }}>{init.id}</span>
                      <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: 'var(--text-heading)' }}>{init.title}</h3>
                      <span className="badge" style={{ ...badgeStyle, fontSize: 11, fontWeight: 700 }}>
                        ● {init.status}
                      </span>
                    </div>
                    <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>{init.description}</p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      <kbd style={{ fontSize: 11, padding: '2px 6px' }}>Target: {init.targetDate || 'TBD'}</kbd>
                    </span>
                    {canManage && (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => openModal('edit-initiative', init)}
                        >
                          {t('edit')}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-subtle"
                          onClick={() => deleteInitiative(init.id)}
                          style={{ color: '#EF4444' }}
                          aria-label={t('delete')}
                        >
                          {t('delete')}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 12,
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                      <span>
                        {isEn ? 'Completion progress:' : 'Tiến độ hoàn thành:'}{' '}
                        <strong>
                          {doneCount}/{linked.length} {isEn ? 'tasks' : 'công việc'}
                        </strong>
                      </span>
                      <span style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{pct}%</span>
                    </div>
                    <div style={{ width: '100%', height: 7, background: 'var(--color-cream)', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--color-royal)', borderRadius: 999, transition: 'width 0.3s ease' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    {(init.linkedIssueIds || []).map((k) => (
                      <span
                        key={k}
                        className="badge"
                        onClick={() => openDrawer(k)}
                        style={{
                          cursor: 'pointer',
                          background: 'var(--bg-page)',
                          border: '1px solid var(--border-color)',
                          fontSize: 11,
                          color: 'var(--color-royal)',
                          fontWeight: 600,
                        }}
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
