// Builds a complete, self-contained Houdini Python (hou) script for ALL KV Studio Canvas entities:
// SOP/DOP/POP Wrangles, Sketch Pen, Paint Board, Solid Shapes, Outline Shapes, Rich Notes,
// Link Embeds, File Embeds, Backdrop Containers (NetworkBoxes), Sticky Notes, and Wires.

function hexToRgbTuple(hex = '#fab50d') {
  const clean = (hex || '#fab50d').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return '(0.98, 0.71, 0.05)';
  return `(${(r / 255).toFixed(3)}, ${(g / 255).toFixed(3)}, ${(b / 255).toFixed(3)})`;
}

function pyStr(val = '') {
  return JSON.stringify(String(val ?? ''));
}

function sanitizeHoudiniName(name = 'kv_node', fallback = 'kv_node') {
  let clean = String(name || fallback).replace(/[^a-zA-Z0-9_]/g, '_');
  if (!clean || /^[0-9]/.test(clean)) clean = `kv_${clean || fallback}`;
  return clean.slice(0, 48);
}

// Self-contained Python helper block included once at top of generated script
const HOUDINI_KV_RUNTIME_HEADER = `import hou, json, os, base64, webbrowser, tempfile

def _kv_rgb_from_hex(hx):
    hx = (hx or '#fab50d').lstrip('#')
    if len(hx) == 3:
        hx = ''.join(c*2 for c in hx)
    if len(hx) < 6:
        hx = hx.ljust(6, '0')
    try:
        return (int(hx[0:2], 16)/255.0, int(hx[2:4], 16)/255.0, int(hx[4:6], 16)/255.0)
    except Exception:
        return (0.98, 0.71, 0.05)

_KV_OPEN_WINDOW_CALLBACK = r'''
import hou, json, os, base64, webbrowser, tempfile

def _get_qt():
    try:
        from PySide6 import QtWidgets, QtCore, QtGui
        return QtWidgets, QtCore, QtGui
    except ImportError:
        from PySide2 import QtWidgets, QtCore, QtGui
        return QtWidgets, QtCore, QtGui

node = hou.pwd()
ntype = node.parm('kv_node_type').eval() if node.parm('kv_node_type') else 'node'
title = node.parm('kv_title').eval() if node.parm('kv_title') else node.name()
signal_lbl = node.parm('kv_signal').eval() if node.parm('kv_signal') else 'none'

QtWidgets, QtCore, QtGui = _get_qt()

class KVNodeInspectorDialog(QtWidgets.QDialog):
    def __init__(self, target_node, parent=None):
        super().__init__(parent)
        self.target_node = target_node
        self.setWindowTitle(f"KV Studio Window — {title} [{ntype.upper()}]")
        self.resize(640, 480)
        self.setStyleSheet("""
            QDialog { background-color: #0b0b0f; color: #f3f4f6; font-family: 'Segoe UI', sans-serif; }
            QLabel { color: #e5e7eb; }
            QPushButton { background-color: #181820; border: 1px solid #fab50d; color: #fab50d; padding: 6px 12px; border-radius: 6px; font-weight: bold; }
            QPushButton:hover { background-color: #fab50d; color: #000000; }
            QTextEdit, QLineEdit { background-color: #111117; border: 1px solid #333; color: #fff; border-radius: 6px; padding: 6px; }
        """)
        layout = QtWidgets.QVBoxLayout(self)

        hdr = QtWidgets.QLabel(f"<b style='color:#fab50d;font-size:15px;'>KV STUDIO — {title}</b> <span style='color:#9ca3af;'>({ntype}) | Signal: {signal_lbl}</span>")
        layout.addWidget(hdr)

        if ntype in ('sketch_pen', 'paint'):
            b64_parm = target_node.parm('kv_image_b64')
            b64_val = b64_parm.eval() if b64_parm else ''
            canvas_lbl = QtWidgets.QLabel()
            canvas_lbl.setAlignment(QtCore.Qt.AlignCenter)
            canvas_lbl.setStyleSheet("background-color:#0e0e13; border:1px solid #333; border-radius:8px;")
            pix = QtGui.QPixmap()
            if b64_val and 'base64,' in b64_val:
                raw = base64.b64decode(b64_val.split('base64,', 1)[1])
                pix.loadFromData(raw, 'PNG')
            elif b64_val:
                try:
                    pix.loadFromData(base64.b64decode(b64_val), 'PNG')
                except Exception:
                    pass
            if not pix.isNull():
                canvas_lbl.setPixmap(pix.scaled(580, 340, QtCore.Qt.KeepAspectRatio, QtCore.Qt.SmoothTransformation))
            else:
                canvas_lbl.setText("No strokes drawn yet. Draw in KV Studio or save a PNG snapshot.")
            layout.addWidget(canvas_lbl, 1)

        elif ntype in ('shapes', 'outline'):
            sh = target_node.parm('kv_shape').eval() if target_node.parm('kv_shape') else 'circle'
            col_hex = target_node.parm('kv_accent_hex').eval() if target_node.parm('kv_accent_hex') else '#fab50d'
            is_out = (ntype == 'outline')
            info_lbl = QtWidgets.QLabel(f"Shape: <b>{sh.upper()}</b> | Mode: <b>{'Outline Wireframe' if is_out else 'Solid Fill'}</b> | Color: <b>{col_hex}</b>")
            layout.addWidget(info_lbl)
            preview = QtWidgets.QLabel()
            preview.setAlignment(QtCore.Qt.AlignCenter)
            pm = QtGui.QPixmap(260, 260)
            pm.fill(QtGui.QColor('#0e0e13'))
            painter = QtGui.QPainter(pm)
            painter.setRenderHint(QtGui.QPainter.Antialiasing)
            qc = QtGui.QColor(col_hex)
            if is_out:
                painter.setPen(QtGui.QPen(qc, 5))
                painter.setBrush(QtCore.Qt.NoBrush)
            else:
                painter.setPen(QtCore.Qt.NoPen)
                painter.setBrush(QtGui.QBrush(qc))
            if sh == 'circle':
                painter.drawEllipse(30, 30, 200, 200)
            elif sh == 'square':
                painter.drawRoundedRect(35, 35, 190, 190, 14, 14)
            elif sh == 'triangle':
                painter.drawPolygon(QtGui.QPolygon([QtCore.QPoint(130, 25), QtCore.QPoint(230, 225), QtCore.QPoint(30, 225)]))
            elif sh == 'diamond':
                painter.drawPolygon(QtGui.QPolygon([QtCore.QPoint(130, 20), QtCore.QPoint(235, 130), QtCore.QPoint(130, 240), QtCore.QPoint(25, 130)]))
            elif sh == 'hexagon':
                painter.drawPolygon(QtGui.QPolygon([QtCore.QPoint(130, 20), QtCore.QPoint(225, 75), QtCore.QPoint(225, 185), QtCore.QPoint(130, 240), QtCore.QPoint(35, 185), QtCore.QPoint(35, 75)]))
            elif sh == 'star':
                painter.drawPolygon(QtGui.QPolygon([QtCore.QPoint(130, 22), QtCore.QPoint(160, 91), QtCore.QPoint(234, 98), QtCore.QPoint(177, 147), QtCore.QPoint(195, 225), QtCore.QPoint(130, 186), QtCore.QPoint(65, 225), QtCore.QPoint(83, 147), QtCore.QPoint(26, 98), QtCore.QPoint(100, 91)]))
            elif sh == 'line':
                painter.setPen(QtGui.QPen(qc, 8))
                painter.drawLine(35, 220, 225, 40)
            else:
                painter.drawPolygon(QtGui.QPolygon([QtCore.QPoint(30, 105), QtCore.QPoint(150, 105), QtCore.QPoint(150, 60), QtCore.QPoint(230, 130), QtCore.QPoint(150, 200), QtCore.QPoint(150, 155), QtCore.QPoint(30, 155)]))
            painter.end()
            preview.setPixmap(pm)
            layout.addWidget(preview, 1)

        elif ntype == 'notes':
            txt = target_node.parm('kv_note_text').eval() if target_node.parm('kv_note_text') else ''
            ed = QtWidgets.QTextEdit()
            ed.setPlainText(txt)
            layout.addWidget(ed, 1)
            btn_save = QtWidgets.QPushButton("Sync Note Text Back to Node")
            btn_save.clicked.connect(lambda: target_node.parm('kv_note_text').set(ed.toPlainText()))
            layout.addWidget(btn_save)

        elif ntype == 'link_embed':
            url_val = target_node.parm('kv_link_url').eval() if target_node.parm('kv_link_url') else ''
            plat = target_node.parm('kv_link_platform').eval() if target_node.parm('kv_link_platform') else 'Web Link'
            mtitle = target_node.parm('kv_link_title').eval() if target_node.parm('kv_link_title') else url_val
            layout.addWidget(QtWidgets.QLabel(f"Platform: <b style='color:#ec4899;'>{plat}</b>"))
            layout.addWidget(QtWidgets.QLabel(f"Title: <b>{mtitle}</b>"))
            url_box = QtWidgets.QLineEdit(url_val)
            layout.addWidget(url_box)
            btn_open = QtWidgets.QPushButton(f"Open {plat} Link in Browser")
            btn_open.clicked.connect(lambda: webbrowser.open(url_box.text().strip()))
            layout.addWidget(btn_open)
            layout.addStretch(1)

        elif ntype == 'file_embed':
            fpath = target_node.parm('kv_file_path').eval() if target_node.parm('kv_file_path') else ''
            layout.addWidget(QtWidgets.QLabel(f"Attached File: <b>{fpath or 'None selected'}</b>"))
            if fpath and os.path.exists(fpath) and os.path.splitext(fpath)[1].lower() in ('.png', '.jpg', '.jpeg', '.webp', '.bmp'):
                pm = QtGui.QPixmap(fpath)
                img_lbl = QtWidgets.QLabel()
                img_lbl.setAlignment(QtCore.Qt.AlignCenter)
                img_lbl.setPixmap(pm.scaled(560, 300, QtCore.Qt.KeepAspectRatio, QtCore.Qt.SmoothTransformation))
                layout.addWidget(img_lbl, 1)
            btn_launch = QtWidgets.QPushButton("Open File in Default Application")
            btn_launch.clicked.connect(lambda: os.startfile(fpath) if (fpath and os.path.exists(fpath)) else hou.ui.displayMessage("File path not found on disk."))
            layout.addWidget(btn_launch)
            layout.addStretch(1)

        else:
            code_val = target_node.parm('snippet').eval() if target_node.parm('snippet') else ''
            ed = QtWidgets.QTextEdit()
            ed.setPlainText(code_val)
            layout.addWidget(ed, 1)

        btn_close = QtWidgets.QPushButton("Close")
        btn_close.clicked.connect(self.accept)
        layout.addWidget(btn_close)

dlg = KVNodeInspectorDialog(node, hou.qt.mainWindow())
dlg.show()
'''

_KV_OPEN_URL_CB = "import hou, webbrowser; u = hou.pwd().parm('kv_link_url').eval(); webbrowser.open(u) if u else None"
_KV_OPEN_FILE_CB = "import hou, os; p = hou.pwd().parm('kv_file_path').eval(); os.startfile(p) if (p and os.path.exists(p)) else hou.ui.displayMessage('File path not found on disk: ' + str(p))"
_KV_SAVE_PNG_CB = r'''
import hou, base64, os
n = hou.pwd()
b64 = n.parm('kv_image_b64').eval()
if not b64:
    hou.ui.displayMessage('No drawing data found on this node.')
else:
    target = hou.ui.selectFile(title='Export KV Studio Drawing PNG', pattern='*.png', chooser_mode=hou.fileChooserMode.Write)
    if target:
        if not target.lower().endswith('.png'):
            target += '.png'
        raw = base64.b64decode(b64.split('base64,', 1)[1] if 'base64,' in b64 else b64)
        with open(target, 'wb') as f:
            f.write(raw)
        hou.ui.setStatusMessage('Saved PNG to ' + target)
'''

_KV_LOAD_ASSET_CB = r'''
import hou, os
n = hou.pwd()
p = n.parm('kv_file_path').eval()
if not p:
    hou.ui.displayMessage('Select a file path in the File Path field first.')
else:
    ext = os.path.splitext(p)[1].lower()
    parent = n.parent()
    pos = n.position() + hou.Vector2(0, -1.3)
    if ext in ('.hdr', '.exr', '.rat'):
        dome = hou.node('/obj').createNode('envlight', n.name() + '_dome')
        if dome.parm('env_map'):
            dome.parm('env_map').set(p)
        dome.moveToGoodPosition()
        hou.ui.setStatusMessage('Created Environment Light: ' + dome.path())
    elif ext in ('.abc',):
        al = parent.createNode('alembic', n.name() + '_abc')
        if al.parm('fileName'):
            al.parm('fileName').set(p)
        al.setPosition(pos)
    elif ext in ('.usd', '.usda', '.usdc'):
        usd = parent.createNode('usdimport', n.name() + '_usd')
        if usd.parm('filepath1'):
            usd.parm('filepath1').set(p)
        usd.setPosition(pos)
    else:
        fn = parent.createNode('file', n.name() + '_geo')
        if fn.parm('file'):
            fn.parm('file').set(p)
        fn.setPosition(pos)
'''

_KV_BUILD_SHAPE_CB = r'''
import hou
n = hou.pwd()
sh = n.parm('kv_shape').eval() if n.parm('kv_shape') else 'circle'
parent = n.parent()
pos = n.position() + hou.Vector2(0, -1.3)
if sh == 'circle':
    g = parent.createNode('circle', n.name() + '_circle')
    if g.parm('type'): g.parm('type').set(1)
elif sh == 'square':
    g = parent.createNode('grid', n.name() + '_square')
    if g.parm('rows'): g.parm('rows').set(2); g.parm('cols').set(2)
elif sh in ('triangle', 'hexagon', 'diamond'):
    g = parent.createNode('circle', n.name() + '_' + sh)
    if g.parm('type'): g.parm('type').set(1)
    divs = {'triangle': 3, 'diamond': 4, 'hexagon': 6}.get(sh, 6)
    if g.parm('divs'): g.parm('divs').set(divs)
else:
    g = parent.createNode('line', n.name() + '_' + sh)
g.setPosition(pos)
g.setDisplayFlag(True)
'''

def _kv_attach_parameter_window(node, meta):
    ptg = node.parmTemplateGroup()
    ntype = meta.get('nodeType', 'wrangle')
    folder = hou.FolderParmTemplate('kv_studio_tab', 'KV Studio Window', folder_type=hou.folderType.Tabs)

    folder.addParmTemplate(hou.LabelParmTemplate('kv_header', f"KV STUDIO — {meta.get('title', node.name())} ({ntype.upper()})"))
    folder.addParmTemplate(hou.StringParmTemplate('kv_node_type', 'Node Type', 1, default_value=(str(ntype),)))
    folder.addParmTemplate(hou.StringParmTemplate('kv_title', 'Canvas Title', 1, default_value=(str(meta.get('title', node.name())),)))
    folder.addParmTemplate(hou.StringParmTemplate('kv_signal', 'Signal / Dept', 1, default_value=(str(meta.get('signal', 'none')),)))
    folder.addParmTemplate(hou.StringParmTemplate('kv_accent_hex', 'Accent Color', 1, default_value=(str(meta.get('color', '#fab50d')),)))

    open_btn = hou.ButtonParmTemplate('kv_open_window', 'Open KV Studio Interactive Window')
    open_btn.setScriptCallback(_KV_OPEN_WINDOW_CALLBACK)
    open_btn.setScriptCallbackLanguage(hou.scriptLanguage.Python)
    folder.addParmTemplate(open_btn)

    if ntype in ('sketch_pen', 'paint'):
        folder.addParmTemplate(hou.StringParmTemplate('kv_brush_info', 'Brush / Tool Info', 1, default_value=(str(meta.get('brushInfo', '')),)))
        b64_parm = hou.StringParmTemplate('kv_image_b64', 'Embedded PNG Data', 1, default_value=(str(meta.get('imageDataUrl', '')),))
        folder.addParmTemplate(b64_parm)
        save_btn = hou.ButtonParmTemplate('kv_save_png', 'Export Drawing as PNG...')
        save_btn.setScriptCallback(_KV_SAVE_PNG_CB)
        save_btn.setScriptCallbackLanguage(hou.scriptLanguage.Python)
        folder.addParmTemplate(save_btn)

    elif ntype in ('shapes', 'outline'):
        sh_menu = hou.MenuParmTemplate(
            'kv_shape', 'Shape Geometry',
            menu_items=('circle', 'square', 'triangle', 'hexagon', 'star', 'diamond', 'arrow', 'line'),
            menu_labels=('Circle', 'Square', 'Triangle', 'Hexagon', 'Star', 'Diamond', 'Arrow', 'Line'),
            default_value=0
        )
        folder.addParmTemplate(sh_menu)
        folder.addParmTemplate(hou.IntParmTemplate('kv_stroke_width', 'Stroke Width', 1, default_value=(int(meta.get('strokeWidth', 4)),)))
        build_btn = hou.ButtonParmTemplate('kv_build_geo', 'Generate Shape SOP Geometry')
        build_btn.setScriptCallback(_KV_BUILD_SHAPE_CB)
        build_btn.setScriptCallbackLanguage(hou.scriptLanguage.Python)
        folder.addParmTemplate(build_btn)

    elif ntype == 'notes':
        note_parm = hou.StringParmTemplate('kv_note_text', 'Note Content', 1, default_value=(str(meta.get('noteText', '')),), tags={'editor': '1', 'editorlines': '8'})
        folder.addParmTemplate(note_parm)

    elif ntype == 'link_embed':
        folder.addParmTemplate(hou.StringParmTemplate('kv_link_platform', 'Platform', 1, default_value=(str(meta.get('platform', 'Web')),)))
        folder.addParmTemplate(hou.StringParmTemplate('kv_link_url', 'Media / Reference URL', 1, default_value=(str(meta.get('url', '')),)))
        folder.addParmTemplate(hou.StringParmTemplate('kv_link_title', 'Preview Title', 1, default_value=(str(meta.get('linkTitle', '')),)))
        url_btn = hou.ButtonParmTemplate('kv_launch_url', 'Open URL in Default Browser')
        url_btn.setScriptCallback(_KV_OPEN_URL_CB)
        url_btn.setScriptCallbackLanguage(hou.scriptLanguage.Python)
        folder.addParmTemplate(url_btn)

    elif ntype == 'file_embed':
        fpath_parm = hou.StringParmTemplate('kv_file_path', 'Local File Path', 1, default_value=(str(meta.get('filePath', '')),), string_type=hou.stringParmType.FileReference)
        folder.addParmTemplate(fpath_parm)
        folder.addParmTemplate(hou.StringParmTemplate('kv_file_size', 'File Size', 1, default_value=(str(meta.get('fileSize', '')),)))
        open_f_btn = hou.ButtonParmTemplate('kv_open_file', 'Open File in Default App')
        open_f_btn.setScriptCallback(_KV_OPEN_FILE_CB)
        open_f_btn.setScriptCallbackLanguage(hou.scriptLanguage.Python)
        folder.addParmTemplate(open_f_btn)
        load_f_btn = hou.ButtonParmTemplate('kv_load_asset', 'Import / Load File in Houdini')
        load_f_btn.setScriptCallback(_KV_LOAD_ASSET_CB)
        load_f_btn.setScriptCallbackLanguage(hou.scriptLanguage.Python)
        folder.addParmTemplate(load_f_btn)

    entries = ptg.entries()
    if entries:
        ptg.insertBefore(entries[0], folder)
    else:
        ptg.append(folder)
    node.setParmTemplateGroup(ptg)

    if ntype in ('shapes', 'outline') and node.parm('kv_shape'):
        try:
            node.parm('kv_shape').set(str(meta.get('shape', 'circle')))
        except Exception:
            pass
`;

function detectLinkPlatformLabel(url = '') {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';
  if (lower.includes('vimeo.com')) return 'Vimeo';
  if (lower.includes('dailymotion.com') || lower.includes('dai.ly')) return 'Dailymotion';
  if (lower.includes('x.com') || lower.includes('twitter.com')) return 'X (Twitter)';
  if (lower.includes('linkedin.com')) return 'LinkedIn';
  if (lower.includes('instagram.com')) return 'Instagram';
  if (lower.includes('tiktok.com')) return 'TikTok';
  if (lower.includes('artstation.com')) return 'ArtStation';
  return 'Web Link';
}

export function buildHoudiniCanvasScript({ nodes = [], connections = [], backdrops = [], stickies = [] }) {
  const lines = [
    HOUDINI_KV_RUNTIME_HEADER,
    `obj = hou.node('/obj')`,
    `geo = obj.createNode('geo', 'kv_canvas_network')`,
    `geo.moveToGoodPosition()`,
    `node_map = {}`,
    ``,
  ];

  nodes.forEach((n, idx) => {
    const hName = sanitizeHoudiniName(`${n.title || n.nodeType}_${idx + 1}`);
    const posX = (n.x / 100).toFixed(2);
    const posY = (-n.y / 100).toFixed(2);
    const rgb = hexToRgbTuple(n.color || '#fab50d');
    const isWrangle = n.nodeType === 'wrangle';
    const houType = isWrangle ? 'attribwrangle' : 'null';

    const metaObj = {
      nodeType: n.nodeType || 'wrangle',
      title: n.title || hName,
      signal: n.signal || 'none',
      color: n.color || '#fab50d',
      brushInfo: `${n.customData?.tool || 'pen'} (${n.customData?.thickness || 3}px)`,
      imageDataUrl: n.customData?.imageDataUrl || '',
      shape: n.customData?.shape || (n.nodeType === 'outline' ? 'hexagon' : 'circle'),
      strokeWidth: n.customData?.strokeWidth || 4,
      noteText: n.customData?.text || '',
      platform: detectLinkPlatformLabel(n.customData?.url || ''),
      url: n.customData?.url || '',
      linkTitle: n.customData?.meta?.title || '',
      filePath: n.customData?.filePath || '',
      fileSize: n.customData?.sizeFormatted || n.customData?.size || '',
    };

    lines.push(`# --- Canvas Node: ${metaObj.title} (${metaObj.nodeType}) ---`);
    lines.push(`_n = geo.createNode(${pyStr(houType)}, ${pyStr(hName)})`);
    lines.push(`_n.setPosition(hou.Vector2(${posX}, ${posY}))`);
    lines.push(`_n.setColor(hou.Color(${rgb}))`);
    if (n.signal && n.signal !== 'none') {
      lines.push(`_n.setComment(${pyStr(`[KV Signal: ${n.signal.toUpperCase()}]`)})`);
      lines.push(`_n.setGenericFlag(hou.nodeFlag.DisplayComment, True)`);
    }
    if (isWrangle) {
      lines.push(`if _n.parm('snippet'): _n.parm('snippet').set(${pyStr(n.code || '')})`);
      if (n.flags?.display) lines.push(`_n.setDisplayFlag(True)\n_n.setRenderFlag(True)`);
      if (n.flags?.bypass) lines.push(`_n.bypass(True)`);
    }
    lines.push(`_kv_attach_parameter_window(_n, json.loads(${pyStr(JSON.stringify(metaObj))}))`);
    lines.push(`node_map[${pyStr(n.id)}] = _n`);

    // If this node is a Rich Notes node, also place a Houdini StickyNote right above/beside it on the graph
    if (n.nodeType === 'notes' && n.customData?.text) {
      lines.push(`_sn = geo.createStickyNote(${pyStr(hName + '_sticky')})`);
      lines.push(`_sn.setText(${pyStr(n.customData.text)})`);
      lines.push(`_sn.setPosition(hou.Vector2(${posX}, ${(Number(posY) - 1.5).toFixed(2)}))`);
      lines.push(`_sn.setSize(hou.Vector2(3.2, 2.0))`);
      lines.push(`_sn.setColor(hou.Color(${rgb}))`);
    }
    lines.push('');
  });

  // Standalone Sticky Notes
  stickies.forEach((s, idx) => {
    const posX = (s.x / 100).toFixed(2);
    const posY = (-s.y / 100).toFixed(2);
    lines.push(`_sn_ext = geo.createStickyNote(${pyStr(`kv_sticky_${idx + 1}`)})`);
    lines.push(`_sn_ext.setText(${pyStr(s.text || '')})`);
    lines.push(`_sn_ext.setPosition(hou.Vector2(${posX}, ${posY}))`);
    lines.push(`_sn_ext.setSize(hou.Vector2(3.0, 2.0))`);
  });

  // Wire Connections across ALL node types
  if (connections.length > 0) {
    lines.push('# --- Wire Connections ---');
    connections.forEach((c) => {
      lines.push(`if ${pyStr(c.fromNode)} in node_map and ${pyStr(c.toNode)} in node_map:`);
      lines.push(`    try: node_map[${pyStr(c.toNode)}].setInput(0, node_map[${pyStr(c.fromNode)}])`);
      lines.push(`    except Exception: pass`);
    });
    lines.push('');
  }

  // Backdrop Containers -> Houdini NetworkBoxes containing enclosed nodes
  if (backdrops.length > 0) {
    lines.push('# --- Backdrop Containers (NetworkBoxes) ---');
    backdrops.forEach((bd, idx) => {
      const nbName = sanitizeHoudiniName(`kv_box_${idx + 1}`);
      const bx = (bd.x / 100).toFixed(2);
      const by = (-bd.y / 100).toFixed(2);
      const bw = Math.max(bd.width / 100, 3.5).toFixed(2);
      const bh = Math.max(bd.height / 100, 2.5).toFixed(2);

      // Find all nodes whose center is inside this backdrop
      const insideIds = nodes
        .filter((n) => {
          const cx = n.x + (n.width || 240) / 2;
          const cy = n.y + (n.height || 160) / 2;
          return cx >= bd.x && cx <= bd.x + bd.width && cy >= bd.y && cy <= bd.y + bd.height;
        })
        .map((n) => n.id);

      lines.push(`_nb = geo.createNetworkBox(${pyStr(nbName)})`);
      lines.push(`_nb.setComment(${pyStr(bd.title || 'CONTAINER')})`);
      lines.push(`_nb.setColor(hou.Color(${hexToRgbTuple(bd.accentColor || '#fab50d')}))`);
      lines.push(`_nb.setPosition(hou.Vector2(${bx}, ${(Number(by) - Number(bh)).toFixed(2)}))`);
      lines.push(`_nb.setSize(hou.Vector2(${bw}, ${bh}))`);
      insideIds.forEach((nid) => {
        lines.push(`if ${pyStr(nid)} in node_map: _nb.addNode(node_map[${pyStr(nid)}])`);
      });
      if (insideIds.length > 0) {
        lines.push(`_nb.fitAroundContents()`);
      }
      lines.push('');
    });
  }

  lines.push(`if len(node_map) > 0:`);
  lines.push(`    first_n = list(node_map.values())[0]`);
  lines.push(`    first_n.setSelected(True, clear_all_selected=True)`);
  lines.push(`print(f"[KV Studio] Created {len(node_map)} canvas nodes in {geo.path()}! Click any node to open its KV Studio Parameter Window.")`);

  return lines.join('\n');
}
