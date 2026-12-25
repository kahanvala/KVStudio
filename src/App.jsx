import React, { useState, useEffect, useRef } from 'react';

class WorkspaceErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, color: '#f87171', backgroundColor: '#0b0b0e', height: '100%', fontFamily: 'monospace' }}>
          <h3 style={{ color: '#fab50d', marginBottom: 8 }}>KV Studio Workspace Error</h3>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{String(this.state.error?.stack || this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import { PromptSection } from './components/PromptSection';
import { CodeEditor } from './components/CodeEditor';
import { NodeSetupViewer } from './components/NodeSetupViewer';
import { AiChatCopilot } from './components/AiChatCopilot';
import { ResizableSplitter } from './components/ResizableSplitter';
import { LibrarySection } from './components/LibrarySection';
import { MyCodesModal } from './components/MyCodesModal';
import { SettingsModal } from './components/SettingsModal';
import { HoudiniBridgeModal } from './components/HoudiniBridgeModal';
import { FullLibraryView } from './components/FullLibraryView';
import { FullNodeSetupView } from './components/FullNodeSetupView';
import { DashboardView } from './components/DashboardView';
import { HdriGeneratorView } from './components/HdriGeneratorView';
import { TabBar } from './components/TabBar';
import { CanvasView } from './components/CanvasView';
import { ProjectTrackerView } from './components/ProjectTrackerView';
import { Toast } from './components/Toast';

import {
  initDatabase,
  getTotalSnippetCount,
  getCategories,
  searchSnippets,
  getMyCodes,
  saveToMyCodes,
  toggleFavorite,
  deleteMyCode,
  updateMyCode,
} from './services/db';
import { generateVexCode, detectSolverContext } from './services/llmEngine';

export function App() {
  // Browser-Style Dynamic Multi-Tabs
  const [tabs, setTabs] = useState(() => {
    try {
      const saved = localStorage.getItem('kv_studio_tabs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [
      { id: 'tab_canvas_1', type: 'canvas', title: 'KV Studio Canvas (Procedural Board)' },
      { id: 'tab_tracker_1', type: 'tracker', title: 'Project & Shot Tracker' },
      { id: 'tab_generator_1', type: 'generator', title: 'AI VEX Generator' },
      { id: 'tab_library_1', type: 'library', title: 'VEX Library (10K+)' },
      { id: 'tab_hdris_1', type: 'hdris', title: 'HDRI Library (4K)' },
    ];
  });

  const [activeTabId, setActiveTabId] = useState(() => {
    return 'tab_canvas_1';
  });

  // Canvas Persistent State
  const [canvasData, setCanvasData] = useState(() => {
    try {
      const saved = localStorage.getItem('kv_studio_canvas_data');
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });
  const [activeCanvasProjectId, setActiveCanvasProjectId] = useState(null);
  const [canvasVersion, setCanvasVersion] = useState(0);

  const handleUpdateCanvas = (data) => {
    setCanvasData(data);
    try {
      localStorage.setItem('kv_studio_canvas_data', JSON.stringify(data));
      if (activeCanvasProjectId) {
        const mapRaw = localStorage.getItem('kv_studio_project_canvases_v1');
        const map = mapRaw ? JSON.parse(mapRaw) : {};
        map[activeCanvasProjectId] = data;
        localStorage.setItem('kv_studio_project_canvases_v1', JSON.stringify(map));
      }
    } catch {}
  };

  const handleLoadProjectCanvas = (proj, projectCanvasData, isFreshReset = false) => {
    setActiveCanvasProjectId(proj.id);
    setCanvasData(projectCanvasData);
    setCanvasVersion((v) => v + 1);
    try {
      localStorage.setItem('kv_studio_canvas_data', JSON.stringify(projectCanvasData));
    } catch {}

    let cTab = tabs.find((t) => t.type === 'canvas');
    if (!cTab) {
      cTab = { id: `tab_canvas_${Date.now()}`, type: 'canvas', title: `Canvas: ${proj.shotCode}` };
      setTabs((prev) => [...prev, cTab]);
    } else {
      setTabs((prev) =>
        prev.map((t) => (t.id === cTab.id ? { ...t, title: `Canvas: ${proj.shotCode}` } : t))
      );
    }
    setActiveTabId(cTab.id);
    showToast(
      isFreshReset
        ? `Loaded fresh "${proj.templateType}" node template into Canvas!`
        : `Opened canvas setup for "${proj.shotCode}"`,
      'success',
      'Project Canvas Ready'
    );
  };

  const handleSelectTab = (tabId) => {
    setActiveTabId(tabId);
  };

  const handleCloseTab = (tabId) => {
    if (tabs.length <= 1) return;
    const nextTabs = tabs.filter((t) => t.id !== tabId);
    setTabs(nextTabs);
    try {
      localStorage.setItem('kv_studio_tabs', JSON.stringify(nextTabs));
    } catch {}
    if (activeTabId === tabId) {
      setActiveTabId(nextTabs[0].id);
    }
  };

  const handleNewTab = (type, label) => {
    const newTab = {
      id: `tab_${type}_${Date.now()}`,
      type,
      title: label,
    };
    const nextTabs = [...tabs, newTab];
    setTabs(nextTabs);
    setActiveTabId(newTab.id);
    try {
      localStorage.setItem('kv_studio_tabs', JSON.stringify(nextTabs));
    } catch {}
  };

  const handleSidebarTabChange = (navId) => {
    let existing = tabs.find((t) => t.type === navId);
    if (existing) {
      setActiveTabId(existing.id);
    } else {
      const titles = {
        canvas: 'KV Studio Canvas (Procedural Board)',
        tracker: 'Project & Shot Tracker',
        library: 'VEX Library (10K+)',
        hdris: 'HDRI Library (4K)',
        generator: 'AI VEX Generator',
      };
      handleNewTab(navId, titles[navId] || 'Workspace Tab');
    }
  };

  const handleSendSnippetToCanvas = (snippet) => {
    if (!snippet) return;
    const cat = snippet.node_type?.includes('DOP') ? 'DOP' : snippet.node_type?.includes('POP') ? 'POP' : 'SOP';
    const newNode = {
      id: `node_${Date.now()}`,
      title: snippet.title?.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase() || 'vex_node',
      category: cat,
      nodeType: 'wrangle',
      houdiniNodeType: snippet.node_type || 'Attribute Wrangle',
      x: 350 + Math.random() * 80,
      y: 180 + Math.random() * 80,
      width: 270,
      height: 170,
      code: snippet.code || '// VEX Snippet',
      flags: { display: true, bypass: false, template: false },
      color: cat === 'DOP' ? '#f97316' : cat === 'POP' ? '#10b981' : '#fab50d',
    };

    setCanvasData((prev) => {
      const updated = {
        ...(prev || {}),
        nodes: [...(prev?.nodes || []), newNode],
      };
      try {
        localStorage.setItem('kv_studio_canvas_data', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    let canvasTab = tabs.find((t) => t.type === 'canvas');
    if (!canvasTab) {
      canvasTab = { id: `tab_canvas_${Date.now()}`, type: 'canvas', title: 'KV Studio Canvas (Procedural Board)' };
      setTabs((prev) => [...prev, canvasTab]);
    }
    setActiveTabId(canvasTab.id);
    showToast(`Added "${snippet.title}" to Procedural Canvas!`, 'success', 'Canvas Node Added');
  };

  const handleSendHdriToCanvas = (hdri) => {
    if (!hdri) return;
    const src = hdri.card_img?.startsWith('data:') ? hdri.card_img : (hdri.cardDataUrl || hdri.card_img || './hdris/misty_green_forest_card.jpg');
    const newRef = {
      id: `ref_${Date.now()}`,
      title: `${hdri.title} (Lookdev Card)`,
      src: src,
      x: 420 + Math.random() * 60,
      y: 160 + Math.random() * 60,
      width: 320,
      height: 200,
      opacity: 1.0,
    };

    setCanvasData((prev) => {
      const updated = {
        ...(prev || {}),
        references: [...(prev?.references || []), newRef],
      };
      try {
        localStorage.setItem('kv_studio_canvas_data', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    let canvasTab = tabs.find((t) => t.type === 'canvas');
    if (!canvasTab) {
      canvasTab = { id: `tab_canvas_${Date.now()}`, type: 'canvas', title: 'KV Studio Canvas (Procedural Board)' };
      setTabs((prev) => [...prev, canvasTab]);
    }
    setActiveTabId(canvasTab.id);
    showToast(`Pinned "${hdri.title}" lookdev card to Canvas!`, 'success', 'Reference Pinned');
  };

  const handleSendCodeToGenerator = (code) => {
    if (code) {
      setEditorCode(code);
    }
    let genTab = tabs.find((t) => t.type === 'generator');
    if (!genTab) {
      genTab = { id: `tab_generator_${Date.now()}`, type: 'generator', title: 'AI VEX Generator' };
      setTabs((prev) => [...prev, genTab]);
    }
    setActiveTabId(genTab.id);
    showToast('Node code loaded into AI VEX Generator!', 'info');
  };

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0] || { type: 'canvas' };

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  // Data
  const [categories, setCategories] = useState([]);
  const [snippets, setSnippets] = useState([]);
  const [myCodes, setMyCodes] = useState([]);
  const [totalDbCount, setTotalDbCount] = useState(1000000);

  // Active Selected Snippet / Editor State
  const [currentSnippet, setCurrentSnippet] = useState(null);
  const [editorCode, setEditorCode] = useState('');

  // Premiere Pro Style Resizable Window States (Persisted in localStorage)
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const s = localStorage.getItem('vex_sidebar_width');
    return s ? parseFloat(s) : 210;
  });
  const [leftWidthPercent, setLeftWidthPercent] = useState(() => {
    const s = localStorage.getItem('vex_split_lr');
    return s ? parseFloat(s) : 60;
  });
  const [editorHeightPercent, setEditorHeightPercent] = useState(() => {
    const s = localStorage.getItem('vex_split_editor');
    return s ? parseFloat(s) : 58;
  });

  const workspaceRef = useRef(null);
  const leftColRef = useRef(null);

  const handleSidebarResize = (delta) => {
    setSidebarWidth((prev) => {
      const next = Math.min(Math.max(prev + delta, 64), 360);
      localStorage.setItem('vex_sidebar_width', next);
      return next;
    });
  };

  const handleLRResize = (delta) => {
    if (!workspaceRef.current) return;
    const width = workspaceRef.current.clientWidth;
    if (!width) return;
    const deltaPercent = (delta / width) * 100;
    setLeftWidthPercent((prev) => {
      const next = Math.min(Math.max(prev + deltaPercent, 25), 80);
      localStorage.setItem('vex_split_lr', next);
      return next;
    });
  };

  const handleEditorCopilotResize = (delta) => {
    if (!leftColRef.current) return;
    const height = leftColRef.current.clientHeight;
    if (!height) return;
    const deltaPercent = (delta / height) * 100;
    setEditorHeightPercent((prev) => {
      const next = Math.min(Math.max(prev + deltaPercent, 25), 82);
      localStorage.setItem('vex_split_editor', next);
      return next;
    });
  };

  // Modals & UI States
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [isMyCodesOpen, setIsMyCodesOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHoudiniBridgeOpen, setIsHoudiniBridgeOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success', title = '') => {
    setToast({ message, type, title });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    async function setup() {
      try {
        await initDatabase();
        const total = await getTotalSnippetCount();
        setTotalDbCount(total);
        const cats = await getCategories();
        setCategories(cats);

        const loadedSnippets = await searchSnippets({ limit: 120 });
        setSnippets(loadedSnippets);

        const savedUserCodes = await getMyCodes();
        setMyCodes(savedUserCodes);

        const defaultItem =
          loadedSnippets.find((s) => s.title.toLowerCase().includes('noise-based')) ||
          loadedSnippets[0];

        if (defaultItem) {
          setCurrentSnippet(defaultItem);
          setEditorCode(defaultItem.code);
        }
      } catch (err) {
        console.error('Initialization error:', err);
      }
    }
    setup();
  }, []);

  useEffect(() => {
    async function refilter() {
      const results = await searchSnippets({
        query: searchQuery,
        context: activeFilter,
        limit: 120,
      });
      setSnippets(results);
    }
    refilter();
  }, [searchQuery, activeFilter]);

  const handleGenerate = async (prompt) => {
    if (!prompt || !prompt.trim()) return;
    setIsGenerating(true);

    try {
      const savedConfig = localStorage.getItem('vex_settings');
      let model = 'qwen2.5-coder:7b';
      let llmUrl = 'http://127.0.0.1:11434';
      if (savedConfig) {
        try {
          const parsed = JSON.parse(savedConfig);
          model = parsed.modelName || model;
          llmUrl = parsed.llmUrl || llmUrl;
        } catch (e) {}
      }

      const generated = await generateVexCode({
        prompt,
        context: activeFilter || currentSnippet?.context || 'SOPs',
        model,
        llmUrl,
        onToken: (partial) => {
          setEditorCode(partial);
        },
      });

      if (generated && generated.code) {
        setCurrentSnippet(generated);
        setEditorCode(generated.code);

        await saveToMyCodes({
          ...generated,
          prompt,
        });
        const updatedUserCodes = await getMyCodes();
        setMyCodes(updatedUserCodes);

        showToast(
          `Generated "${generated.title}" (${generated.engineSource || 'VEX AI Engine'}) and saved to My Codes!`,
          'success',
          'VEX Generation Complete'
        );
      } else {
        showToast('Could not produce VEX code for prompt. Please try rephrasing.', 'error', 'Error');
      }
    } catch (err) {
      console.error('Generation error:', err);
      showToast('Generation error occurred. Check console or try again.', 'error', 'Error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickInsert = (snippet) => {
    if (!snippet) return;
    setCurrentSnippet(snippet);
    setEditorCode(snippet.code);
    let genTab = tabs.find((t) => t.type === 'generator');
    if (!genTab) {
      genTab = { id: `tab_generator_${Date.now()}`, type: 'generator', title: 'AI VEX Generator' };
      setTabs((prev) => [...prev, genTab]);
    }
    setActiveTabId(genTab.id);
    showToast(`Loaded "${snippet.title}" into VEX Editor!`, 'success');
  };

  const handleHoudiniPush = () => {
    setIsHoudiniBridgeOpen(true);
  };

  const handleToggleFavorite = async (id, isMyCode = false) => {
    await toggleFavorite(id, isMyCode);
    if (isMyCode) {
      const updated = await getMyCodes();
      setMyCodes(updated);
    } else {
      const refetched = await searchSnippets({
        query: searchQuery,
        context: activeFilter,
        limit: 120,
      });
      setSnippets(refetched);
    }
  };

  const handleDeleteUserCode = async (id) => {
    await deleteMyCode(id);
    const updated = await getMyCodes();
    setMyCodes(updated);
    showToast('Deleted snippet from My Codes.', 'info');
  };

  const handleUpdateUserCode = async (id, data) => {
    await updateMyCode(id, data);
    const updated = await getMyCodes();
    setMyCodes(updated);
    showToast('Updated snippet.', 'success');
  };

  const handleUpdatePush = async () => {
    setIsPushing(true);
    try {
      const liveSolver = detectSolverContext('', editorCode);
      const payload = {
        action: 'update_wrangle',
        code: editorCode,
        title: currentSnippet?.title || 'Updated VEX Wrangle',
        context: liveSolver.context || currentSnippet?.context || 'SOPs',
        node_type: liveSolver.nodeType || currentSnippet?.node_type || 'attribwrangle',
        runOver: liveSolver.runOver || currentSnippet?.run_over || 'Points',
        solver_type: liveSolver.solver,
        create_spare_parms: true,
      };

      if (window.electronAPI?.pushToHoudini) {
        const res = await window.electronAPI.pushToHoudini(payload);
        if (res?.success) {
          showToast('Updated active Wrangle and synced spare parameters in Houdini!', 'success', 'Houdini Live Push');
          return { success: true };
        } else {
          if (window.electronAPI?.copyToClipboard) {
            await window.electronAPI.copyToClipboard(editorCode);
          } else if (navigator.clipboard) {
            await navigator.clipboard.writeText(editorCode);
          }
          showToast('Updated code copied to clipboard (Start Houdini Bridge for 1-click sync).', 'info', 'Clipboard Ready');
          return { success: false, fallback: true };
        }
      } else {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(editorCode);
        }
        showToast('Updated code copied to clipboard.', 'info');
        return { success: false, fallback: true };
      }
    } catch (err) {
      console.error('Update push error:', err);
      showToast('Push failed. Please check Houdini bridge connection.', 'error');
      return { success: false, error: err };
    } finally {
      setIsPushing(false);
    }
  };

  return (
    <div className="app-container">
      {/* 1. Custom Title Bar */}
      <TitleBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onSelectSnippet={(snippet) => {
          handleQuickInsert(snippet);
        }}
        allSnippets={snippets}
        onOpenMyCodes={() => setIsMyCodesOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Workspace Frame */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* 2. Left Sidebar Navigation (Adjustable Width) */}
        <Sidebar
          currentTab={activeTab.type}
          width={sidebarWidth}
          onTabChange={(tab) => {
            if (tab === 'my_codes') {
              setIsMyCodesOpen(true);
            } else {
              handleSidebarTabChange(tab);
            }
          }}
          onOpenGpuModal={() => setIsSettingsOpen(true)}
        />

        {/* Premiere Pro Vertical Splitter between Sidebar and Main Content */}
        <ResizableSplitter
          direction="vertical"
          onResize={handleSidebarResize}
          onReset={() => {
            setSidebarWidth(210);
            localStorage.setItem('vex_sidebar_width', 210);
          }}
          title="Drag to resize Sidebar (Double-click to reset)"
        />

        {/* 3. Center Workspace Content */}
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            backgroundColor: '#000000',
          }}
        >
          {/* Browser-Style Dynamic Tab Bar */}
          <TabBar
            tabs={tabs}
            activeTabId={activeTabId}
            onSelectTab={handleSelectTab}
            onCloseTab={handleCloseTab}
            onNewTab={handleNewTab}
          />

          {/* Tab 1: Procedural Canvas for Houdini */}
          {activeTab.type === 'canvas' && (
            <div style={{ flex: 1, width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
              <WorkspaceErrorBoundary>
                <CanvasView
                  key={`canvas_ver_${canvasVersion}`}
                  canvasData={canvasData}
                  onUpdateCanvas={handleUpdateCanvas}
                  onSendToGenerator={handleSendCodeToGenerator}
                  showToast={showToast}
                />
              </WorkspaceErrorBoundary>
            </div>
          )}

          {/* Tab 2: Project & Shot Tracker */}
          {activeTab.type === 'tracker' && (
            <div style={{ flex: 1, width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
              <ProjectTrackerView
                onLoadProjectCanvas={handleLoadProjectCanvas}
                onOpenCanvas={() => {
                  let cTab = tabs.find((t) => t.type === 'canvas');
                  if (!cTab) {
                    cTab = { id: `tab_canvas_${Date.now()}`, type: 'canvas', title: 'KV Studio Canvas (Procedural Board)' };
                    setTabs((prev) => [...prev, cTab]);
                  }
                  setActiveTabId(cTab.id);
                }}
                showToast={showToast}
              />
            </div>
          )}

          {/* Tab 3: AI VEX Generator Workstation */}
          {activeTab.type === 'generator' && (
            <div
              style={{
                flex: 1,
                padding: '12px 18px 16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                overflow: 'hidden',
              }}
            >
              {/* Feature 2: Prompt Input + Gradient GENERATE button */}
              <PromptSection
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
                activeContext={activeFilter}
              />

              {/* Premiere Pro Style Fully Adjustable Workstation */}
              <div
                ref={workspaceRef}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'row',
                  overflow: 'hidden',
                  minHeight: 0,
                  position: 'relative',
                }}
              >
                {/* Left Column: Code Editor + AI Copilot Chat Interface */}
                <div
                  ref={leftColRef}
                  style={{
                    width: `${leftWidthPercent}%`,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    height: '100%',
                  }}
                >
                  {/* Top: Code Editor */}
                  <div
                    style={{
                      height: `${editorHeightPercent}%`,
                      minHeight: 140,
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                    }}
                  >
                    <CodeEditor
                      code={editorCode}
                      onCodeChange={setEditorCode}
                      onHoudiniPush={handleHoudiniPush}
                      isPushing={isPushing}
                    />
                  </div>

                  {/* Premiere Pro Horizontal Splitter between Editor and AI Copilot */}
                  <ResizableSplitter
                    direction="horizontal"
                    onResize={handleEditorCopilotResize}
                    onReset={() => {
                      setEditorHeightPercent(58);
                      localStorage.setItem('vex_split_editor', 58);
                    }}
                    title="Drag to resize Code Editor vs AI Copilot (Double-click to reset)"
                  />

                  {/* Bottom: AI Copilot Chat */}
                  <div
                    style={{
                      height: `${100 - editorHeightPercent}%`,
                      minHeight: 140,
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                    }}
                  >
                    <AiChatCopilot
                      currentCode={editorCode}
                      onCodeUpdated={(newCode) => {
                        setEditorCode(newCode);
                        showToast('AI Copilot updated VEX code & exposed spare parameters!', 'success');
                      }}
                      snippet={currentSnippet}
                      onUpdatePush={handleUpdatePush}
                      isPushing={isPushing}
                    />
                  </div>
                </div>

                {/* Premiere Pro Vertical Splitter between Left Workstation and Node Network Flow */}
                <ResizableSplitter
                  direction="vertical"
                  onResize={handleLRResize}
                  onReset={() => {
                    setLeftWidthPercent(60);
                    localStorage.setItem('vex_split_lr', 60);
                  }}
                  title="Drag to resize Editor vs Node Network (Double-click to reset)"
                />

                {/* Right Column: Suggested Node Setup Flowchart & Parameter Inspector */}
                <div
                  style={{
                    width: `${100 - leftWidthPercent}%`,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    height: '100%',
                  }}
                >
                  <NodeSetupViewer
                    snippet={currentSnippet}
                    code={editorCode}
                    onOpenBridge={() => setIsHoudiniBridgeOpen(true)}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab.type === 'library' && (
            <FullLibraryView
              categories={categories}
              snippets={snippets}
              onSelectSnippet={setCurrentSnippet}
              onQuickInsert={(snip) => {
                handleQuickInsert(snip);
                let gTab = tabs.find((t) => t.type === 'generator');
                if (!gTab) {
                  gTab = { id: `tab_gen_${Date.now()}`, type: 'generator', title: 'AI VEX Generator' };
                  setTabs((prev) => [...prev, gTab]);
                }
                setActiveTabId(gTab.id);
              }}
              onToggleFavorite={handleToggleFavorite}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              onSendToCanvas={handleSendSnippetToCanvas}
            />
          )}

          {activeTab.type === 'hdris' && (
            <HdriGeneratorView
              onPushSuccess={(msg) => showToast(msg, 'success', 'Houdini Dome Light')}
              showToast={showToast}
              onSendToCanvas={handleSendHdriToCanvas}
            />
          )}

          {activeTab.type === 'settings' && (
            <div style={{ flex: 1, padding: 24 }}>
              <SettingsModal
                isOpen={true}
                onClose={() => handleSelectTab(tabs[0]?.id || '')}
                onSaveConfig={() => showToast('Configuration saved successfully!', 'success')}
              />
            </div>
          )}
        </main>
      </div>

      {/* Floating Modals */}
      <MyCodesModal
        isOpen={isMyCodesOpen}
        onClose={() => setIsMyCodesOpen(false)}
        myCodes={myCodes}
        onSelectSnippet={(s) => {
          handleQuickInsert(s);
          setIsMyCodesOpen(false);
        }}
        onDeleteSnippet={handleDeleteUserCode}
        onToggleFavorite={handleToggleFavorite}
        onUpdateSnippet={handleUpdateUserCode}
        onHoudiniPush={handleHoudiniPush}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSaveConfig={() => showToast('Configuration saved successfully!', 'success')}
      />

      <HoudiniBridgeModal
        isOpen={isHoudiniBridgeOpen}
        onClose={() => setIsHoudiniBridgeOpen(false)}
        snippet={currentSnippet}
        editorCode={editorCode}
        onPushSuccess={(msg) => showToast(msg, 'success', 'Houdini Live Bridge')}
      />

      {/* Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
export default App;
