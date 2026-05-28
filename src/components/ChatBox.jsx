import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';

const API = 'http://127.0.0.1:8000';
const apif = (path, opts = {}) => fetch(API + path, opts).then((r) => r.json());

// ── helpers ──────────────────────────────────────────────────────────────────
function fmtSize(b) {
	if (!b) return '';
	if (b < 1024) return b + ' B';
	if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
	return (b / 1048576).toFixed(1) + ' MB';
}
// FIX #9: robust date formatter — handles both ISO strings AND raw sqlite timestamps
function fmtDate(raw) {
	if (!raw) return '';
	try {
		// sqlite stores "2025-05-28 14:32:00", JS needs "T" separator
		const iso = String(raw).replace(' ', 'T');
		const d = new Date(iso);
		if (isNaN(d.getTime())) return '';
		return d.toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
		});
	} catch {
		return '';
	}
}
function fmtTime(raw) {
	if (!raw) return '';
	try {
		const iso = String(raw).replace(' ', 'T');
		const d = new Date(iso);
		if (isNaN(d.getTime())) return '';
		return d.toLocaleTimeString(undefined, {
			hour: '2-digit',
			minute: '2-digit',
		});
	} catch {
		return '';
	}
}
function copyText(text) {
	if (navigator.clipboard) navigator.clipboard.writeText(text);
	else {
		const t = document.createElement('textarea');
		t.value = text;
		document.body.appendChild(t);
		t.select();
		document.execCommand('copy');
		document.body.removeChild(t);
	}
}

// ── SVG icon set (Claude-style) ──────────────────────────────────────────────
function IconCopy({ size = 14, color = 'currentColor' }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox='0 0 24 24'
			fill='none'
			stroke={color}
			strokeWidth='2'
			strokeLinecap='round'
			strokeLinejoin='round'
		>
			<rect x='9' y='9' width='13' height='13' rx='2' ry='2' />
			<path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
		</svg>
	);
}
function IconCheck({ size = 14, color = '#10b981' }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox='0 0 24 24'
			fill='none'
			stroke={color}
			strokeWidth='2.5'
			strokeLinecap='round'
			strokeLinejoin='round'
		>
			<polyline points='20 6 9 17 4 12' />
		</svg>
	);
}
function IconEdit({ size = 14, color = 'currentColor' }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox='0 0 24 24'
			fill='none'
			stroke={color}
			strokeWidth='2'
			strokeLinecap='round'
			strokeLinejoin='round'
		>
			<path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' />
			<path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' />
		</svg>
	);
}
function IconTrash({ size = 14, color = 'currentColor' }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox='0 0 24 24'
			fill='none'
			stroke={color}
			strokeWidth='2'
			strokeLinecap='round'
			strokeLinejoin='round'
		>
			<polyline points='3 6 5 6 21 6' />
			<path d='M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' />
			<path d='M10 11v6M14 11v6' />
			<path d='M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2' />
		</svg>
	);
}

// ── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
	const [chats, setChats] = useState([]);
	const [activeId, setActiveId] = useState(null);
	const [drawer, setDrawer] = useState(true);

	useEffect(() => {
		apif('/chats').then((d) => {
			setChats(d);
			if (d.length > 0) setActiveId(d[0].id);
		});
	}, []);

	async function newChat() {
		const c = await apif('/chats', { method: 'POST' });
		setChats((p) => [c, ...p]);
		setActiveId(c.id);
	}
	function updateName(id, name) {
		setChats((p) => p.map((c) => (c.id === id ? { ...c, name } : c)));
	}
	async function renameChat(id, name) {
		await apif(`/chats/${id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name }),
		});
		updateName(id, name);
	}
	async function deleteChat(id) {
		await apif(`/chats/${id}`, { method: 'DELETE' });
		const rest = chats.filter((c) => c.id !== id);
		setChats(rest);
		setActiveId(rest.length > 0 ? rest[0].id : null);
	}

	return (
		<div
			style={{
				display: 'flex',
				height: '100vh',
				background: '#0c0c0f',
				color: '#e8e8f0',
				fontFamily: 'Inter,sans-serif',
				overflow: 'hidden',
			}}
		>
			<style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:8px;height:8px;}
        ::-webkit-scrollbar-track{background:#111118;border-radius:4px;}
        ::-webkit-scrollbar-thumb{background:#2e2e44;border-radius:4px;}
        ::-webkit-scrollbar-thumb:hover{background:#4a4a6a;}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes dotBounce{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-5px);opacity:1}}
        @keyframes drawerIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}
        @keyframes modalIn{from{opacity:0;transform:scale(.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
        @keyframes tooltipIn{from{opacity:0;transform:translateX(-50%) translateY(4px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
        @keyframes copyFlash{0%{background:rgba(16,185,129,.18);border-color:rgba(16,185,129,.5)}100%{background:linear-gradient(135deg,rgba(124,106,247,.15),rgba(167,139,250,.1));border-color:rgba(124,106,247,.35)}}
        input:focus,textarea:focus{outline:none;}
        button{cursor:pointer;font-family:inherit;}

        .chat-bubble-ai{max-width:660px;width:100%;}

        /* Markdown */
        .md-body{font-size:0.88rem;line-height:1.75;color:#e8e8f0;text-align:left;}
        .md-body p{margin-bottom:0.65em;}.md-body p:last-child{margin-bottom:0;}
        .md-body strong{color:#c4b5fd;font-weight:600;}.md-body em{color:#a5b4fc;font-style:italic;}
        .md-body ul,.md-body ol{padding-left:1.4em;margin-bottom:0.65em;}.md-body li{margin-bottom:0.2em;}
        .md-body h1,.md-body h2,.md-body h3{font-family:'Nunito',sans-serif;font-weight:700;margin:0.8em 0 0.4em;color:#e8e8f0;}
        .md-body h1{font-size:1.15em;}.md-body h2{font-size:1.05em;}.md-body h3{font-size:0.97em;}
        .md-body blockquote{border-left:2px solid #7c6af7;padding-left:12px;color:#9999b3;margin:0.5em 0;}
        .md-body code{background:#1a1a2e;border:1px solid #2a2a44;border-radius:4px;padding:1px 5px;font-family:'JetBrains Mono',monospace;font-size:0.82em;color:#a78bfa;}
        .md-body pre{margin:0.6em 0;border-radius:10px;overflow-x:auto;border:1px solid #2a2a3a;}
        .md-body pre code{background:none;border:none;padding:0;color:inherit;white-space:pre!important;word-break:normal!important;overflow-wrap:normal!important;}
        .md-body table{width:100%;border-collapse:collapse;margin:0.7em 0;font-size:0.83em;}
        .md-body th{background:#1a1a28;color:#a78bfa;font-weight:600;text-align:left;padding:7px 10px;border-bottom:1px solid #2a2a3a;}
        .md-body td{padding:6px 10px;border-bottom:1px solid #1e1e2e;color:#c4c4d8;}
        .md-body tr:hover td{background:rgba(124,106,247,.04);}
        .md-body a{color:#818cf8;text-decoration:underline;}
        .md-body hr{border:none;border-top:1px solid #1e1e2e;margin:0.8em 0;}
        .cursor-blink{display:inline-block;width:2px;height:1em;background:#7c6af7;margin-left:2px;vertical-align:text-bottom;animation:blink 1s step-start infinite;border-radius:1px;}

        /* Chat item borders */
        .chat-item{border:1.5px solid #252535!important;transition:all .15s!important;}
        .chat-item:hover{border-color:#3a3a5a!important;background:rgba(124,106,247,.07)!important;}
        .chat-item.active{border-color:#7c6af7!important;background:rgba(124,106,247,.14)!important;}

        /* Doc row */
        .doc-item-row{border:1px solid #1e1e2e;transition:all .14s;}
        .doc-item-row:hover{border-color:#2a2a3a;}
        .doc-item-row .doc-menu-btn{opacity:0;transition:opacity .15s;}
        .doc-item-row:hover .doc-menu-btn{opacity:1;}

        /* FIX #1 / #4: "Copy full response" button — with flash animation on copy */
        .copy-response-btn{
          display:inline-flex;align-items:center;gap:6px;
          margin-top:10px;padding:6px 14px;
          background:linear-gradient(135deg,rgba(124,106,247,.15),rgba(167,139,250,.1));
          border:1px solid rgba(124,106,247,.35);
          border-radius:8px;color:#a78bfa;font-size:0.76rem;font-weight:600;
          cursor:pointer;transition:all .2s;font-family:Inter,sans-serif;
        }
        .copy-response-btn:hover{background:linear-gradient(135deg,rgba(124,106,247,.25),rgba(167,139,250,.18));border-color:rgba(124,106,247,.6);color:#c4b5fd;}
        .copy-response-btn.copied{background:rgba(16,185,129,.14);border-color:rgba(16,185,129,.45);color:#10b981;}

        /* Code block copy */
        .code-block-wrap{position:relative;}
        .code-copy-btn{
          position:absolute;top:8px;right:8px;
          display:inline-flex;align-items:center;gap:4px;
          background:rgba(30,28,50,.85);border:1px solid rgba(124,106,247,.35);
          color:#a78bfa;border-radius:6px;padding:3px 9px;
          font-size:0.7rem;cursor:pointer;opacity:0;transition:opacity .15s,background .15s,color .15s;
          font-family:Inter,sans-serif;backdrop-filter:blur(4px);
        }
        .code-block-wrap:hover .code-copy-btn{opacity:1;}
        .code-copy-btn.copied{color:#10b981;border-color:rgba(16,185,129,.45);background:rgba(16,185,129,.12);}

        /* FIX #2: msg meta only on user hover; AI response has NO meta bar */
        .msg-meta{display:flex;align-items:center;gap:8px;margin-top:5px;opacity:0;transition:opacity .15s;}
        .msg-wrap:hover .msg-meta{opacity:1;}

        /* FIX #4: icon action buttons */
        .icon-btn{
          display:inline-flex;align-items:center;justify-content:center;
          background:transparent;border:1px solid transparent;
          border-radius:6px;padding:4px;cursor:pointer;
          color:#55556a;transition:all .15s;
        }
        .icon-btn:hover{color:#c4b5fd;border-color:rgba(124,106,247,.4);background:rgba(124,106,247,.1);}
        .icon-btn.danger:hover{color:#f87171;border-color:rgba(248,113,113,.4);background:rgba(248,113,113,.1);}

        /* Edit prompt textarea */
        .edit-prompt-area{
          width:100%;padding:10px 13px;
          background:#1a1a24;border:1.5px solid #7c6af7;
          border-radius:10px;color:#e8e8f0;
          font-size:0.88rem;font-family:Inter,sans-serif;
          resize:vertical;min-height:60px;line-height:1.6;
        }
        .edit-prompt-area:focus{outline:none;}

        /* FIX #6: tooltip BELOW the toggle button */
        .tt{position:relative;display:inline-flex;}
        .tt::after{
          content:attr(data-tip);
          position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%) translateY(-4px);
          background:linear-gradient(135deg,#1c1c2e,#252540);
          border:1px solid #3a3a5a;color:#c4b5fd;
          font-size:0.71rem;font-family:Inter,sans-serif;font-weight:500;
          padding:5px 10px;border-radius:8px;white-space:nowrap;
          pointer-events:none;opacity:0;transition:opacity .15s,transform .15s;
          box-shadow:0 4px 16px rgba(0,0,0,.5);
          letter-spacing:0.01em;z-index:9999;
        }
        .tt:hover::after{opacity:1;transform:translateX(-50%) translateY(0);}

        /* FIX #8: doc meta one line */
        .doc-meta{
          font-size:0.63rem;color:#55556a;margin-top:2px;
          white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        }
      `}</style>

			<Drawer
				open={drawer}
				chats={chats}
				activeId={activeId}
				onSelect={setActiveId}
				onNew={newChat}
				onRename={renameChat}
				onDelete={deleteChat}
				onToggle={() => setDrawer((v) => !v)}
			/>

			{/* FIX #6: open-sidebar button also uses .tt pointing down */}
			{!drawer && (
				<button
					onClick={() => setDrawer(true)}
					className='tt'
					data-tip='Open sidebar'
					style={{
						position: 'fixed',
						top: 16,
						left: 12,
						zIndex: 400,
						background: '#1a1a24',
						border: '1px solid #2a2a3a',
						color: '#7c6af7',
						borderRadius: 8,
						width: 32,
						height: 32,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: '1rem',
						boxShadow: '0 2px 12px rgba(0,0,0,.4)',
					}}
				>
					☰
				</button>
			)}

			<div
				style={{
					flex: 1,
					display: 'flex',
					flexDirection: 'column',
					overflow: 'hidden',
					minWidth: 0,
				}}
			>
				{activeId ? (
					<ChatWindow
						key={activeId}
						chatId={activeId}
						chatName={chats.find((c) => c.id === activeId)?.name || 'Chat'}
						onChatRenamed={updateName}
					/>
				) : (
					<Welcome onNew={newChat} />
				)}
			</div>
		</div>
	);
}

// ── DRAWER ───────────────────────────────────────────────────────────────────
function Drawer({
	open,
	chats,
	activeId,
	onSelect,
	onNew,
	onRename,
	onDelete,
	onToggle,
}) {
	const [renameT, setRenameT] = useState(null);
	const [deleteT, setDeleteT] = useState(null);
	const [renameV, setRenameV] = useState('');
	const [menuId, setMenuId] = useState(null);
	const menuRef = useRef();
	useEffect(() => {
		const h = (e) => {
			if (menuRef.current && !menuRef.current.contains(e.target))
				setMenuId(null);
		};
		document.addEventListener('mousedown', h);
		return () => document.removeEventListener('mousedown', h);
	}, []);
	if (!open) return null;
	return (
		<>
			<div
				style={{
					width: 240,
					minWidth: 240,
					height: '100vh',
					background: '#111118',
					borderRight: '1px solid #1e1e2e',
					display: 'flex',
					flexDirection: 'column',
					animation: 'drawerIn .2s ease',
				}}
			>
				<div
					style={{
						padding: '14px 12px 12px',
						borderBottom: '1px solid #1e1e2e',
						display: 'flex',
						alignItems: 'center',
						gap: 9,
					}}
				>
					<div
						style={{
							width: 28,
							height: 28,
							borderRadius: 8,
							background: 'linear-gradient(135deg,#7c6af7,#f59e0b)',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: 13,
							fontWeight: 800,
							color: 'white',
							fontFamily: 'Nunito,sans-serif',
							flexShrink: 0,
						}}
					>
						D
					</div>
					<span
						style={{
							fontFamily: 'Nunito,sans-serif',
							fontWeight: 700,
							fontSize: '1rem',
							color: '#e8e8f0',
							flex: 1,
						}}
					>
						Docwise
					</span>
					{/* FIX #6: tooltip below the collapse button */}
					<button
						onClick={onToggle}
						className='tt'
						data-tip='Collapse sidebar'
						style={{
							background: 'transparent',
							border: 'none',
							color: '#55556a',
							fontSize: '0.95rem',
							padding: '4px 6px',
							borderRadius: 6,
							lineHeight: 1,
						}}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#9999b3')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#55556a')}
					>
						◀
					</button>
				</div>

				<div style={{ padding: '12px 12px 8px' }}>
					<button
						onClick={onNew}
						style={{
							width: '100%',
							padding: '9px 12px',
							borderRadius: 9,
							border: '1px solid #2a2a3a',
							background: 'transparent',
							color: '#e8e8f0',
							fontSize: '0.84rem',
							fontWeight: 500,
							display: 'flex',
							alignItems: 'center',
							gap: 7,
							transition: 'background .14s',
						}}
						onMouseEnter={(e) => (e.currentTarget.style.background = '#1a1a24')}
						onMouseLeave={(e) =>
							(e.currentTarget.style.background = 'transparent')
						}
					>
						<span style={{ fontSize: '1rem', color: '#7c6af7' }}>＋</span> New
						Chat
					</button>
				</div>

				<div style={{ flex: 1, overflowY: 'auto', padding: '4px 8px 12px' }}>
					{chats.length === 0 && (
						<div
							style={{
								fontSize: '0.74rem',
								color: '#55556a',
								padding: '8px 8px',
							}}
						>
							No chats yet
						</div>
					)}
					{chats.map((c) => {
						const active = c.id === activeId;
						const mOpen = menuId === c.id;
						return (
							<div key={c.id} style={{ position: 'relative', marginBottom: 3 }}>
								<div
									onClick={() => onSelect(c.id)}
									className={`chat-item${active ? ' active' : ''}`}
									style={{
										display: 'flex',
										alignItems: 'center',
										gap: 7,
										padding: '8px 10px',
										borderRadius: 8,
										cursor: 'pointer',
										borderLeft: active
											? '2px solid #7c6af7'
											: '2px solid transparent',
									}}
								>
									<span
										style={{ fontSize: '0.8rem', opacity: 0.6, flexShrink: 0 }}
									>
										💬
									</span>
									<span
										style={{
											flex: 1,
											fontSize: '0.8rem',
											color: active ? '#e8e8f0' : '#8888a0',
											whiteSpace: 'nowrap',
											overflow: 'hidden',
											textOverflow: 'ellipsis',
											fontWeight: active ? 500 : 400,
										}}
									>
										{c.name}
									</span>
									<button
										onClick={(e) => {
											e.stopPropagation();
											setMenuId(mOpen ? null : c.id);
										}}
										className='tt'
										data-tip='Options'
										style={{
											background: 'transparent',
											border: 'none',
											color: '#55556a',
											fontSize: '1rem',
											padding: '1px 4px',
											borderRadius: 4,
											lineHeight: 1,
											flexShrink: 0,
											opacity: active ? 1 : 0,
											transition: 'opacity .15s,color .15s',
										}}
										onMouseEnter={(e) => {
											e.currentTarget.style.opacity = '1';
											e.currentTarget.style.color = '#9999b3';
										}}
										onMouseLeave={(e) => {
											if (!active) e.currentTarget.style.opacity = '0';
											e.currentTarget.style.color = '#55556a';
										}}
									>
										⋮
									</button>
								</div>
								{mOpen && (
									<div
										ref={menuRef}
										style={{
											position: 'absolute',
											right: 4,
											top: '100%',
											background: '#1c1c2a',
											border: '1px solid #2e2e44',
											borderRadius: 10,
											padding: 5,
											width: 150,
											zIndex: 300,
											boxShadow: '0 8px 32px rgba(0,0,0,.6)',
										}}
									>
										<DropItem
											icon={<IconEdit />}
											label='Rename'
											onClick={() => {
												setRenameV(c.name);
												setRenameT(c);
												setMenuId(null);
											}}
										/>
										<div
											style={{
												height: 1,
												background: '#2e2e44',
												margin: '3px 6px',
											}}
										/>
										<DropItem
											icon={<IconTrash />}
											label='Delete'
											danger
											onClick={() => {
												setDeleteT(c);
												setMenuId(null);
											}}
										/>
									</div>
								)}
							</div>
						);
					})}
				</div>
			</div>

			{renameT && (
				<Modal title='Rename Chat' onClose={() => setRenameT(null)}>
					<input
						autoFocus
						value={renameV}
						onChange={(e) => setRenameV(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								onRename(renameT.id, renameV);
								setRenameT(null);
							}
						}}
						style={mInp}
						placeholder='Enter a new name…'
					/>
					<ModalActions
						confirm='Save'
						onConfirm={() => {
							onRename(renameT.id, renameV);
							setRenameT(null);
						}}
						onCancel={() => setRenameT(null)}
					/>
				</Modal>
			)}
			{deleteT && (
				<Modal title='Delete Chat?' onClose={() => setDeleteT(null)}>
					<p
						style={{
							fontSize: '0.85rem',
							color: '#9999b3',
							lineHeight: 1.65,
							marginBottom: 20,
						}}
					>
						<b style={{ color: '#e8e8f0' }}>{deleteT.name}</b> and all its
						documents and messages will be permanently deleted.
					</p>
					<ModalActions
						confirm='Delete'
						danger
						onConfirm={() => {
							onDelete(deleteT.id);
							setDeleteT(null);
						}}
						onCancel={() => setDeleteT(null)}
					/>
				</Modal>
			)}
		</>
	);
}

// ── CHAT WINDOW ──────────────────────────────────────────────────────────────
function ChatWindow({ chatId, chatName, onChatRenamed }) {
	const [docs, setDocs] = useState([]);
	const [selIds, setSelIds] = useState([]);
	const [messages, setMessages] = useState([]);
	const [input, setInput] = useState('');
	const [uploading, setUploading] = useState(false);
	const [thinking, setThinking] = useState(false);
	const [dragOver, setDragOver] = useState(false);
	const [renameDoc, setRenameDoc] = useState(null);
	const [deleteDoc, setDeleteDoc] = useState(null);
	const [renameDocV, setRenameDocV] = useState('');
	const [docMenuId, setDocMenuId] = useState(null);
	const [editingIdx, setEditingIdx] = useState(null);
	const [editVal, setEditVal] = useState('');
	const fileRef = useRef();
	const scrollRef = useRef();
	const docMenuRef = useRef();

	useEffect(() => {
		Promise.all([
			apif(`/chats/${chatId}/documents`),
			apif(`/chats/${chatId}/messages`),
		]).then(([d, m]) => {
			setDocs(d);
			setSelIds(d.map((x) => x.id));
			setMessages(m);
		});
	}, [chatId]);
	useEffect(() => {
		if (scrollRef.current)
			scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
	}, [messages, thinking]);
	useEffect(() => {
		const h = (e) => {
			if (docMenuRef.current && !docMenuRef.current.contains(e.target))
				setDocMenuId(null);
		};
		document.addEventListener('mousedown', h);
		return () => document.removeEventListener('mousedown', h);
	}, []);

	async function upload(file) {
		if (!file || file.type !== 'application/pdf') return;
		setUploading(true);
		try {
			const fd = new FormData();
			fd.append('file', file);
			const data = await fetch(`${API}/chats/${chatId}/upload`, {
				method: 'POST',
				body: fd,
			}).then((r) => r.json());
			if (data.error) {
				alert(data.error);
				return;
			}
			setDocs((p) =>
				p.find((d) => d.id === data.doc_id)
					? p
					: [
							...p,
							{
								id: data.doc_id,
								filename: data.filename,
								display_name: data.display_name,
								pages: data.pages,
								file_size: data.file_size,
								chat_id: chatId,
								created_at: new Date().toISOString(),
							},
						],
			);
			setSelIds((p) => (p.includes(data.doc_id) ? p : [...p, data.doc_id]));
			apif('/chats').then((chats) => {
				const c = chats.find((x) => x.id === chatId);
				if (c) onChatRenamed(chatId, c.name);
			});
		} catch (e) {
			alert('Upload failed: ' + e.message);
		} finally {
			setUploading(false);
			if (fileRef.current) fileRef.current.value = '';
		}
	}

	async function handleDeleteDoc(doc) {
		await apif(`/chats/${chatId}/documents/${doc.id}`, { method: 'DELETE' });
		setDocs((p) => p.filter((d) => d.id !== doc.id));
		setSelIds((p) => p.filter((id) => id !== doc.id));
		setDeleteDoc(null);
	}
	async function handleRenameDoc(doc, name) {
		await apif(`/chats/${chatId}/documents/${doc.id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name }),
		});
		setDocs((p) =>
			p.map((d) => (d.id === doc.id ? { ...d, display_name: name } : d)),
		);
		setRenameDoc(null);
	}

	const toggleSel = (id) =>
		setSelIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
	// FIX #5: toggleAll has NO tooltip (.tt class removed from that button)
	const toggleAll = () =>
		setSelIds(selIds.length === docs.length ? [] : docs.map((d) => d.id));

	async function sendQuery(query) {
		if (!query.trim() || thinking) return;
		if (selIds.length === 0) {
			alert('Select at least one document');
			return;
		}
		setThinking(true);
		setMessages((p) => [
			...p,
			{
				role: 'user',
				content: query,
				sources: [],
				created_at: new Date().toISOString(),
			},
			{
				role: 'assistant',
				content: '',
				sources: [],
				created_at: new Date().toISOString(),
			},
		]);
		try {
			const res = await fetch(`${API}/chats/${chatId}/search-stream`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ query, chat_id: chatId, doc_ids: selIds }),
			});
			const reader = res.body.getReader();
			const dec = new TextDecoder();
			let bot = '';
			let buf = '';
			while (true) {
				const { value, done } = await reader.read();
				if (done) break;
				buf += dec.decode(value, { stream: true });
				const parts = buf.split('\n');
				buf = parts.pop() || '';
				for (const line of parts) {
					if (!line.startsWith('data:')) continue;
					let p;
					try {
						p = JSON.parse(line.slice(5).trim());
					} catch {
						continue;
					}
					if (p.error) throw new Error(p.error);
					if (p.text) {
						bot += p.text;
						setMessages((prev) => {
							const u = [...prev];
							u[u.length - 1] = { ...u[u.length - 1], content: bot };
							return u;
						});
					}
					if (p.sources)
						setMessages((prev) => {
							const u = [...prev];
							u[u.length - 1] = { ...u[u.length - 1], sources: p.sources };
							return u;
						});
				}
			}
		} catch (e) {
			setMessages((prev) => {
				const u = [...prev];
				u[u.length - 1] = { ...u[u.length - 1], content: '⚠️ ' + e.message };
				return u;
			});
		} finally {
			setThinking(false);
		}
	}

	async function send() {
		const q = input.trim();
		if (!q) return;
		setInput('');
		await sendQuery(q);
	}
	async function submitEdit(idx) {
		const newQ = editVal.trim();
		if (!newQ) return;
		setEditingIdx(null);
		setMessages(messages.slice(0, idx));
		await sendQuery(newQ);
	}
	const handleKey = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			send();
		}
	};
	const totalPages = docs
		.filter((d) => selIds.includes(d.id))
		.reduce((a, d) => a + (d.pages || 0), 0);

	return (
		<>
			<div
				style={{
					display: 'flex',
					flex: 1,
					height: '100vh',
					overflow: 'hidden',
				}}
			>
				{/* FIX #8: doc panel wider (260px) so meta fits on one line */}
				<div
					style={{
						width: 260,
						minWidth: 260,
						borderRight: '1px solid #1e1e2e',
						background: '#0f0f16',
						display: 'flex',
						flexDirection: 'column',
						overflow: 'hidden',
					}}
				>
					<div
						style={{
							padding: '14px 12px 10px',
							borderBottom: '1px solid #1e1e2e',
						}}
					>
						<div
							style={{
								fontSize: '0.7rem',
								fontWeight: 600,
								letterSpacing: '0.1em',
								textTransform: 'uppercase',
								color: '#55556a',
								marginBottom: 10,
							}}
						>
							Documents
						</div>
						<div
							onClick={() => fileRef.current.click()}
							onDragOver={(e) => {
								e.preventDefault();
								setDragOver(true);
							}}
							onDragLeave={() => setDragOver(false)}
							onDrop={(e) => {
								e.preventDefault();
								setDragOver(false);
								Array.from(e.dataTransfer.files).forEach(upload);
							}}
							style={{
								border: `1.5px dashed ${dragOver ? '#7c6af7' : '#2a2a3a'}`,
								borderRadius: 10,
								padding: '14px 10px',
								textAlign: 'center',
								cursor: 'pointer',
								background: dragOver ? 'rgba(124,106,247,.06)' : 'transparent',
								transition: 'all .2s',
							}}
						>
							<div style={{ fontSize: '1.3rem', marginBottom: 4 }}>📄</div>
							<div
								style={{
									fontSize: '0.75rem',
									color: '#55556a',
									lineHeight: 1.4,
								}}
							>
								{uploading ? '⏳ Processing…' : 'Click or drag PDFs'}
							</div>
						</div>
						<input
							ref={fileRef}
							type='file'
							accept='.pdf'
							multiple
							style={{ display: 'none' }}
							onChange={(e) => Array.from(e.target.files).forEach(upload)}
						/>
					</div>

					<div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px' }}>
						{docs.length > 0 && (
							<div
								style={{
									display: 'flex',
									justifyContent: 'space-between',
									alignItems: 'center',
									marginBottom: 8,
								}}
							>
								<span
									style={{
										fontSize: '0.67rem',
										color: '#55556a',
										fontWeight: 600,
										textTransform: 'uppercase',
										letterSpacing: '0.08em',
									}}
								>
									PDFs ({docs.length})
								</span>
								{/* FIX #5: NO tooltip on select/deselect all */}
								<button
									onClick={toggleAll}
									style={{
										background: 'none',
										border: 'none',
										color: '#7c6af7',
										fontSize: '0.7rem',
										cursor: 'pointer',
									}}
								>
									{selIds.length === docs.length
										? 'Deselect all'
										: 'Select all'}
								</button>
							</div>
						)}
						{docs.map((d) => {
							const sel = selIds.includes(d.id);
							const mOpen = docMenuId === d.id;
							// FIX #8 + #9: build meta string on one line
							const metaParts = [];
							if (d.pages)
								metaParts.push(
									`${d.pages} ${d.pages === 1 ? 'page' : 'pages'}`,
								);
							const sz = fmtSize(d.file_size);
							if (sz) metaParts.push(sz);
							const dt = fmtDate(d.created_at);
							if (dt) metaParts.push(dt);
							const metaLine = metaParts.join(' · ');
							return (
								<div
									key={d.id}
									className='doc-item-row'
									style={{
										borderRadius: 8,
										background: sel ? 'rgba(124,106,247,.08)' : 'transparent',
										marginBottom: 4,
										position: 'relative',
										overflow: 'visible',
									}}
								>
									<div
										style={{
											display: 'flex',
											alignItems: 'flex-start',
											gap: 7,
											padding: '7px 8px',
										}}
									>
										<div
											onClick={() => toggleSel(d.id)}
											style={{
												width: 15,
												height: 15,
												borderRadius: 4,
												border: `1.5px solid ${sel ? '#7c6af7' : '#3a3a4a'}`,
												background: sel ? '#7c6af7' : 'transparent',
												display: 'flex',
												alignItems: 'center',
												justifyContent: 'center',
												flexShrink: 0,
												cursor: 'pointer',
												transition: 'all .14s',
												marginTop: 2,
											}}
										>
											{sel && (
												<span
													style={{
														color: 'white',
														fontSize: '0.6rem',
														lineHeight: 1,
													}}
												>
													✓
												</span>
											)}
										</div>
										<div
											onClick={() => toggleSel(d.id)}
											style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
										>
											<div
												style={{
													fontSize: '0.78rem',
													fontWeight: 500,
													color: sel ? '#e8e8f0' : '#8888a0',
													whiteSpace: 'nowrap',
													overflow: 'hidden',
													textOverflow: 'ellipsis',
												}}
												title={d.display_name}
											>
												{d.display_name}
											</div>
											{/* FIX #8: single-line meta, nowrap, ellipsis */}
											<div className='doc-meta' title={metaLine}>
												{metaLine}
											</div>
										</div>
										<div
											style={{ position: 'relative', flexShrink: 0 }}
											ref={docMenuRef}
										>
											<button
												className='doc-menu-btn tt'
												data-tip='Rename or delete'
												onClick={(e) => {
													e.stopPropagation();
													setDocMenuId(mOpen ? null : d.id);
												}}
												style={{
													background: 'transparent',
													border: 'none',
													color: '#55556a',
													fontSize: '0.95rem',
													padding: '2px 4px',
													borderRadius: 4,
													lineHeight: 1,
													cursor: 'pointer',
												}}
												onMouseEnter={(e) => {
													e.currentTarget.style.color = '#9999b3';
													e.currentTarget.style.background =
														'rgba(255,255,255,.06)';
												}}
												onMouseLeave={(e) => {
													e.currentTarget.style.color = '#55556a';
													e.currentTarget.style.background = 'transparent';
												}}
											>
												⋮
											</button>
											{mOpen && (
												<div
													style={{
														position: 'absolute',
														right: 0,
														top: '100%',
														background: '#1c1c2a',
														border: '1px solid #2e2e44',
														borderRadius: 10,
														padding: 5,
														width: 140,
														zIndex: 300,
														boxShadow: '0 8px 32px rgba(0,0,0,.6)',
													}}
												>
													{/* FIX #4: icon buttons in dropdown */}
													<DropItem
														icon={<IconEdit size={13} />}
														label='Rename'
														onClick={() => {
															setRenameDocV(d.display_name);
															setRenameDoc(d);
															setDocMenuId(null);
														}}
													/>
													<div
														style={{
															height: 1,
															background: '#2e2e44',
															margin: '3px 6px',
														}}
													/>
													<DropItem
														icon={<IconTrash size={13} />}
														label='Delete'
														danger
														onClick={() => {
															setDeleteDoc(d);
															setDocMenuId(null);
														}}
													/>
												</div>
											)}
										</div>
									</div>
								</div>
							);
						})}
						{selIds.length > 0 && (
							<div
								style={{
									marginTop: 10,
									padding: '6px 9px',
									background: 'rgba(124,106,247,.08)',
									border: '1px solid rgba(124,106,247,.2)',
									borderRadius: 7,
									fontSize: '0.72rem',
									color: '#a78bfa',
									textAlign: 'center',
								}}
							>
								🔍 {selIds.length} PDF{selIds.length > 1 ? 's' : ''} ·{' '}
								{totalPages} pages
							</div>
						)}
					</div>
				</div>

				{/* Chat area */}
				<div
					style={{
						flex: 1,
						display: 'flex',
						flexDirection: 'column',
						overflow: 'hidden',
						minWidth: 0,
					}}
				>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 10,
							padding: '13px 24px',
							borderBottom: '1px solid #1e1e2e',
							flexShrink: 0,
						}}
					>
						<span
							style={{
								fontFamily: 'Nunito,sans-serif',
								fontWeight: 700,
								fontSize: '0.95rem',
								color: '#e8e8f0',
							}}
						>
							{chatName}
						</span>
						{selIds.length > 0 && (
							<span
								style={{
									display: 'inline-flex',
									alignItems: 'center',
									gap: 5,
									background: '#1a1a24',
									border: '1px solid #2a2a3a',
									borderRadius: 20,
									padding: '3px 10px',
									fontSize: '0.72rem',
									color: '#8888a0',
									marginLeft: 4,
								}}
							>
								<span
									style={{
										width: 5,
										height: 5,
										borderRadius: '50%',
										background: '#10b981',
										animation: 'pulse 2s infinite',
										display: 'inline-block',
									}}
								/>
								{selIds.length} doc{selIds.length > 1 ? 's' : ''} · {totalPages}{' '}
								pages
							</span>
						)}
					</div>

					<div
						ref={scrollRef}
						style={{ flex: 1, overflowY: 'scroll', padding: '24px 0' }}
					>
						<div style={{ maxWidth: 700, margin: '0 auto', padding: '0 24px' }}>
							{messages.length === 0 && (
								<div
									style={{
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'center',
										justifyContent: 'center',
										minHeight: 300,
										color: '#55556a',
										textAlign: 'center',
										gap: 8,
									}}
								>
									<div style={{ fontSize: '1.8rem', opacity: 0.3 }}>💬</div>
									<div style={{ fontSize: '0.87rem' }}>
										{docs.length === 0
											? 'Upload PDFs to start'
											: selIds.length === 0
												? 'Select documents to chat'
												: 'Ask anything about your documents'}
									</div>
								</div>
							)}

							{messages.map((m, i) => (
								<div
									key={i}
									className='msg-wrap'
									style={{ marginBottom: 4, animation: 'fadeUp .2s ease' }}
								>
									{m.role === 'user' ? (
										<div>
											{editingIdx === i ? (
												<div
													style={{
														display: 'flex',
														justifyContent: 'flex-end',
														marginBottom: 6,
													}}
												>
													<div style={{ maxWidth: 540, width: '100%' }}>
														<textarea
															className='edit-prompt-area'
															value={editVal}
															onChange={(e) => setEditVal(e.target.value)}
															onKeyDown={(e) => {
																if (e.key === 'Enter' && !e.shiftKey) {
																	e.preventDefault();
																	submitEdit(i);
																}
																if (e.key === 'Escape') setEditingIdx(null);
															}}
															autoFocus
														/>
														<div
															style={{
																display: 'flex',
																gap: 8,
																marginTop: 6,
																justifyContent: 'flex-end',
															}}
														>
															<button
																onClick={() => setEditingIdx(null)}
																style={{
																	padding: '5px 14px',
																	borderRadius: 8,
																	border: '1px solid #2a2a3a',
																	background: 'transparent',
																	color: '#9999b3',
																	fontSize: '0.8rem',
																}}
															>
																Cancel
															</button>
															<button
																onClick={() => submitEdit(i)}
																style={{
																	padding: '5px 14px',
																	borderRadius: 8,
																	border: 'none',
																	background:
																		'linear-gradient(135deg,#7c6af7,#6d58f0)',
																	color: 'white',
																	fontSize: '0.8rem',
																	fontWeight: 600,
																}}
															>
																Send
															</button>
														</div>
													</div>
												</div>
											) : (
												<div
													style={{
														display: 'flex',
														justifyContent: 'flex-end',
														gap: 9,
														alignItems: 'flex-start',
														marginBottom: 2,
													}}
												>
													<div style={{ maxWidth: 540 }}>
														<div
															style={{
																background: '#1e1b4b',
																border: '1px solid #3730a3',
																color: '#c7d2fe',
																padding: '11px 15px',
																borderRadius: '14px 14px 4px 14px',
																fontSize: '0.88rem',
																lineHeight: 1.72,
																textAlign: 'left',
															}}
														>
															{m.content}
														</div>
														{/* FIX #2: only user messages get the meta bar (timestamp + edit + copy icons) */}
														<div
															className='msg-meta'
															style={{ justifyContent: 'flex-end' }}
														>
															{m.created_at && (
																<span
																	style={{
																		fontSize: '0.68rem',
																		color: '#55556a',
																	}}
																>
																	{fmtTime(m.created_at)}
																</span>
															)}
															{/* FIX #4: SVG icon buttons */}
															<button
																className='icon-btn tt'
																data-tip='Edit prompt'
																onClick={() => {
																	setEditVal(m.content);
																	setEditingIdx(i);
																}}
															>
																<IconEdit size={13} />
															</button>
															<CopyIconBtn
																text={m.content}
																tip='Copy message'
															/>
														</div>
													</div>
													<div
														style={{
															width: 30,
															height: 30,
															borderRadius: 9,
															background:
																'linear-gradient(135deg,#3730a3,#4338ca)',
															display: 'flex',
															alignItems: 'center',
															justifyContent: 'center',
															fontSize: '0.63rem',
															fontWeight: 700,
															color: 'white',
															flexShrink: 0,
															marginTop: 2,
														}}
													>
														You
													</div>
												</div>
											)}
										</div>
									) : (
										<div
											style={{
												display: 'flex',
												gap: 9,
												alignItems: 'flex-start',
												marginBottom: 2,
											}}
										>
											<div
												style={{
													width: 30,
													height: 30,
													borderRadius: 9,
													background: 'linear-gradient(135deg,#7c6af7,#a78bfa)',
													display: 'flex',
													alignItems: 'center',
													justifyContent: 'center',
													fontSize: '0.63rem',
													fontWeight: 700,
													color: 'white',
													flexShrink: 0,
													marginTop: 2,
												}}
											>
												AI
											</div>
											<div style={{ flex: 1, minWidth: 0 }}>
												<div
													className='chat-bubble-ai'
													style={{
														background: '#111118',
														border: '1px solid #1e1e2e',
														color: '#e8e8f0',
														padding: '12px 16px',
														borderRadius: '14px 14px 14px 4px',
														fontSize: '0.88rem',
														lineHeight: 1.72,
													}}
												>
													{!m.content &&
													thinking &&
													i === messages.length - 1 ? (
														<ThinkingState />
													) : (
														<>
															<div className='md-body'>
																<ReactMarkdown
																	remarkPlugins={[remarkGfm]}
																	components={{
																		code({
																			node,
																			inline,
																			className,
																			children,
																			...props
																		}) {
																			const match = /language-(\w+)/.exec(
																				className || '',
																			);
																			if (!inline && match) {
																				const codeStr = String(
																					children,
																				).replace(/\n$/, '');
																				return (
																					<div
																						className='code-block-wrap'
																						style={{
																							position: 'relative',
																							borderRadius: 10,
																							overflow: 'hidden',
																						}}
																					>
																						<CodeCopyBtn text={codeStr} />
																						<SyntaxHighlighter
																							style={oneDark}
																							language={match[1]}
																							PreTag='div'
																							wrapLines={false}
																							wrapLongLines={false}
																							customStyle={{
																								margin: 0,
																								borderRadius: 10,
																								fontSize: '0.82em',
																								overflowX: 'auto',
																								whiteSpace: 'pre',
																								wordBreak: 'normal',
																								overflowWrap: 'normal',
																							}}
																							codeTagProps={{
																								style: {
																									whiteSpace: 'pre',
																									wordBreak: 'normal',
																									overflowWrap: 'normal',
																									display: 'block',
																									fontFamily:
																										"'JetBrains Mono',monospace",
																								},
																							}}
																							{...props}
																						>
																							{codeStr}
																						</SyntaxHighlighter>
																					</div>
																				);
																			}
																			return (
																				<code className={className} {...props}>
																					{children}
																				</code>
																			);
																		},
																	}}
																>
																	{m.content}
																</ReactMarkdown>
															</div>
															{thinking && i === messages.length - 1 && (
																<span className='cursor-blink' />
															)}
														</>
													)}
												</div>

												{/* FIX #1: copy response button with "Copied!" feedback */}
												{m.content && !thinking && (
													<CopyResponseBtn text={m.content} />
												)}

												{/* FIX #2: NO msg-meta / timestamp on AI side */}
												{m.sources?.length > 0 && (
													<SourceChip sources={m.sources} />
												)}
											</div>
										</div>
									)}
								</div>
							))}
						</div>
					</div>

					<div
						style={{
							flexShrink: 0,
							padding: '12px 24px 20px',
							borderTop: '1px solid #1e1e2e',
						}}
					>
						<div style={{ maxWidth: 700, margin: '0 auto' }}>
							<div
								style={{
									display: 'flex',
									alignItems: 'flex-end',
									gap: 10,
									background: '#111118',
									border: '1.5px solid #2a2a3a',
									borderRadius: 16,
									padding: '10px 12px 10px 16px',
									transition: 'border-color .2s',
									boxShadow: '0 2px 16px rgba(0,0,0,.3)',
								}}
								onFocusCapture={(e) =>
									(e.currentTarget.style.borderColor = '#7c6af7')
								}
								onBlurCapture={(e) =>
									(e.currentTarget.style.borderColor = '#2a2a3a')
								}
							>
								<input
									value={input}
									onChange={(e) => setInput(e.target.value)}
									onKeyDown={handleKey}
									placeholder={
										selIds.length === 0
											? 'Select a document first…'
											: selIds.length === 1
												? 'Ask about your document…'
												: `Ask across ${selIds.length} documents…`
									}
									disabled={thinking || selIds.length === 0}
									style={{
										flex: 1,
										background: 'transparent',
										border: 'none',
										color: '#e8e8f0',
										fontSize: '0.91rem',
										fontFamily: 'Inter,sans-serif',
										padding: '2px 0',
									}}
								/>
								<button
									onClick={send}
									disabled={!input.trim() || thinking || selIds.length === 0}
									className='tt'
									data-tip='Send (Enter)'
									style={{
										padding: '7px 16px',
										borderRadius: 10,
										border: 'none',
										background:
											!input.trim() || thinking || !selIds.length
												? '#1e1e2e'
												: 'linear-gradient(135deg,#7c6af7,#6d58f0)',
										color:
											!input.trim() || thinking || !selIds.length
												? '#55556a'
												: 'white',
										fontWeight: 600,
										fontSize: '0.84rem',
										cursor:
											!input.trim() || thinking || !selIds.length
												? 'not-allowed'
												: 'pointer',
										flexShrink: 0,
										transition: 'all .15s',
										boxShadow:
											!input.trim() || thinking || !selIds.length
												? 'none'
												: '0 4px 14px rgba(124,106,247,.3)',
									}}
								>
									{thinking ? '…' : 'Send ↑'}
								</button>
							</div>
							<div
								style={{
									textAlign: 'center',
									fontSize: '0.68rem',
									color: '#3a3a4a',
									marginTop: 7,
								}}
							>
								Docwise may make mistakes · Verify with your documents
							</div>
						</div>
					</div>
				</div>
			</div>

			{renameDoc && (
				<Modal title='Rename Document' onClose={() => setRenameDoc(null)}>
					<input
						autoFocus
						value={renameDocV}
						onChange={(e) => setRenameDocV(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') handleRenameDoc(renameDoc, renameDocV);
						}}
						style={mInp}
					/>
					<ModalActions
						confirm='Save'
						onConfirm={() => handleRenameDoc(renameDoc, renameDocV)}
						onCancel={() => setRenameDoc(null)}
					/>
				</Modal>
			)}
			{deleteDoc && (
				<Modal title='Remove Document?' onClose={() => setDeleteDoc(null)}>
					<p
						style={{
							fontSize: '0.85rem',
							color: '#9999b3',
							lineHeight: 1.65,
							marginBottom: 20,
						}}
					>
						<b style={{ color: '#e8e8f0' }}>{deleteDoc.display_name}</b> will be
						removed from this chat.
					</p>
					<ModalActions
						confirm='Remove'
						danger
						onConfirm={() => handleDeleteDoc(deleteDoc)}
						onCancel={() => setDeleteDoc(null)}
					/>
				</Modal>
			)}
		</>
	);
}

// ── FIX #1: Copy Response Button with "Copied!" state ────────────────────────
function CopyResponseBtn({ text }) {
	const [copied, setCopied] = useState(false);
	function doCopy() {
		copyText(text);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	}
	return (
		<button
			className={`copy-response-btn${copied ? ' copied' : ''}`}
			onClick={doCopy}
		>
			{copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
			{copied ? 'Copied!' : 'Copy response'}
		</button>
	);
}

// ── FIX #4: inline icon copy button (for user messages) ──────────────────────
function CopyIconBtn({ text, tip }) {
	const [copied, setCopied] = useState(false);
	function doCopy() {
		copyText(text);
		setCopied(true);
		setTimeout(() => setCopied(false), 1500);
	}
	return (
		<button
			className={`icon-btn tt${copied ? ' copied' : ''}`}
			data-tip={copied ? 'Copied!' : tip}
			onClick={doCopy}
			style={{ color: copied ? '#10b981' : undefined }}
		>
			{copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
		</button>
	);
}

// ── Code block copy button ────────────────────────────────────────────────────
function CodeCopyBtn({ text }) {
	const [copied, setCopied] = useState(false);
	function doCopy() {
		copyText(text);
		setCopied(true);
		setTimeout(() => setCopied(false), 1500);
	}
	return (
		<button
			className={`code-copy-btn${copied ? ' copied' : ''}`}
			onClick={doCopy}
			style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}
		>
			{copied ? (
				<>
					<IconCheck size={12} /> Copied
				</>
			) : (
				<>
					<IconCopy size={12} /> Copy
				</>
			)}
		</button>
	);
}

// ── Source chip ───────────────────────────────────────────────────────────────
function SourceChip({ sources }) {
	if (!sources || sources.length === 0) return null;
	return (
		<div
			style={{
				marginTop: 8,
				display: 'flex',
				flexWrap: 'wrap',
				gap: 5,
				alignItems: 'center',
			}}
		>
			<span style={{ fontSize: '0.68rem', color: '#55556a' }}>Source:</span>
			{sources.map((s, i) => {
				const name = s.filename ? s.filename.replace(/\.pdf$/i, '') : 'Unknown';
				const pages = Array.isArray(s.pages)
					? s.pages.length === 1
						? `p.${s.pages[0]}`
						: `p.${s.pages.join(',')}`
					: s.page
						? `p.${s.page}`
						: '';
				return (
					<span
						key={i}
						style={{
							display: 'inline-flex',
							alignItems: 'center',
							padding: '4px 11px',
							background: 'rgba(245,158,11,.08)',
							border: '1px solid rgba(245,158,11,.25)',
							borderRadius: 20,
							fontSize: '0.73rem',
							color: '#d4a847',
							fontWeight: 500,
							whiteSpace: 'nowrap',
						}}
					>
						📄 {name}
						{pages ? ' · ' + pages : ''}
					</span>
				);
			})}
		</div>
	);
}

// ── ThinkingState ─────────────────────────────────────────────────────────────
function ThinkingState() {
	const [label, setLabel] = useState('AI is thinking');
	useEffect(() => {
		const msgs = [
			'AI is thinking',
			'Searching documents',
			'Reranking results',
			'Composing answer',
		];
		let i = 0;
		const t = setInterval(() => {
			i = (i + 1) % msgs.length;
			setLabel(msgs[i]);
		}, 1800);
		return () => clearInterval(t);
	}, []);
	return (
		<span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
			<span style={{ display: 'flex', gap: 4 }}>
				{[0, 1, 2].map((i) => (
					<span
						key={i}
						style={{
							width: 6,
							height: 6,
							borderRadius: '50%',
							background: '#7c6af7',
							display: 'inline-block',
							animation: `dotBounce 1.2s ${i * 0.2}s infinite`,
						}}
					/>
				))}
			</span>
			<span
				style={{ fontSize: '0.8rem', color: '#7c6af7', fontStyle: 'italic' }}
			>
				{label}…
			</span>
		</span>
	);
}

// ── Welcome ───────────────────────────────────────────────────────────────────
function Welcome({ onNew }) {
	return (
		<div
			style={{
				flex: 1,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				padding: 40,
				textAlign: 'center',
			}}
		>
			<div
				style={{
					width: 64,
					height: 64,
					background: 'linear-gradient(135deg,#7c6af7,#f59e0b)',
					borderRadius: 18,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontSize: '1.7rem',
					marginBottom: 20,
					boxShadow: '0 16px 50px rgba(124,106,247,.3)',
				}}
			>
				◈
			</div>
			<div
				style={{
					fontFamily: 'Nunito,sans-serif',
					fontSize: '1.8rem',
					fontWeight: 800,
					marginBottom: 10,
					letterSpacing: '-.02em',
				}}
			>
				Welcome to Docwise
			</div>
			<div
				style={{
					fontSize: '0.91rem',
					color: '#8888a0',
					maxWidth: 340,
					lineHeight: 1.7,
					marginBottom: 28,
				}}
			>
				Create a chat, upload your PDFs and ask questions. Each chat keeps its
				documents separate.
			</div>
			<div
				style={{
					display: 'flex',
					gap: 10,
					flexWrap: 'wrap',
					justifyContent: 'center',
					marginBottom: 32,
				}}
			>
				{[
					'⚡ Hybrid Search',
					'🔀 AI Reranking',
					'✏️ Edit Prompts',
					'✨ Markdown',
				].map((feat) => (
					<span
						key={feat}
						style={{
							fontSize: '0.78rem',
							color: '#7c6af7',
							background: 'rgba(124,106,247,.1)',
							border: '1px solid rgba(124,106,247,.2)',
							borderRadius: 20,
							padding: '4px 12px',
						}}
					>
						{feat}
					</span>
				))}
			</div>
			<button
				onClick={onNew}
				style={{
					padding: '11px 26px',
					borderRadius: 10,
					border: 'none',
					background: 'linear-gradient(135deg,#7c6af7,#6d58f0)',
					color: 'white',
					fontWeight: 600,
					fontSize: '0.92rem',
					cursor: 'pointer',
					boxShadow: '0 4px 18px rgba(124,106,247,.35)',
				}}
				onMouseEnter={(e) =>
					(e.currentTarget.style.transform = 'translateY(-1px)')
				}
				onMouseLeave={(e) => (e.currentTarget.style.transform = '')}
			>
				＋ Create your first chat
			</button>
		</div>
	);
}

// ── Shared ────────────────────────────────────────────────────────────────────
function DropItem({ icon, label, danger, onClick }) {
	return (
		<button
			onClick={onClick}
			style={{
				display: 'flex',
				alignItems: 'center',
				gap: 8,
				padding: '8px 11px',
				borderRadius: 7,
				border: 'none',
				background: 'transparent',
				cursor: 'pointer',
				width: '100%',
				color: danger ? '#ef4444' : '#e8e8f0',
				fontSize: '0.84rem',
				transition: 'background .12s',
			}}
			onMouseEnter={(e) =>
				(e.currentTarget.style.background = danger
					? 'rgba(239,68,68,.1)'
					: '#2a2a3e')
			}
			onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
		>
			{icon} {label}
		</button>
	);
}
function Modal({ title, children, onClose }) {
	return (
		<div
			onClick={onClose}
			style={{
				position: 'fixed',
				inset: 0,
				background: 'rgba(0,0,0,.7)',
				zIndex: 1000,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}
		>
			<div
				onClick={(e) => e.stopPropagation()}
				style={{
					background: '#111118',
					border: '1px solid #2a2a3a',
					borderRadius: 16,
					padding: '24px 24px 20px',
					width: 380,
					boxShadow: '0 24px 80px rgba(0,0,0,.8)',
					animation: 'modalIn .18s ease',
				}}
			>
				<h3
					style={{
						fontFamily: 'Nunito,sans-serif',
						fontSize: '1rem',
						fontWeight: 700,
						marginBottom: 14,
						color: '#e8e8f0',
					}}
				>
					{title}
				</h3>
				{children}
			</div>
		</div>
	);
}
function ModalActions({ confirm, onConfirm, onCancel, danger }) {
	return (
		<div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
			<button
				onClick={onConfirm}
				style={{
					flex: 1,
					padding: '9px 14px',
					borderRadius: 9,
					border: 'none',
					background: danger
						? 'linear-gradient(135deg,#dc2626,#b91c1c)'
						: 'linear-gradient(135deg,#7c6af7,#6d58f0)',
					color: 'white',
					fontWeight: 600,
					fontSize: '0.84rem',
					cursor: 'pointer',
				}}
			>
				{confirm}
			</button>
			<button
				onClick={onCancel}
				style={{
					flex: 1,
					padding: '9px 14px',
					borderRadius: 9,
					border: '1px solid #2a2a3a',
					background: 'transparent',
					color: '#9999b3',
					fontWeight: 500,
					fontSize: '0.84rem',
					cursor: 'pointer',
				}}
			>
				Cancel
			</button>
		</div>
	);
}
const mInp = {
	width: '100%',
	padding: '10px 13px',
	borderRadius: 9,
	background: '#1a1a24',
	border: '1.5px solid #2a2a3a',
	color: '#e8e8f0',
	fontSize: '0.9rem',
	outline: 'none',
	marginBottom: 14,
	fontFamily: 'Inter,sans-serif',
};
