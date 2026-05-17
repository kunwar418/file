import { useState, useRef, useEffect, useCallback } from "react";

const generateId = () => Math.random().toString(36).slice(2, 10);

const initialTree = [
  {
    id: generateId(), type: "folder", name: "src", expanded: true,
    children: [
      {
        id: generateId(), type: "folder", name: "components", expanded: true,
        children: [
          { id: generateId(), type: "file", name: "Button.tsx" },
          { id: generateId(), type: "file", name: "Tree.tsx" },
          { id: generateId(), type: "file", name: "TreeNode.tsx" },
        ],
      },
      { id: generateId(), type: "file", name: "App.tsx" },
      { id: generateId(), type: "file", name: "main.tsx" },
      { id: generateId(), type: "file", name: "index.css" },
    ],
  },
  {
    id: generateId(), type: "folder", name: "public", expanded: false, children: [],
  },
  { id: generateId(), type: "file", name: "package.json" },
  { id: generateId(), type: "file", name: "README.md" },
];

function getFileIcon(name) {
  const ext = name.split(".").pop()?.toLowerCase();
  const icons = {
    tsx: { bg: "#61dafb", label: "TS" },
    ts: { bg: "#3178c6", label: "TS" },
    jsx: { bg: "#61dafb", label: "JS" },
    js: { bg: "#f7df1e", label: "JS" },
    css: { bg: "#264de4", label: "CS" },
    json: { bg: "#f5a623", label: "{}" },
    md: { bg: "#083fa1", label: "MD" },
    html: { bg: "#e34c26", label: "HT" },
    py: { bg: "#3572A5", label: "PY" },
    svg: { bg: "#ffb13b", label: "SV" },
  };
  return icons[ext] || { bg: "#6e7681", label: "  " };
}

function FileIcon({ name, size = 14 }) {
  const { bg, label } = getFileIcon(name);
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: size + 2, height: size + 2, borderRadius: 3,
      background: bg, color: "#fff",
      fontSize: 7, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace",
      flexShrink: 0, letterSpacing: -0.5,
    }}>{label}</span>
  );
}

function FolderIcon({ expanded, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
      {expanded ? (
        <>
          <path d="M1.5 3A1.5 1.5 0 0 0 0 4.5v8A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H7.621a1.5 1.5 0 0 1-1.06-.44L5.5 3H1.5z" fill="#e8a029" />
          <path d="M0 6.5A1.5 1.5 0 0 1 1.5 5h13A1.5 1.5 0 0 1 16 6.5v6a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 12.5v-6z" fill="#f5c842" />
        </>
      ) : (
        <path d="M.54 3.87L0 4.5v8A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5V6.5a1.5 1.5 0 0 0-1.5-1.5H7.621a1.5 1.5 0 0 1-1.06-.44L5.5 3H1.5a1.5 1.5 0 0 0-.96.87z" fill="#dcad30" />
      )}
    </svg>
  );
}

function ChevronIcon({ expanded }) {
  return (
    <svg width={10} height={10} viewBox="0 0 10 10" style={{
      flexShrink: 0, transition: "transform 0.15s ease",
      transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
    }}>
      <path d="M3 2l4 3-4 3" stroke="#6e7681" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InlineInput({ defaultValue, onConfirm, onCancel, placeholder }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) { ref.current.focus(); ref.current.select(); }
  }, []);
  const handle = (e) => {
    if (e.key === "Enter") { const v = ref.current.value.trim(); if (v) onConfirm(v); }
    if (e.key === "Escape") onCancel();
  };
  return (
    <input ref={ref} defaultValue={defaultValue} placeholder={placeholder}
      onKeyDown={handle} onBlur={() => { const v = ref.current?.value.trim(); if (v) onConfirm(v); else onCancel(); }}
      style={{
        background: "#1e2430", border: "1px solid #4d78cc", outline: "none",
        color: "#cdd9e5", fontSize: 13, padding: "1px 4px", borderRadius: 3,
        fontFamily: "'JetBrains Mono', monospace", width: "100%", minWidth: 0,
      }}
    />
  );
}

function TreeNode({ node, depth, onToggle, onRename, onDelete, onCreate, selectedId, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [creating, setCreating] = useState(null); // "file" | "folder" | null
  const isFolder = node.type === "folder";
  const isSelected = selectedId === node.id;
  const indent = depth * 12 + 8;

  const handleRenameConfirm = (name) => { setRenaming(false); onRename(node.id, name); };
  const handleCreateConfirm = (name) => {
    const type = creating;
    setCreating(null);
    onCreate(node.id, type, name);
  };

  return (
    <div>
      {/* Row */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => { onSelect(node.id); if (isFolder) onToggle(node.id); }}
        style={{
          display: "flex", alignItems: "center", gap: 4,
          paddingLeft: indent, paddingRight: 8, paddingTop: 1, paddingBottom: 1,
          cursor: "pointer", userSelect: "none", minHeight: 22, position: "relative",
          background: isSelected ? "#2c3a52" : hovered ? "#1e2a3a" : "transparent",
          borderRadius: 0,
        }}
      >
        {isFolder ? (
          <>
            <ChevronIcon expanded={node.expanded} />
            <FolderIcon expanded={node.expanded} />
          </>
        ) : (
          <span style={{ width: 10, flexShrink: 0 }} />
        )}

        {!isFolder && <FileIcon name={node.name} />}

        {renaming ? (
          <InlineInput defaultValue={node.name} onConfirm={handleRenameConfirm} onCancel={() => setRenaming(false)} />
        ) : (
          <span style={{
            fontSize: 13, color: "#cdd9e5",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: isFolder ? 500 : 400,
            flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{node.name}</span>
        )}

        {/* Action buttons */}
        {!renaming && (hovered || isSelected) && (
          <div style={{ display: "flex", gap: 2, marginLeft: "auto" }} onClick={e => e.stopPropagation()}>
            {isFolder && (
              <>
                <ActionBtn title="New File" onClick={() => { onSelect(node.id); setCreating("file"); if (!node.expanded) onToggle(node.id); }}>
                  <svg width={13} height={13} viewBox="0 0 16 16" fill="none">
                    <path d="M9.5 1H3.5A1.5 1.5 0 0 0 2 2.5v11A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V6l-4.5-5z" stroke="#8b949e" strokeWidth={1.2} />
                    <path d="M9 1v5h5" stroke="#8b949e" strokeWidth={1.2} />
                    <line x1="8" y1="9" x2="8" y2="13" stroke="#8b949e" strokeWidth={1.5} strokeLinecap="round" />
                    <line x1="6" y1="11" x2="10" y2="11" stroke="#8b949e" strokeWidth={1.5} strokeLinecap="round" />
                  </svg>
                </ActionBtn>
                <ActionBtn title="New Folder" onClick={() => { onSelect(node.id); setCreating("folder"); if (!node.expanded) onToggle(node.id); }}>
                  <svg width={13} height={13} viewBox="0 0 16 16" fill="none">
                    <path d="M.54 3.87L0 4.5v8A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5V6.5a1.5 1.5 0 0 0-1.5-1.5H7.621a1.5 1.5 0 0 1-1.06-.44L5.5 3H1.5a1.5 1.5 0 0 0-.96.87z" fill="#dcad30" opacity={0.5} />
                    <line x1="8" y1="8" x2="8" y2="12" stroke="#8b949e" strokeWidth={1.5} strokeLinecap="round" />
                    <line x1="6" y1="10" x2="10" y2="10" stroke="#8b949e" strokeWidth={1.5} strokeLinecap="round" />
                  </svg>
                </ActionBtn>
              </>
            )}
            <ActionBtn title="Rename" onClick={() => setRenaming(true)}>
              <svg width={13} height={13} viewBox="0 0 16 16" fill="none">
                <path d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.609z" stroke="#8b949e" strokeWidth={1.2} />
              </svg>
            </ActionBtn>
            <ActionBtn title="Delete" onClick={() => onDelete(node.id)} danger>
              <svg width={13} height={13} viewBox="0 0 16 16" fill="none">
                <path d="M5.5 1.5A1.5 1.5 0 0 1 7 0h2a1.5 1.5 0 0 1 1.5 1.5V2h2.5a.5.5 0 0 1 0 1H13v9.5A1.5 1.5 0 0 1 11.5 14h-7A1.5 1.5 0 0 1 3 12.5V3H2.5a.5.5 0 0 1 0-1H5v-.5z" stroke="#f47067" strokeWidth={1} />
                <line x1="6.5" y1="5.5" x2="6.5" y2="11.5" stroke="#f47067" strokeWidth={1.2} strokeLinecap="round" />
                <line x1="9.5" y1="5.5" x2="9.5" y2="11.5" stroke="#f47067" strokeWidth={1.2} strokeLinecap="round" />
              </svg>
            </ActionBtn>
          </div>
        )}
      </div>

      {/* Inline creator for new file/folder inside this folder */}
      {creating && (
        <div style={{
          display: "flex", alignItems: "center", gap: 4,
          paddingLeft: indent + 22, paddingRight: 8, paddingTop: 2, paddingBottom: 2, minHeight: 22,
        }}>
          {creating === "folder" ? <FolderIcon expanded={false} /> : <FileIcon name={"untitled." + (creating === "file" ? "ts" : "")} />}
          <InlineInput
            defaultValue=""
            placeholder={creating === "file" ? "filename.ts" : "folder-name"}
            onConfirm={handleCreateConfirm}
            onCancel={() => setCreating(null)}
          />
        </div>
      )}

      {/* Children */}
      {isFolder && node.expanded && node.children && (
        <div>
          {node.children.map(child => (
            <TreeNode key={child.id} node={child} depth={depth + 1}
              onToggle={onToggle} onRename={onRename} onDelete={onDelete}
              onCreate={onCreate} selectedId={selectedId} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
}

function ActionBtn({ children, onClick, title, danger }) {
  const [h, setH] = useState(false);
  return (
    <button
      title={title}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      onClick={onClick}
      style={{
        background: h ? (danger ? "rgba(244,112,103,0.15)" : "rgba(139,148,158,0.15)") : "transparent",
        border: "none", cursor: "pointer", display: "flex", alignItems: "center",
        justifyContent: "center", padding: "2px 3px", borderRadius: 3, transition: "background 0.1s",
      }}
    >
      {children}
    </button>
  );
}

// Tree manipulation helpers
function cloneTree(nodes) { return JSON.parse(JSON.stringify(nodes)); }

function mapTree(nodes, fn) {
  return nodes.map(node => {
    const mapped = fn({ ...node });
    if (mapped.children) mapped.children = mapTree(mapped.children, fn);
    return mapped;
  });
}

function toggleNode(nodes, id) {
  return mapTree(nodes, node => node.id === id && node.type === "folder"
    ? { ...node, expanded: !node.expanded } : node);
}

function renameNode(nodes, id, name) {
  return mapTree(nodes, node => node.id === id ? { ...node, name } : node);
}

function deleteNode(nodes, id) {
  return nodes
    .filter(n => n.id !== id)
    .map(n => n.children ? { ...n, children: deleteNode(n.children, id) } : n);
}

function insertIntoFolder(nodes, parentId, type, name) {
  return mapTree(nodes, node => {
    if (node.id === parentId && node.type === "folder") {
      return { ...node, expanded: true, children: [...(node.children || []), { id: generateId(), type, name, ...(type === "folder" ? { expanded: false, children: [] } : {}) }] };
    }
    return node;
  });
}

export default function FileExplorer() {
  const [tree, setTree] = useState(initialTree);
  const [selectedId, setSelectedId] = useState(null);
  const [rootCreating, setRootCreating] = useState(null);

  const handleToggle = useCallback((id) => setTree(t => toggleNode(t, id)), []);
  const handleRename = useCallback((id, name) => setTree(t => renameNode(t, id, name)), []);
  const handleDelete = useCallback((id) => { setTree(t => deleteNode(t, id)); setSelectedId(s => s === id ? null : s); }, []);
  const handleCreate = useCallback((parentId, type, name) => {
    setTree(t => insertIntoFolder(t, parentId, type, name));
  }, []);

  const handleRootCreate = (type, name) => {
    setRootCreating(null);
    setTree(t => [...t, { id: generateId(), type, name, ...(type === "folder" ? { expanded: false, children: [] } : {}) }]);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0d1117 0%, #161b22 60%, #0d1117 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      padding: 24,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #30363d; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #484f58; }
      `}</style>

      <div style={{
        width: "100%", maxWidth: 580,
        background: "#161b22",
        borderRadius: 10,
        border: "1px solid #30363d",
        boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.08)",
        overflow: "hidden",
      }}>
        {/* Title bar */}
        <div style={{
          background: "#0d1117", padding: "10px 14px", display: "flex", alignItems: "center", gap: 8,
          borderBottom: "1px solid #21262d",
        }}>
          <div style={{ display: "flex", gap: 6 }}>
            {["#ff5f57","#febc2e","#28c840"].map((c, i) => (
              <div key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />
            ))}
          </div>
          <span style={{
            color: "#8b949e", fontSize: 12, fontWeight: 500, flex: 1, textAlign: "center",
            letterSpacing: 0.3,
          }}>File Explorer</span>
        </div>

        {/* Toolbar */}
        <div style={{
          padding: "8px 10px", display: "flex", gap: 6,
          borderBottom: "1px solid #21262d", background: "#0d1117",
        }}>
          <ToolbarBtn icon={
            <svg width={13} height={13} viewBox="0 0 16 16" fill="none">
              <path d="M9.5 1H3.5A1.5 1.5 0 0 0 2 2.5v11A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V6l-4.5-5z" stroke="currentColor" strokeWidth={1.3} />
              <path d="M9 1v5h5" stroke="currentColor" strokeWidth={1.3} />
              <line x1="8" y1="9" x2="8" y2="13" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
              <line x1="6" y1="11" x2="10" y2="11" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
            </svg>
          } onClick={() => setRootCreating("file")} label="+ New File" color="#4d78cc" />

          <ToolbarBtn icon={
            <svg width={13} height={13} viewBox="0 0 16 16" fill="none">
              <path d="M.54 3.87L0 4.5v8A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5V6.5a1.5 1.5 0 0 0-1.5-1.5H7.621a1.5 1.5 0 0 1-1.06-.44L5.5 3H1.5a1.5 1.5 0 0 0-.96.87z" fill="#e8a029" />
              <line x1="8" y1="8.5" x2="8" y2="12.5" stroke="#fff" strokeWidth={1.5} strokeLinecap="round" />
              <line x1="6" y1="10.5" x2="10" y2="10.5" stroke="#fff" strokeWidth={1.5} strokeLinecap="round" />
            </svg>
          } onClick={() => setRootCreating("folder")} label="+ New Folder" color="#2a3f1e" textColor="#7ee787" />
        </div>

        {/* Tree area */}
        <div style={{ minHeight: 340, maxHeight: 520, overflowY: "auto", padding: "4px 0 8px" }}>
          {tree.map(node => (
            <TreeNode key={node.id} node={node} depth={0}
              onToggle={handleToggle} onRename={handleRename} onDelete={handleDelete}
              onCreate={handleCreate} selectedId={selectedId} onSelect={setSelectedId} />
          ))}

          {/* Root-level inline creator */}
          {rootCreating && (
            <div style={{
              display: "flex", alignItems: "center", gap: 6,
              paddingLeft: 18, paddingRight: 10, paddingTop: 2, paddingBottom: 2, minHeight: 22,
            }}>
              {rootCreating === "folder" ? <FolderIcon expanded={false} /> : (
                <FileIcon name={"new." + (rootCreating === "file" ? "ts" : "")} />
              )}
              <InlineInput
                defaultValue=""
                placeholder={rootCreating === "file" ? "filename.ts" : "folder-name"}
                onConfirm={(name) => handleRootCreate(rootCreating, name)}
                onCancel={() => setRootCreating(null)}
              />
            </div>
          )}

          {tree.length === 0 && !rootCreating && (
            <div style={{
              color: "#484f58", fontSize: 12, textAlign: "center", padding: "40px 20px",
              fontStyle: "italic",
            }}>No files yet. Create a file or folder to get started.</div>
          )}
        </div>

        {/* Status bar */}
        <div style={{
          background: "#4d78cc", padding: "3px 12px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <span style={{ fontSize: 11, color: "#fff", opacity: 0.85, letterSpacing: 0.2 }}>
            {tree.length} item{tree.length !== 1 ? "s" : ""} at root
          </span>
          <span style={{ fontSize: 11, color: "#fff", opacity: 0.7 }}>
            Hover items to rename or delete
          </span>
        </div>
      </div>
    </div>
  );
}

function ToolbarBtn({ icon, onClick, label, color = "#21262d", textColor = "#c9d1d9" }) {
  const [h, setH] = useState(false);
  return (
    <button
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 6,
        background: h ? (color + "33") : (color + "22"),
        border: `1px solid ${color}66`,
        borderRadius: 5, padding: "4px 10px", cursor: "pointer",
        color: textColor, fontSize: 12, fontFamily: "inherit", fontWeight: 500,
        transition: "all 0.15s", letterSpacing: 0.2,
      }}
    >
      {icon} {label}
    </button>
  );
}
