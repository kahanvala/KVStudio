import React, { useState } from 'react';
import {
  KanbanSquare,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Film,
  Layers,
  ArrowRight,
  Sliders,
  Send,
  Trash2,
  Calendar,
  FolderKanban,
} from 'lucide-react';

export function ProjectTrackerView({ onOpenCanvas, showToast }) {
  const [projects, setProjects] = useState([
    {
      id: 'proj_1',
      title: 'Cinematic VFX: Deep Space Meteor Impact',
      client: 'VFX Community Showcase',
      shotCode: 'SH_040_METEOR_STRIKE',
      frameRange: '1001 - 1145 (145 Frames)',
      fps: 24,
      status: 'In Progress',
    },
    {
      id: 'proj_2',
      title: 'Game Rig: Cyberpunk Vehicle Destruction',
      client: 'Unreal Engine 5 Live Asset',
      shotCode: 'SH_020_CYBER_CRASH',
      frameRange: '1001 - 1080 (80 Frames)',
      fps: 60,
      status: 'Review / QC',
    },
  ]);

  const [activeProjectId, setActiveProjectId] = useState('proj_1');
  const activeProj = projects.find((p) => p.id === activeProjectId) || projects[0];

  const [columns, setColumns] = useState([
    {
      id: 'col_backlog',
      title: 'CONCEPT & R&D',
      color: '#9ca3af',
      tasks: [
        {
          id: 'task_1',
          title: 'Design Procedural Rock Fracture SOP',
          priority: 'High',
          nodesRequired: ['voronoifracture', 'attribwrangle_debris', 'cluster_points'],
          estimatedSimTime: '45m GPU',
          assignee: 'Kahan Vala',
        },
      ],
    },
    {
      id: 'col_nodes',
      title: 'NODE SETUP & WIRING',
      color: '#fab50d',
      tasks: [
        {
          id: 'task_2',
          title: 'Sparse Gas Combustion & Emitter Rig',
          priority: 'Critical',
          nodesRequired: ['pyrosolver_sparse', 'gas_micro_solver', 'attrib_noise'],
          estimatedSimTime: '2h 15m',
          assignee: 'Kahan Vala',
        },
      ],
    },
    {
      id: 'col_sim',
      title: 'SIMULATION & CACHING',
      color: '#f97316',
      tasks: [
        {
          id: 'task_3',
          title: 'High-Res FLIP Splash & Foam Solver',
          priority: 'Normal',
          nodesRequired: ['flipsolver', 'whitewatersolver', 'vdb_mesher'],
          estimatedSimTime: '3h 40m',
          assignee: 'Kahan Vala',
        },
      ],
    },
    {
      id: 'col_lighting',
      title: 'HDRI LIGHTING & LOOKDEV',
      color: '#38bdf8',
      tasks: [
        {
          id: 'task_4',
          title: 'Space Nebula & Direct Sun RAT Lookdev',
          priority: 'High',
          nodesRequired: ['rat_dome_light', 'karma_materialx', 'beauty_aov'],
          estimatedSimTime: 'Real-time Karma GPU',
          assignee: 'Kahan Vala',
        },
      ],
    },
    {
      id: 'col_final',
      title: 'APPROVED / DELIVERED',
      color: '#10b981',
      tasks: [
        {
          id: 'task_5',
          title: 'Cosmic Starfield & Depth Fog Compositing',
          priority: 'Normal',
          nodesRequired: ['cop2_atmosphere', 'deep_merge', 'export_exr'],
          estimatedSimTime: 'Final Render Done',
          assignee: 'Kahan Vala',
        },
      ],
    },
  ]);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedColumn, setSelectedColumn] = useState('col_nodes');

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    const newTask = {
      id: `task_${Date.now()}`,
      title: newTaskTitle.trim(),
      priority: 'Normal',
      nodesRequired: ['attribwrangle_custom', 'null_out'],
      estimatedSimTime: 'TBD',
      assignee: 'Kahan Vala',
    };

    setColumns((prev) =>
      prev.map((c) => (c.id === selectedColumn ? { ...c, tasks: [newTask, ...c.tasks] } : c))
    );
    setNewTaskTitle('');
    if (showToast) showToast('Task added to pipeline board!', 'success');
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
      }}
    >
      {/* Top Project Header Banner */}
      <div
        style={{
          padding: '16px 24px',
          backgroundColor: '#0d0d10',
          borderBottom: '1px solid rgba(250, 181, 13, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#ffffff' }}>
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
              Frame Range: <span style={{ color: '#e5e7eb', fontFamily: 'var(--font-mono)' }}>{activeProj.frameRange}</span> • {activeProj.fps} FPS • Client: {activeProj.client}
            </div>
          </div>
        </div>

        {/* Project Switcher & Open Canvas Action */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <select
            value={activeProjectId}
            onChange={(e) => setActiveProjectId(e.target.value)}
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              backgroundColor: '#161619',
              border: '1px solid #333',
              color: '#fab50d',
              fontSize: 12,
              fontWeight: 700,
              outline: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
            }}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.shotCode} - {p.title.slice(0, 24)}...
              </option>
            ))}
          </select>

          {/* Delete Project Button */}
          {projects.length > 1 && (
            <button
              onClick={() => {
                if (window.confirm(`Are you sure you want to delete project "${activeProj.title}"?`)) {
                  const remaining = projects.filter((p) => p.id !== activeProjectId);
                  setProjects(remaining);
                  setActiveProjectId(remaining[0].id);
                  if (showToast) showToast('Project deleted successfully', 'info');
                }
              }}
              title="Delete Active Project"
              style={{
                padding: '7px 10px',
                borderRadius: 8,
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#ef4444',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Trash2 style={{ width: 14, height: 14 }} />
              <span>Delete Project</span>
            </button>
          )}

          {/* New Project Button */}
          <button
            onClick={() => {
              const name = window.prompt('Enter new Project / Shot Title:');
              if (name && name.trim()) {
                const newP = {
                  id: `proj_${Date.now()}`,
                  title: name.trim(),
                  client: 'Internal Production',
                  shotCode: `SH_0${projects.length + 1}0_FX`,
                  frameRange: '1001 - 1100 (100 Frames)',
                  fps: 24,
                  status: 'In Progress',
                };
                setProjects((prev) => [...prev, newP]);
                setActiveProjectId(newP.id);
                if (showToast) showToast('Created new VFX project!', 'success');
              }
            }}
            title="Create New Project"
            style={{
              padding: '7px 10px',
              borderRadius: 8,
              backgroundColor: '#18181c',
              border: '1px solid #333',
              color: '#fab50d',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Plus style={{ width: 14, height: 14 }} />
            <span>New Project</span>
          </button>

          <button
            onClick={() => {
              if (onOpenCanvas) onOpenCanvas();
            }}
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
            <span>OPEN PROCEDURAL CANVAS</span>
          </button>
        </div>
      </div>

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
          placeholder="New node deliverable or FX task (e.g. Build Pyro Shockwave Solver)..."
          style={{
            flex: 1,
            maxWidth: 480,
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
          {columns.map((c) => (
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
        {columns.map((col) => (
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
            {/* Column Header */}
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

            {/* Task Cards */}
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
                  <span style={{ fontSize: 10, color: '#777', fontFamily: 'var(--font-mono)' }}>
                    {task.assignee}
                  </span>
                </div>

                <div style={{ fontSize: 12.5, fontWeight: 700, color: '#ffffff', lineHeight: 1.35 }}>
                  {task.title}
                </div>

                {/* Nodes required badges */}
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
                    onClick={() => {
                      if (onOpenCanvas) onOpenCanvas();
                    }}
                    title="Inspect on Procedural Canvas"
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
    </div>
  );
}

export default ProjectTrackerView;
