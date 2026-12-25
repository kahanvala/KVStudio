import React, { useState, useEffect } from 'react';
import {
  Plus,
  Clock,
  Layers,
  ArrowRight,
  Trash2,
  FolderKanban,
  RotateCcw,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';
import { STARTER_PROJECTS } from '../data/projectTemplates';

const STORAGE_PROJECTS_KEY = 'kv_studio_projects_v2';
const STORAGE_PROJECT_CANVASES_KEY = 'kv_studio_project_canvases_v1';

function cloneDeep(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function ProjectTrackerView({ onOpenCanvas, onLoadProjectCanvas, showToast }) {
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROJECTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return cloneDeep(STARTER_PROJECTS);
  });

  const [activeProjectId, setActiveProjectId] = useState(() => projects[0]?.id || '');
  const activeProj = projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedColumn, setSelectedColumn] = useState('col_nodes');

  // Inline New Project Modal State
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjShot, setNewProjShot] = useState('');
  const [newProjTemplateId, setNewProjTemplateId] = useState('proj_meteor');

  // Inline Delete Confirmation State (works cleanly without browser window.confirm blockers)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
    } catch {}
  }, [projects]);

  const handleDeleteProject = (projId) => {
    const target = projects.find((p) => p.id === projId);
    const remaining = projects.filter((p) => p.id !== projId);
    setProjects(remaining);
    if (activeProjectId === projId) {
      setActiveProjectId(remaining[0]?.id || '');
    }
    setConfirmDeleteId(null);

    try {
      const mapRaw = localStorage.getItem(STORAGE_PROJECT_CANVASES_KEY);
      if (mapRaw) {
        const map = JSON.parse(mapRaw);
        delete map[projId];
        localStorage.setItem(STORAGE_PROJECT_CANVASES_KEY, JSON.stringify(map));
      }
    } catch {}

    if (showToast) showToast(`Deleted project "${target?.title || projId}"`, 'info');
  };

  const handleRestoreTemplates = () => {
    const restored = cloneDeep(STARTER_PROJECTS);
    setProjects(restored);
    setActiveProjectId(restored[0].id);
    if (showToast) showToast('Restored all 5 pre-built VFX project templates!', 'success');
  };

  const handleCreateProject = () => {
    const title = newProjName.trim();
    if (!title) return;
    const baseTemplate = STARTER_PROJECTS.find((t) => t.id === newProjTemplateId);

    const newP = {
      id: `proj_${Date.now()}`,
      title,
      client: 'Custom Studio Shot',
      shotCode: (newProjShot.trim() || `SH_0${projects.length + 1}0_FX`).toUpperCase(),
      frameRange: '1001 - 1120 (120 Frames)',
      fps: 24,
      status: 'In Progress',
      templateType: baseTemplate ? baseTemplate.templateType : 'Blank Procedural Canvas',
      columns: baseTemplate
        ? cloneDeep(baseTemplate.columns)
        : [
            { id: 'col_backlog', title: 'CONCEPT & R&D', color: '#9ca3af', tasks: [] },
            { id: 'col_nodes', title: 'NODE SETUP & WIRING', color: '#fab50d', tasks: [] },
            { id: 'col_sim', title: 'SIMULATION & CACHING', color: '#f97316', tasks: [] },
            { id: 'col_lighting', title: 'HDRI LIGHTING & LOOKDEV', color: '#38bdf8', tasks: [] },
            { id: 'col_final', title: 'APPROVED / DELIVERED', color: '#10b981', tasks: [] },
          ],
      canvasTemplate: baseTemplate
        ? cloneDeep(baseTemplate.canvasTemplate)
        : { pan: { x: 300, y: 180 }, zoom: 1.0, backdrops: [], nodes: [], connections: [], references: [], stickies: [] },
    };

    setProjects((prev) => [...prev, newP]);
    setActiveProjectId(newP.id);
    setIsNewModalOpen(false);
    setNewProjName('');
    setNewProjShot('');
    if (showToast) showToast(`Created "${newP.title}" with ${newP.templateType} node setup!`, 'success');
  };

  const handleOpenProjectInCanvas = (resetToTemplate = false) => {
    if (!activeProj) return;
    let targetCanvasData = null;

    try {
      const mapRaw = localStorage.getItem(STORAGE_PROJECT_CANVASES_KEY);
      const map = mapRaw ? JSON.parse(mapRaw) : {};
      if (!resetToTemplate && map[activeProj.id]) {
        targetCanvasData = map[activeProj.id];
      } else {
        targetCanvasData = cloneDeep(activeProj.canvasTemplate || { nodes: [], connections: [], backdrops: [] });
        map[activeProj.id] = targetCanvasData;
        localStorage.setItem(STORAGE_PROJECT_CANVASES_KEY, JSON.stringify(map));
      }
    } catch {
      targetCanvasData = cloneDeep(activeProj.canvasTemplate || { nodes: [], connections: [], backdrops: [] });
    }

    if (onLoadProjectCanvas) {
      onLoadProjectCanvas(activeProj, targetCanvasData, resetToTemplate);
    } else if (onOpenCanvas) {
      onOpenCanvas();
    }
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim() || !activeProj) return;
    const newTask = {
      id: `task_${Date.now()}`,
      title: newTaskTitle.trim(),
      priority: 'Normal',
      nodesRequired: ['attribwrangle_custom', 'null_out'],
      estimatedSimTime: 'TBD',
      assignee: 'Kahan Vala',
    };

    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProj.id
          ? {
              ...p,
              columns: p.columns.map((c) => (c.id === selectedColumn ? { ...c, tasks: [newTask, ...c.tasks] } : c)),
            }
          : p
      )
    );
    setNewTaskTitle('');
    if (showToast) showToast('Task added to project pipeline!', 'success');
  };

  const handleDeleteTask = (colId, taskId) => {
    if (!activeProj) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProj.id
          ? {
              ...p,
              columns: p.columns.map((c) =>
                c.id === colId ? { ...c, tasks: c.tasks.filter((t) => t.id !== taskId) } : c
              ),
            }
          : p
      )
    );
  };

  const getPriorityColor = (p) => {
    switch (p) {
      case 'Critical':
        return '#f43f5e';
      case 'High':
        return '#f97316';
      case 'Normal':
        return '#10b981';
      default:
        return '#888';
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: '#09090b',
        color: '#ffffff',
        overflow: 'hidden',
        userSelect: 'none',
        position: 'relative',
      }}
    >
      {/* Top Project Selector Strip (Shows all 4-5 prebuilt & custom projects + Delete button on every card) */}
      <div
        style={{
          padding: '10px 24px',
          backgroundColor: '#070709',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          overflowX: 'auto',
          flexShrink: 0,
        }}
      >
        {projects.map((p) => {
          const isCurrent = activeProj?.id === p.id;
          const tmplNodes = p.canvasTemplate?.nodes?.length || 0;
          const isConfirming = confirmDeleteId === p.id;

          return (
            <div
              key={p.id}
              onClick={() => setActiveProjectId(p.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 11px',
                borderRadius: 9,
                backgroundColor: isCurrent ? 'rgba(250, 181, 13, 0.14)' : '#121216',
                border: isCurrent ? '1.5px solid #fab50d' : '1px solid #26262e',
                cursor: 'pointer',
                flexShrink: 0,
                maxWidth: 270,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#fab50d', fontFamily: 'var(--font-mono)' }}>
                    {p.shotCode}
                  </span>
                  <span style={{ fontSize: 9.5, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                    {tmplNodes} Nodes
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: isCurrent ? '#fff' : '#cbd5e1',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: 195,
                  }}
                >
                  {p.title}
                </div>
              </div>

              {isConfirming ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteProject(p.id);
                  }}
                  title="Click again to confirm delete"
                  style={{
                    padding: '3px 7px',
                    borderRadius: 5,
                    backgroundColor: '#ef4444',
                    border: 'none',
                    color: '#fff',
                    fontSize: 9.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Confirm
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDeleteId(p.id);
                  }}
                  title={`Delete ${p.shotCode}`}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#6b7280',
                    cursor: 'pointer',
                    padding: 3,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Trash2 style={{ width: 13, height: 13 }} />
                </button>
              )}
            </div>
          );
        })}

        <button
          onClick={() => setIsNewModalOpen(true)}
          style={{
            padding: '8px 12px',
            borderRadius: 9,
            backgroundColor: '#16161b',
            border: '1px dashed rgba(250, 181, 13, 0.5)',
            color: '#fab50d',
            fontSize: 11.5,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            flexShrink: 0,
          }}
        >
          <Plus style={{ width: 14, height: 14 }} />
          <span>New Project</span>
        </button>
      </div>

      {/* Empty State when all projects are deleted */}
      {!activeProj ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32 }}>
          <FolderKanban style={{ width: 48, height: 48, color: '#fab50d', opacity: 0.7 }} />
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>No Projects Remaining</h2>
          <p style={{ margin: 0, fontSize: 12.5, color: '#9ca3af', textAlign: 'center', maxWidth: 420 }}>
            Create a fresh shot project or restore the 5 pre-built VFX templates with readymade Procedural Canvas node setups.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => setIsNewModalOpen(true)}
              className="btn-gold-gradient"
              style={{ padding: '9px 18px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              + Create New Project
            </button>
            <button
              onClick={handleRestoreTemplates}
              style={{
                padding: '9px 18px',
                borderRadius: 8,
                backgroundColor: '#18181f',
                border: '1px solid #38bdf8',
                color: '#38bdf8',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <RotateCcw style={{ width: 14, height: 14 }} />
              <span>Restore 5 Starter Templates</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Active Project Header & Readymade Node Template Bar */}
          <div
            style={{
              padding: '14px 24px',
              backgroundColor: '#0d0d10',
              borderBottom: '1px solid rgba(250, 181, 13, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  backgroundColor: 'rgba(250, 181, 13, 0.15)',
                  border: '1.5px solid #fab50d',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FolderKanban style={{ width: 22, height: 22, color: '#fab50d' }} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h1 style={{ margin: 0, fontSize: 16.5, fontWeight: 800, color: '#ffffff' }}>
                    {activeProj.title}
                  </h1>
                  <span
                    style={{
                      fontSize: 10.5,
                      padding: '2px 8px',
                      borderRadius: 6,
                      backgroundColor: 'rgba(250, 181, 13, 0.18)',
                      color: '#fab50d',
                      border: '1px solid rgba(250, 181, 13, 0.4)',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                    }}
                  >
                    {activeProj.shotCode}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, color: '#888', marginTop: 3 }}>
                  Frame Range: <span style={{ color: '#e5e7eb', fontFamily: 'var(--font-mono)' }}>{activeProj.frameRange}</span> • {activeProj.fps} FPS • Template: <span style={{ color: '#38bdf8' }}>{activeProj.templateType || 'Custom'}</span>
                </div>
              </div>
            </div>

            {/* Project Actions: Delete, Reset Template, Open Canvas */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button
                onClick={() => handleDeleteProject(activeProj.id)}
                title="Delete Active Project"
                style={{
                  padding: '7px 11px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#ef4444',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Trash2 style={{ width: 13, height: 13 }} />
                <span>Delete Project</span>
              </button>

              <button
                onClick={() => handleOpenProjectInCanvas(true)}
                title="Reset & load fresh readymade node template into Canvas"
                style={{
                  padding: '7px 12px',
                  borderRadius: 8,
                  backgroundColor: '#16161d',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  color: '#38bdf8',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Workflow style={{ width: 13, height: 13 }} />
                <span>Load Fresh Template</span>
              </button>

              <button
                onClick={() => handleOpenProjectInCanvas(false)}
                className="btn-gold-gradient"
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <Layers style={{ width: 14, height: 14 }} />
                <span>OPEN PROJECT CANVAS</span>
              </button>
            </div>
          </div>

          {/* Readymade Node Setup Template Preview Strip */}
          {activeProj.canvasTemplate?.nodes?.length > 0 && (
            <div
              style={{
                padding: '9px 24px',
                backgroundColor: '#0b0c10',
                borderBottom: '1px solid rgba(56, 189, 248, 0.16)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 10.5, fontWeight: 800, color: '#38bdf8', fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Sparkles style={{ width: 12, height: 12 }} />
                READYMADE CANVAS TEMPLATE:
              </span>
              {activeProj.canvasTemplate.nodes.map((nd, idx) => (
                <React.Fragment key={nd.id}>
                  <span
                    onClick={() => handleOpenProjectInCanvas(false)}
                    style={{
                      fontSize: 10.5,
                      padding: '3px 8px',
                      borderRadius: 6,
                      backgroundColor: '#15151b',
                      border: `1px solid ${nd.color || '#fab50d'}66`,
                      color: '#e5e7eb',
                      fontFamily: 'var(--font-mono)',
                      cursor: 'pointer',
                    }}
                  >
                    <strong style={{ color: nd.color || '#fab50d' }}>[{nd.category}]</strong> {nd.title}
                  </span>
                  {idx < activeProj.canvasTemplate.nodes.length - 1 && (
                    <ArrowRight style={{ width: 11, height: 11, color: '#666' }} />
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Quick Task Creator Bar */}
          <div
            style={{
              padding: '10px 24px',
              backgroundColor: '#0a0a0c',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 800, color: '#888', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
              Quick Add Task:
            </span>
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="New node deliverable or FX task..."
              style={{
                flex: 1,
                maxWidth: 460,
                padding: '7px 12px',
                borderRadius: 6,
                backgroundColor: '#141416',
                border: '1px solid #333',
                color: '#fff',
                fontSize: 12,
                outline: 'none',
                fontFamily: 'var(--font-mono)',
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddTask();
              }}
            />

            <select
              value={selectedColumn}
              onChange={(e) => setSelectedColumn(e.target.value)}
              style={{
                padding: '6px 10px',
                borderRadius: 6,
                backgroundColor: '#141416',
                border: '1px solid #333',
                color: '#fff',
                fontSize: 11.5,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {activeProj.columns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <button
              onClick={handleAddTask}
              style={{
                padding: '6px 14px',
                borderRadius: 6,
                backgroundColor: 'rgba(250, 181, 13, 0.2)',
                border: '1px solid #fab50d',
                color: '#fab50d',
                fontSize: 11.5,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Plus style={{ width: 13, height: 13 }} />
              <span>Add</span>
            </button>
          </div>

          {/* Kanban Board Columns */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              gap: 16,
              padding: '20px 24px',
              overflowX: 'auto',
              alignItems: 'flex-start',
            }}
          >
            {activeProj.columns.map((col) => (
              <div
                key={col.id}
                style={{
                  width: 310,
                  minWidth: 300,
                  backgroundColor: '#101013',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: 12,
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  maxHeight: '100%',
                  overflowY: 'auto',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 8,
                    borderBottom: `2px solid ${col.color}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: col.color }} />
                    <span style={{ fontSize: 11.5, fontWeight: 800, color: '#e5e7eb', letterSpacing: 0.5, fontFamily: 'var(--font-mono)' }}>
                      {col.title}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: 4,
                      backgroundColor: '#1e1e24',
                      color: col.color,
                    }}
                  >
                    {col.tasks.length}
                  </span>
                </div>

                {col.tasks.map((task) => (
                  <div
                    key={task.id}
                    style={{
                      backgroundColor: '#151518',
                      border: '1px solid rgba(250, 181, 13, 0.2)',
                      borderRadius: 9,
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span
                        style={{
                          fontSize: 9.5,
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: 4,
                          backgroundColor: `${getPriorityColor(task.priority)}22`,
                          color: getPriorityColor(task.priority),
                          border: `1px solid ${getPriorityColor(task.priority)}44`,
                          textTransform: 'uppercase',
                        }}
                      >
                        {task.priority}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 10, color: '#777', fontFamily: 'var(--font-mono)' }}>
                          {task.assignee}
                        </span>
                        <button
                          onClick={() => handleDeleteTask(col.id, task.id)}
                          title="Delete Task"
                          style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', padding: 1 }}
                        >
                          <Trash2 style={{ width: 11, height: 11 }} />
                        </button>
                      </div>
                    </div>

                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#ffffff', lineHeight: 1.35 }}>
                      {task.title}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {task.nodesRequired.map((nd, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontSize: 9.5,
                            padding: '1px 6px',
                            borderRadius: 3,
                            backgroundColor: '#202025',
                            color: '#9ca3af',
                            fontFamily: 'var(--font-mono)',
                          }}
                        >
                          {nd}
                        </span>
                      ))}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: 6,
                        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#888', fontSize: 10.5, fontFamily: 'var(--font-mono)' }}>
                        <Clock style={{ width: 11, height: 11 }} />
                        <span>{task.estimatedSimTime}</span>
                      </div>

                      <button
                        onClick={() => handleOpenProjectInCanvas(false)}
                        title="Open Project Template on Procedural Canvas"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#fab50d',
                          fontSize: 10.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        <span>Canvas</span>
                        <ArrowRight style={{ width: 10, height: 10 }} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {/* New Project Modal */}
      {isNewModalOpen && (
        <div
          onClick={() => setIsNewModalOpen(false)}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(6px)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 440,
              backgroundColor: '#111116',
              border: '1.5px solid #fab50d',
              borderRadius: 14,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              boxShadow: '0 20px 60px rgba(0,0,0,0.9)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#fab50d' }}>Create New VFX Shot Project</h3>
              <button onClick={() => setIsNewModalOpen(false)} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}>
                <X style={{ width: 16, height: 16 }} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label style={{ fontSize: 11, color: '#9ca3af', fontWeight: 700 }}>Project Title</label>
              <input
                type="text"
                autoFocus
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                placeholder="e.g. Volcano Eruption Lava Sequence"
                style={{ padding: '8px 10px', borderRadius: 7, backgroundColor: '#181820', border: '1px solid #333', color: '#fff', fontSize: 12.5, outline: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label style={{ fontSize: 11, color: '#9ca3af', fontWeight: 700 }}>Shot Code</label>
              <input
                type="text"
                value={newProjShot}
                onChange={(e) => setNewProjShot(e.target.value)}
                placeholder="e.g. SH_060_VOLCANO"
                style={{ padding: '8px 10px', borderRadius: 7, backgroundColor: '#181820', border: '1px solid #333', color: '#fab50d', fontSize: 12.5, fontFamily: 'var(--font-mono)', outline: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label style={{ fontSize: 11, color: '#9ca3af', fontWeight: 700 }}>Readymade Canvas Node Template</label>
              <select
                value={newProjTemplateId}
                onChange={(e) => setNewProjTemplateId(e.target.value)}
                style={{ padding: '8px 10px', borderRadius: 7, backgroundColor: '#181820', border: '1px solid #333', color: '#38bdf8', fontSize: 12, outline: 'none' }}
              >
                {STARTER_PROJECTS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.templateType} ({t.canvasTemplate.nodes.length} nodes)
                  </option>
                ))}
                <option value="blank">Blank Procedural Canvas</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button
                onClick={() => setIsNewModalOpen(false)}
                style={{ padding: '7px 14px', borderRadius: 7, backgroundColor: '#1c1c24', border: '1px solid #333', color: '#ccc', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProject}
                disabled={!newProjName.trim()}
                className="btn-gold-gradient"
                style={{ padding: '7px 16px', borderRadius: 7, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
              >
                Create Project &amp; Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectTrackerView;
