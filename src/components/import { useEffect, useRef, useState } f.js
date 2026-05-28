// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================

import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';

const API = 'http://127.0.0.1:8000';
const apif = (path, opts = {}) => fetch(API + path, opts).then((r) => r.json());

function fmtSize(b) {
	if (!b) return '';
	if (b < 1024) return b + 'B';
	if (b < 1048576) return (b / 1024).toFixed(1) + 'KB';
	return (b / 1048576).toFixed(1) + 'MB';
}
function fmtDate(iso) {
	if (!iso) return '';
	try {
		return new Date(iso.replace(' ', 'T')).toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
		});
	} catch {
		return iso;
	}
}
function fmtTime(iso) {
	if (!iso) return '';
	try {
		return new Date(iso.replace(' ', 'T')).toLocaleTimeString(undefined, {
			hour: '2-digit',
			minute: '2-digit',
		});
	} catch {
		return '';
	}
}

function copyText(text) {
	if (navigator.clipboard) {
		navigator.clipboard.writeText(text);
	} else {
		const t = document.createElement('textarea');
		t.value = text;
		document.body.appendChild(t);
		t.select();
		document.execCommand('copy');
		document.body.removeChild(t);
	}
}

// ════════════════════════════════════════
// ROOT
// ════════════════════════════════════════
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
				/* FIX #2: 8px scrollbar */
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
				@keyframes spin{to{transform:rotate(360deg)}}
				@keyframes tooltipIn{from{opacity:0;transform:translateX(-50%) translateY(4px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
				input:focus,textarea:focus{outline:none;}
				button{cursor:pointer;font-family:inherit;}

				/* FIX #7: chat response max-width matches input */
				.chat-bubble-ai{max-width:660px;width:100%;}

				/* Markdown */
				.md-body{font-size:0.88rem;line-height:1.75;color:#e8e8f0;text-align:left;}
				.md-body p{margin-bottom:0.65em;}
				.md-body p:last-child{margin-bottom:0;}
				.md-body strong{color:#c4b5fd;font-weight:600;}
				.md-body em{color:#a5b4fc;font-style:italic;}
				.md-body ul,.md-body ol{padding-left:1.4em;margin-bottom:0.65em;}
				.md-body li{margin-bottom:0.2em;}
				.md-body h1,.md-body h2,.md-body h3{font-family:'Nunito',sans-serif;font-weight:700;margin:0.8em 0 0.4em;color:#e8e8f0;}
				.md-body h1{font-size:1.15em;}.md-body h2{font-size:1.05em;}.md-body h3{font-size:0.97em;}
				.md-body blockquote{border-left:2px solid #7c6af7;padding-left:12px;color:#9999b3;margin:0.5em 0;}
				/* FIX #9: inline code font size 1px less than response font (0.88rem → 0.87rem) */
				.md-body code{background:#1a1a2e;border:1px solid #2a2a44;border-radius:4px;padding:1px 5px;font-family:'JetBrains Mono',monospace;font-size:0.87rem;color:#a78bfa;}
				.md-body pre{margin:0.6em 0;border-radius:10px;overflow-x:auto;border:1px solid #2a2a3a;}
				.md-body pre code{background:none;border:none;padding:0;color:inherit;white-space:pre!important;word-break:normal!important;overflow-wrap:normal!important;}
				.md-body table{width:100%;border-collapse:collapse;margin:0.7em 0;font-size:0.83em;}
				.md-body th{background:#1a1a28;color:#a78bfa;font-weight:600;text-align:left;padding:7px 10px;border-bottom:1px solid #2a2a3a;}
				.md-body td{padding:6px 10px;border-bottom:1px solid #1e1e2e;color:#c4c4d8;}
				.md-body tr:hover td{background:rgba(124,106,247,.04);}
				.md-body a{color:#818cf8;text-decoration:underline;}
				.md-body hr{border:none;border-top:1px solid #1e1e2e;margin:0.8em 0;}
				.cursor-blink{display:inline-block;width:2px;height:1em;background:#7c6af7;margin-left:2px;vertical-align:text-bottom;animation:blink 1s step-start infinite;border-radius:1px;}

				/* FIX #1: visible border on chat items */
				.chat-item{border:1.5px solid #252535!important;transition:all .15s!important;}
				.chat-item:hover{border-color:#3a3a5a!important;background:rgba(124,106,247,.07)!important;}
				.chat-item.active{border-color:#7c6af7!important;background:rgba(124,106,247,.14)!important;}

				/* doc row hover */
				.doc-item-row{border:1px solid #1e1e2e;transition:all .14s;}
				.doc-item-row:hover{border-color:#2a2a3a;}
				.doc-item-row .doc-menu-btn{opacity:0;transition:opacity .15s;}
				.doc-item-row:hover .doc-menu-btn{opacity:1;}

				/* FIX #5: attractive tooltip */
				.tt{position:relative;display:inline-flex;}
				.tt::after{
					content:attr(data-tip);
					position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%) translateY(4px);
					background:linear-gradient(135deg,#1c1c2e,#252540);
					border:1px solid #3a3a5a;color:#c4b5fd;
					font-size:0.71rem;font-family:Inter,sans-serif;font-weight:500;
					padding:5px 10px;border-radius:8px;white-space:nowrap;
					pointer-events:none;opacity:0;transition:opacity .15s,transform .15s;
					box-shadow:0 4px 16px rgba(0,0,0,.5);
					letter-spacing:0.01em;z-index:9999;
				}
				.tt:hover::after{opacity:1;transform:translateX(-50%) translateY(0);animation:tooltipIn .15s ease;}
				@keyframes tooltipIn{from{opacity:0;transform:translateX(-50%) translateY(4px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}

				/* FIX #10: copy full response button */
				.copy-response-btn{
					display:inline-flex;align-items:center;gap:6px;
					margin-top:10px;padding:6px 14px;
					background:linear-gradient(135deg,rgba(124,106,247,.15),rgba(167,139,250,.1));
					border:1px solid rgba(124,106,247,.35);
					border-radius:8px;color:#a78bfa;font-size:0.76rem;font-weight:600;
					cursor:pointer;transition:all .15s;font-family:Inter,sans-serif;
				}
				.copy-response-btn:hover{background:linear-gradient(135deg,rgba(124,106,247,.25),rgba(167,139,250,.18));border-color:rgba(124,106,247,.6);color:#c4b5fd;}

				/* FIX #8: copy button inside code block */
				.code-block-wrap{position:relative;}
				.code-copy-btn{
					position:absolute;top:8px;right:8px;
					background:rgba(124,106,247,.2);border:1px solid rgba(124,106,247,.4);
					color:#a78bfa;border-radius:6px;padding:3px 8px;
					font-size:0.7rem;cursor:pointer;opacity:0;transition:opacity .15s;
					font-family:Inter,sans-serif;
				}
				.code-block-wrap:hover .code-copy-btn{opacity:1;}

				/* FIX #12: message meta bar */
				.msg-meta{display:flex;align-items:center;gap:8px;margin-top:5px;opacity:0;transition:opacity .15s;}
				.msg-wrap:hover .msg-meta{opacity:1;}

				/* FIX #6: edit prompt textarea */
				.edit-prompt-area{
					width:100%;padding:10px 13px;
					background:#1a1a24;border:1.5px solid #7c6af7;
					border-radius:10px;color:#e8e8f0;
					font-size:0.88rem;font-family:Inter,sans-serif;
					resize:vertical;min-height:60px;line-height:1.6;
				}
				.edit-prompt-area:focus{outline:none;}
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
						cursor: 'pointer',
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
						drawerOpen={drawer}
						onChatRenamed={updateName}
					/>
				) : (
					<Welcome onNew={newChat} />
				)}
			</div>
		</div>
	);
}

// ════════════════════════════════════════
// DRAWER
// ════════════════════════════════════════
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
					<button
						onClick={onToggle}
						className='tt'
						data-tip='Collapse'
						style={{
							background: 'transparent',
							border: 'none',
							color: '#55556a',
							fontSize: '0.95rem',
							padding: '4px 6px',
							borderRadius: 6,
							cursor: 'pointer',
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
						className='tt'
						data-tip='Start a new chat'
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
											icon='✏️'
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
											icon='🗑️'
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

// ════════════════════════════════════════
// CHAT WINDOW
// ════════════════════════════════════════
function ChatWindow({ chatId, chatName, drawerOpen, onChatRenamed }) {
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
	// FIX #6: edit prompt state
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

	// FIX #6: submit edited prompt — replace user message and re-run
	async function submitEdit(idx) {
		const newQ = editVal.trim();
		if (!newQ) return;
		setEditingIdx(null);
		// Truncate messages to just before this user message
		const trimmed = messages.slice(0, idx);
		setMessages(trimmed);
		setInput('');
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
				{/* Doc panel */}
				<div
					style={{
						width: 230,
						minWidth: 230,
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
								<button
									onClick={toggleAll}
									className='tt'
									data-tip={
										selIds.length === docs.length
											? 'Deselect all'
											: 'Select all'
									}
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
											className='tt'
											data-tip={sel ? 'Deselect' : 'Select for search'}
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
											<div
												style={{
													fontSize: '0.63rem',
													color: '#55556a',
													marginTop: 2,
													display: 'flex',
													gap: 6,
													flexWrap: 'wrap',
												}}
											>
												<span>{d.pages} pg</span>
												{d.file_size > 0 && (
													<span>· {fmtSize(d.file_size)}</span>
												)}
												{d.created_at && <span>· {fmtDate(d.created_at)}</span>}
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
													<DropItem
														icon='✏️'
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
														icon='🗑️'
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
					{/* Topbar */}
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

					{/* Messages */}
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
											{/* FIX #6: edit mode */}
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
																	cursor: 'pointer',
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
																	cursor: 'pointer',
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
														{/* FIX #12: timestamp + edit + copy on right */}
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
															<button
																className='tt'
																data-tip='Edit this prompt'
																onClick={() => {
																	setEditVal(m.content);
																	setEditingIdx(i);
																}}
																style={{
																	background: 'transparent',
																	border: 'none',
																	color: '#55556a',
																	fontSize: '0.75rem',
																	cursor: 'pointer',
																	padding: '2px 5px',
																	borderRadius: 5,
																}}
																onMouseEnter={(e) =>
																	(e.currentTarget.style.color = '#9999b3')
																}
																onMouseLeave={(e) =>
																	(e.currentTarget.style.color = '#55556a')
																}
															>
																✏️
															</button>
															<button
																className='tt'
																data-tip='Copy message'
																onClick={() => copyText(m.content)}
																style={{
																	background: 'transparent',
																	border: 'none',
																	color: '#55556a',
																	fontSize: '0.75rem',
																	cursor: 'pointer',
																	padding: '2px 5px',
																	borderRadius: 5,
																}}
																onMouseEnter={(e) =>
																	(e.currentTarget.style.color = '#9999b3')
																}
																onMouseLeave={(e) =>
																	(e.currentTarget.style.color = '#55556a')
																}
															>
																📋
															</button>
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
												{/* FIX #7: width matches input (maxWidth 660px) */}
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
																						{/* FIX #8: copy button inside code block */}
																						<CopyButton text={codeStr} />
																						{/* FIX #9: font size 0.87rem (1px less than 0.88rem) */}
																						<SyntaxHighlighter
																							style={oneDark}
																							language={match[1]}
																							PreTag='div'
																							wrapLines={false}
																							wrapLongLines={false}
																							customStyle={{
																								margin: 0,
																								borderRadius: 10,
																								fontSize: '0.87rem',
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

												{/* FIX #10: copy full response button at bottom */}
												{m.content && !thinking && (
													<button
														className='copy-response-btn'
														onClick={() => copyText(m.content)}
													>
														📋 Copy full response
													</button>
												)}

												{/* FIX #11: clean source chip */}
												{m.sources?.length > 0 && (
													<SourceChip sources={m.sources} />
												)}

												{/* FIX #12: timestamp for AI message */}
												<div
													className='msg-meta'
													style={{ justifyContent: 'flex-start', marginTop: 4 }}
												>
													{m.created_at && (
														<span
															style={{ fontSize: '0.68rem', color: '#55556a' }}
														>
															{fmtTime(m.created_at)}
														</span>
													)}
													<button
														className='tt'
														data-tip='Copy response'
														onClick={() => copyText(m.content)}
														style={{
															background: 'transparent',
															border: 'none',
															color: '#55556a',
															fontSize: '0.75rem',
															cursor: 'pointer',
															padding: '2px 5px',
															borderRadius: 5,
														}}
														onMouseEnter={(e) =>
															(e.currentTarget.style.color = '#9999b3')
														}
														onMouseLeave={(e) =>
															(e.currentTarget.style.color = '#55556a')
														}
													>
														📋
													</button>
												</div>
											</div>
										</div>
									)}
								</div>
							))}
						</div>
					</div>

					{/* Input */}
					<div
						style={{
							flexShrink: 0,
							padding: '12px 24px 20px',
							borderTop: '1px solid #1e1e2e',
						}}
					>
						{/* FIX #7: maxWidth:700 matches bubble maxWidth */}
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

// ════════════════════════════════════════
// FIX #8: Copy button inside code block
// ════════════════════════════════════════
function CopyButton({ text }) {
	const [copied, setCopied] = useState(false);
	function doCopy() {
		copyText(text);
		setCopied(true);
		setTimeout(() => setCopied(false), 1500);
	}
	return (
		<button
			className='code-copy-btn'
			onClick={doCopy}
			style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}
		>
			{copied ? '✅ Copied' : '📋 Copy'}
		</button>
	);
}

// ════════════════════════════════════════
// FIX #11: Source chip — one chip, all pages, no ellipsis
// ════════════════════════════════════════
function SourceChip({ sources }) {
	// sources from backend: [{doc_id, filename, pages:[2,3,4]}]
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
				// FIX #11: show all pages, no truncation
				const pages = Array.isArray(s.pages)
					? s.pages.length === 1
						? `page-${s.pages[0]}`
						: `page-${s.pages.join(',')}`
					: s.page
						? `page-${s.page}`
						: '';
				const label = `📄 ${name}${pages ? '. ' + pages : ''}`;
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
							whiteSpace: 'nowrap', // FIX #11: no ellipsis, never truncated
						}}
					>
						{label}
					</span>
				);
			})}
		</div>
	);
}

// ════════════════════════════════════════
// THINKING STATE
// ════════════════════════════════════════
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

// ════════════════════════════════════════
// WELCOME
// ════════════════════════════════════════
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
					letterSpacing: '-0.02em',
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

// ════════════════════════════════════════
// SHARED COMPONENTS
// ════════════════════════════════════════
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
	const bg = danger
		? 'linear-gradient(135deg,#dc2626,#b91c1c)'
		: 'linear-gradient(135deg,#7c6af7,#6d58f0)';
	return (
		<div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
			<button
				onClick={onConfirm}
				style={{
					flex: 1,
					padding: '9px 14px',
					borderRadius: 9,
					border: 'none',
					background: bg,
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

// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================

import { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

const API = 'http://127.0.0.1:8000';
const f = (path, opts = {}) => fetch(API + path, opts).then((r) => r.json());

// ════════════════════════════════════════
// HELPERS
// ════════════════════════════════════════
function fmtSize(bytes) {
	if (!bytes) return '';
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fmtDate(iso) {
	if (!iso) return '';
	try {
		return new Date(iso.replace(' ', 'T')).toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
		});
	} catch {
		return iso;
	}
}

// ════════════════════════════════════════
// ROOT
// ════════════════════════════════════════
export default function App() {
	const [chats, setChats] = useState([]);
	const [activeId, setActiveId] = useState(null);
	const [drawer, setDrawer] = useState(true);

	useEffect(() => {
		f('/chats').then((data) => {
			setChats(data);
			if (data.length > 0) setActiveId(data[0].id);
		});
	}, []);

	async function newChat() {
		const c = await f('/chats', { method: 'POST' });
		setChats((p) => [c, ...p]);
		setActiveId(c.id);
	}

	function updateChatName(id, name) {
		setChats((p) => p.map((c) => (c.id === id ? { ...c, name } : c)));
	}

	async function renameChat(id, name) {
		await f(`/chats/${id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name }),
		});
		updateChatName(id, name);
	}

	async function deleteChat(id) {
		await f(`/chats/${id}`, { method: 'DELETE' });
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
				fontFamily: 'Inter, sans-serif',
				overflow: 'hidden',
			}}
		>
			<style>{`
				@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
				* { box-sizing: border-box; margin: 0; padding: 0; }

				/* FIX #4: Visible scrollbar in chat area */
				::-webkit-scrollbar { width: 5px; }
				::-webkit-scrollbar-track { background: #111118; border-radius: 4px; }
				::-webkit-scrollbar-thumb { background: #2e2e44; border-radius: 4px; }
				::-webkit-scrollbar-thumb:hover { background: #4a4a6a; }

				@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
				@keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
				@keyframes dotBounce { 0%,80%,100%{transform:translateY(0);opacity:.5} 40%{transform:translateY(-5px);opacity:1} }
				@keyframes drawerIn { from{transform:translateX(-100%)} to{transform:translateX(0)} }
				@keyframes modalIn { from{opacity:0;transform:scale(.96) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
				@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
				@keyframes spin { to { transform: rotate(360deg); } }
				input:focus { outline: none; }
				button { cursor: pointer; font-family: inherit; }

				/* FIX #3: AI response text-align left */
				.md-body { font-size: 0.88rem; line-height: 1.75; color: #e8e8f0; text-align: left; }
				.md-body p { margin-bottom: 0.65em; text-align: left; }
				.md-body p:last-child { margin-bottom: 0; }
				.md-body strong { color: #c4b5fd; font-weight: 600; }
				.md-body em { color: #a5b4fc; font-style: italic; }
				.md-body ul, .md-body ol { padding-left: 1.4em; margin-bottom: 0.65em; text-align: left; }
				.md-body li { margin-bottom: 0.2em; text-align: left; }
				.md-body h1,.md-body h2,.md-body h3 { font-family: 'Nunito',sans-serif; font-weight: 700; margin: 0.8em 0 0.4em; color: #e8e8f0; text-align: left; }
				.md-body h1 { font-size: 1.15em; }
				.md-body h2 { font-size: 1.05em; }
				.md-body h3 { font-size: 0.97em; }
				.md-body blockquote { border-left: 2px solid #7c6af7; padding-left: 12px; color: #9999b3; margin: 0.5em 0; text-align: left; }
				.md-body code { background: #1a1a2e; border: 1px solid #2a2a44; border-radius: 4px; padding: 1px 5px; font-family: 'JetBrains Mono', monospace; font-size: 0.82em; color: #a78bfa; }

				/* FIX #2: Syntax highlighting multiline - ensure pre/code blocks don't collapse lines */
				.md-body pre { margin: 0.6em 0; border-radius: 10px; overflow-x: auto; border: 1px solid #2a2a3a; }
				.md-body pre > div { overflow-x: auto !important; }
				.md-body pre code { background: none; border: none; padding: 0; color: inherit; font-size: 0.82em; white-space: pre !important; word-break: normal !important; overflow-wrap: normal !important; }
				.syntax-block { overflow-x: auto !important; }
				.syntax-block * { white-space: pre !important; word-break: normal !important; }

				.md-body table { width: 100%; border-collapse: collapse; margin: 0.7em 0; font-size: 0.83em; }
				.md-body th { background: #1a1a28; color: #a78bfa; font-weight: 600; text-align: left; padding: 7px 10px; border-bottom: 1px solid #2a2a3a; }
				.md-body td { padding: 6px 10px; border-bottom: 1px solid #1e1e2e; color: #c4c4d8; text-align: left; }
				.md-body tr:hover td { background: rgba(124,106,247,.04); }
				.md-body a { color: #818cf8; text-decoration: underline; }
				.md-body hr { border: none; border-top: 1px solid #1e1e2e; margin: 0.8em 0; }

				.cursor-blink { display: inline-block; width: 2px; height: 1em; background: #7c6af7; margin-left: 2px; vertical-align: text-bottom; animation: blink 1s step-start infinite; border-radius: 1px; }

				/* FIX #6: Always show doc menu button (both rename and delete visible on hover) */
				.doc-item-row .doc-menu-btn { opacity: 0; transition: opacity .15s; }
				.doc-item-row:hover .doc-menu-btn { opacity: 1; }

				/* FIX #7: Non-active chat items get a subtle border */
				.chat-item-inactive {
					border: 1px solid #1e1e2e !important;
					border-left: 2px solid transparent !important;
				}
				.chat-item-inactive:hover {
					border: 1px solid #2a2a3a !important;
					border-left: 2px solid #4a4a6a !important;
				}

				/* Tooltip styles */
				[data-tooltip] { position: relative; }
				[data-tooltip]::after {
					content: attr(data-tooltip);
					position: absolute;
					bottom: calc(100% + 6px);
					left: 50%;
					transform: translateX(-50%);
					background: #1c1c2a;
					border: 1px solid #2e2e44;
					color: #c4c4d8;
					font-size: 0.7rem;
					padding: 4px 8px;
					border-radius: 6px;
					white-space: nowrap;
					pointer-events: none;
					opacity: 0;
					transition: opacity .15s;
					z-index: 999;
					font-family: Inter, sans-serif;
				}
				[data-tooltip]:hover::after { opacity: 1; }
			`}</style>

			{/* FIX #8: Drawer gets the toggle button — passed as prop */}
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

			{/* Show a slim toggle when drawer is closed */}
			{!drawer && (
				<button
					onClick={() => setDrawer(true)}
					title='Open sidebar'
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
						cursor: 'pointer',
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
						drawerOpen={drawer}
						onChatRenamed={updateChatName}
					/>
				) : (
					<Welcome onNew={newChat} drawerOpen={drawer} />
				)}
			</div>
		</div>
	);
}

// ════════════════════════════════════════
// DRAWER  — FIX #8: toggle lives here now
// ════════════════════════════════════════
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
	const [renameTarget, setRenameTarget] = useState(null);
	const [deleteTarget, setDeleteTarget] = useState(null);
	const [renameVal, setRenameVal] = useState('');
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
				{/* Logo + collapse toggle — FIX #8 */}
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
					{/* Collapse button inside drawer */}
					<button
						onClick={onToggle}
						title='Collapse sidebar'
						data-tooltip='Collapse'
						style={{
							background: 'transparent',
							border: 'none',
							color: '#55556a',
							fontSize: '0.95rem',
							padding: '4px 6px',
							borderRadius: 6,
							cursor: 'pointer',
							lineHeight: 1,
							transition: 'color .15s',
						}}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#9999b3')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#55556a')}
					>
						◀
					</button>
				</div>

				{/* New chat */}
				<div style={{ padding: '12px 12px 8px' }}>
					<button
						onClick={onNew}
						title='Start a new chat'
						data-tooltip='New chat'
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

				{/* Chat list */}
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
									/* FIX #7: inactive chats get a visible border */
									className={!active ? 'chat-item-inactive' : ''}
									style={{
										display: 'flex',
										alignItems: 'center',
										gap: 7,
										padding: '8px 10px',
										borderRadius: 8,
										cursor: 'pointer',
										background: active
											? 'rgba(124,106,247,.14)'
											: 'transparent',
										borderLeft: active
											? '2px solid #7c6af7'
											: '2px solid transparent',
										transition: 'all .12s',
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
										title='Chat options'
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
											transition: 'opacity .15s, color .15s',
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
											icon='✏️'
											label='Rename'
											onClick={() => {
												setRenameVal(c.name);
												setRenameTarget(c);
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
											icon='🗑️'
											label='Delete'
											danger
											onClick={() => {
												setDeleteTarget(c);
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

			{renameTarget && (
				<Modal title='Rename Chat' onClose={() => setRenameTarget(null)}>
					<input
						autoFocus
						value={renameVal}
						onChange={(e) => setRenameVal(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								onRename(renameTarget.id, renameVal);
								setRenameTarget(null);
							}
						}}
						style={mInp}
						placeholder='Enter a new name…'
					/>
					<ModalActions
						confirm='Save'
						onConfirm={() => {
							onRename(renameTarget.id, renameVal);
							setRenameTarget(null);
						}}
						onCancel={() => setRenameTarget(null)}
					/>
				</Modal>
			)}

			{deleteTarget && (
				<Modal title='Delete Chat?' onClose={() => setDeleteTarget(null)}>
					<p
						style={{
							fontSize: '0.85rem',
							color: '#9999b3',
							lineHeight: 1.65,
							marginBottom: 20,
						}}
					>
						<b style={{ color: '#e8e8f0' }}>{deleteTarget.name}</b> and all its
						documents and messages will be permanently deleted.
					</p>
					<ModalActions
						confirm='Delete'
						danger
						onConfirm={() => {
							onDelete(deleteTarget.id);
							setDeleteTarget(null);
						}}
						onCancel={() => setDeleteTarget(null)}
					/>
				</Modal>
			)}
		</>
	);
}

// ════════════════════════════════════════
// CHAT WINDOW  — FIX #8: no toggle inside
// ════════════════════════════════════════
function ChatWindow({ chatId, chatName, drawerOpen, onChatRenamed }) {
	const [docs, setDocs] = useState([]);
	const [selIds, setSelIds] = useState([]);
	const [messages, setMessages] = useState([]);
	const [input, setInput] = useState('');
	const [uploading, setUploading] = useState(false);
	const [thinking, setThinking] = useState(false);
	const [dragOver, setDragOver] = useState(false);
	const [renameDoc, setRenameDoc] = useState(null);
	const [deleteDoc, setDeleteDoc] = useState(null);
	const [renameDocVal, setRenameDocVal] = useState('');
	const [docMenuId, setDocMenuId] = useState(null);
	const [previewDoc, setPreviewDoc] = useState(null);
	const fileRef = useRef();
	const scrollRef = useRef();
	const docMenuRef = useRef();

	useEffect(() => {
		Promise.all([
			f(`/chats/${chatId}/documents`),
			f(`/chats/${chatId}/messages`),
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
			const newDoc = {
				id: data.doc_id,
				filename: data.filename,
				display_name: data.display_name,
				pages: data.pages,
				file_size: data.file_size,
				chat_id: chatId,
				created_at: new Date().toISOString(),
			};
			setDocs((p) =>
				p.find((d) => d.id === data.doc_id) ? p : [...p, newDoc],
			);
			setSelIds((p) => (p.includes(data.doc_id) ? p : [...p, data.doc_id]));
			f('/chats').then((chats) => {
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
		await f(`/chats/${chatId}/documents/${doc.id}`, { method: 'DELETE' });
		setDocs((p) => p.filter((d) => d.id !== doc.id));
		setSelIds((p) => p.filter((id) => id !== doc.id));
		setDeleteDoc(null);
	}

	async function handleRenameDoc(doc, name) {
		await f(`/chats/${chatId}/documents/${doc.id}`, {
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
	const toggleAll = () =>
		setSelIds(selIds.length === docs.length ? [] : docs.map((d) => d.id));

	async function send() {
		const q = input.trim();
		if (!q || thinking) return;
		if (selIds.length === 0) return alert('Select at least one document');
		setInput('');
		setThinking(true);
		setMessages((p) => [
			...p,
			{ role: 'user', content: q, sources: [] },
			{ role: 'assistant', content: '', sources: [] },
		]);
		try {
			const res = await fetch(`${API}/chats/${chatId}/search-stream`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ query: q, chat_id: chatId, doc_ids: selIds }),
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

	const handleKey = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			send();
		}
	};

	// FIX #9: compute doc info badge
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
				{/* ── Doc panel ── */}
				<div
					style={{
						width: 230,
						minWidth: 230,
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
						{/* Upload zone */}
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
							title='Click to upload a PDF, or drag and drop'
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

					{/* Doc list */}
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
								<button
									onClick={toggleAll}
									title={
										selIds.length === docs.length
											? 'Deselect all documents'
											: 'Select all documents'
									}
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
							return (
								<div
									key={d.id}
									/* FIX #6: use class for hover-reveal of menu button */
									className='doc-item-row'
									style={{
										borderRadius: 8,
										border: `1px solid ${sel ? 'rgba(124,106,247,.3)' : '#1e1e2e'}`,
										background: sel ? 'rgba(124,106,247,.08)' : 'transparent',
										marginBottom: 4,
										position: 'relative',
										transition: 'all .14s',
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
										{/* Checkbox */}
										<div
											onClick={() => toggleSel(d.id)}
											title={
												sel
													? 'Deselect this document'
													: 'Select this document for Q&A'
											}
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
														fontSize: '0.62rem',
														lineHeight: 1,
													}}
												>
													✓
												</span>
											)}
										</div>
										{/* Info */}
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
											<div
												style={{
													fontSize: '0.63rem',
													color: '#55556a',
													marginTop: 2,
													display: 'flex',
													gap: 6,
													flexWrap: 'wrap',
												}}
											>
												<span title={`${d.pages} pages`}>{d.pages} pages</span>
												{d.file_size ? (
													<span title={fmtSize(d.file_size)}>
														· {fmtSize(d.file_size)}
													</span>
												) : null}
												{d.created_at ? (
													<span title={fmtDate(d.created_at)}>
														· {fmtDate(d.created_at)}
													</span>
												) : null}
											</div>
										</div>
										{/* ⋮ menu — FIX #6 */}
										<div
											style={{ position: 'relative', flexShrink: 0 }}
											ref={docMenuRef}
										>
											<button
												className='doc-menu-btn'
												onClick={(e) => {
													e.stopPropagation();
													setDocMenuId(mOpen ? null : d.id);
												}}
												title='Document options (rename or delete)'
												style={{
													background: 'transparent',
													border: 'none',
													color: '#55556a',
													fontSize: '0.95rem',
													padding: '2px 4px',
													borderRadius: 4,
													lineHeight: 1,
													cursor: 'pointer',
													transition: 'color .12s, background .12s',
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
													<DropItem
														icon='✏️'
														label='Rename'
														onClick={() => {
															setRenameDocVal(d.display_name);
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
														icon='🗑️'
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
								title={`${selIds.length} PDF${selIds.length > 1 ? 's' : ''} are active for search`}
							>
								🔍 {selIds.length} PDF{selIds.length > 1 ? 's' : ''} selected
							</div>
						)}
					</div>
				</div>

				{/* ── Chat area ── */}
				<div
					style={{
						flex: 1,
						display: 'flex',
						flexDirection: 'column',
						overflow: 'hidden',
						minWidth: 0,
					}}
				>
					{/* Topbar — FIX #8 toggle removed, FIX #9 replace badge */}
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
								fontFamily: 'Nunito, sans-serif',
								fontWeight: 700,
								fontSize: '0.95rem',
								color: '#e8e8f0',
							}}
						>
							{chatName}
						</span>

						{/* FIX #9: show doc count + total pages instead of "Hybrid · Reranked" */}
						{selIds.length > 0 && (
							<span
								title={`${selIds.length} document${selIds.length > 1 ? 's' : ''} selected · ${totalPages} total pages being searched`}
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

						<span style={{ marginLeft: 'auto' }} />
					</div>

					{/* Messages — FIX #4: scrollbar visible */}
					<div
						ref={scrollRef}
						style={{
							flex: 1,
							overflowY: 'scroll' /* always show scrollbar track */,
							padding: '24px 0',
						}}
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
											? 'Upload PDFs from the panel to start'
											: selIds.length === 0
												? 'Select documents to start chatting'
												: 'Ask anything across your selected documents'}
									</div>
								</div>
							)}

							{messages.map((m, i) => (
								<div
									key={i}
									style={{ marginBottom: 4, animation: 'fadeUp .2s ease' }}
								>
									{m.role === 'user' ? (
										<div
											style={{
												display: 'flex',
												justifyContent: 'flex-end',
												gap: 9,
												alignItems: 'flex-start',
												marginBottom: 2,
											}}
										>
											<div
												style={{
													background: '#1e1b4b',
													border: '1px solid #3730a3',
													color: '#c7d2fe',
													padding: '11px 15px',
													borderRadius: '14px 14px 4px 14px',
													maxWidth: 540,
													fontSize: '0.88rem',
													lineHeight: 1.72,
													textAlign: 'left',
												}}
											>
												{m.content}
											</div>
											<div
												style={{
													width: 30,
													height: 30,
													borderRadius: 9,
													background: 'linear-gradient(135deg,#3730a3,#4338ca)',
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
													style={{
														background: '#111118',
														border: '1px solid #1e1e2e',
														color: '#e8e8f0',
														padding: '12px 16px',
														borderRadius: '14px 14px 14px 4px',
														maxWidth: 560,
														fontSize: '0.88rem',
														lineHeight: 1.72,
														textAlign: 'left' /* FIX #3 */,
													}}
												>
													{!m.content &&
													thinking &&
													i === messages.length - 1 ? (
														<ThinkingState />
													) : m.content ? (
														<>
															{/* FIX #3: text-align left, FIX #2: syntax highlighting multiline */}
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
																				return (
																					/* FIX #2: wrapLongLines=false + wrapLines=false preserves line breaks */
																					<div
																						className='syntax-block'
																						style={{
																							overflowX: 'auto',
																							borderRadius: 8,
																						}}
																					>
																						<SyntaxHighlighter
																							style={oneDark}
																							language={match[1]}
																							PreTag='div'
																							wrapLines={false}
																							wrapLongLines={false}
																							customStyle={{
																								margin: 0,
																								borderRadius: 8,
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
																								},
																							}}
																							{...props}
																						>
																							{String(children).replace(
																								/\n$/,
																								'',
																							)}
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
													) : (
														'…'
													)}
												</div>
												{/* FIX #5: Sources — deduplicated, capped at 1 per doc */}
												{m.sources?.length > 0 && (
													<SourceCitations
														sources={m.sources}
														docs={docs}
														onPreview={(src) => {
															const doc = docs.find(
																(d) =>
																	d.id === src.doc_id ||
																	d.filename === src.filename,
															);
															if (doc)
																setPreviewDoc({
																	...src,
																	doc_id: doc.id,
																	display_name: doc.display_name,
																});
														}}
													/>
												)}
											</div>
										</div>
									)}
								</div>
							))}
						</div>
					</div>

					{/* Input */}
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
									title={
										selIds.length === 0
											? 'Please select at least one document to chat'
											: 'Type your question and press Enter'
									}
									style={{
										flex: 1,
										background: 'transparent',
										border: 'none',
										color: '#e8e8f0',
										fontSize: '0.91rem',
										fontFamily: 'Inter,sans-serif',
										padding: '2px 0',
										resize: 'none',
									}}
									onFocus={(e) =>
										(e.currentTarget.closest('div').style.borderColor =
											'#7c6af7')
									}
									onBlur={(e) =>
										(e.currentTarget.closest('div').style.borderColor =
											'#2a2a3a')
									}
								/>
								<button
									onClick={send}
									disabled={!input.trim() || thinking || selIds.length === 0}
									title={
										!input.trim()
											? 'Type a message first'
											: selIds.length === 0
												? 'Select a document first'
												: 'Send message (Enter)'
									}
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

			{/* Doc modals */}
			{renameDoc && (
				<Modal title='Rename Document' onClose={() => setRenameDoc(null)}>
					<input
						autoFocus
						value={renameDocVal}
						onChange={(e) => setRenameDocVal(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') handleRenameDoc(renameDoc, renameDocVal);
						}}
						style={mInp}
						placeholder='Enter a new name…'
					/>
					<ModalActions
						confirm='Save'
						onConfirm={() => handleRenameDoc(renameDoc, renameDocVal)}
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

			{/* FIX #1: PDF Page Preview Modal */}
			{previewDoc && (
				<PdfPreviewModal
					chatId={chatId}
					source={previewDoc}
					onClose={() => setPreviewDoc(null)}
				/>
			)}
		</>
	);
}

// ════════════════════════════════════════
// FIX #5: SOURCE CITATIONS
// Strategy: group all chunks by document, show ONE chip per document
// with the most relevant page number. This way multiple chunks from
// the same doc are collapsed into a single source chip.
// ════════════════════════════════════════
function SourceCitations({ sources, docs, onPreview }) {
	// Group by doc (filename), keep the entry with the best rerank_score
	const byDoc = {};
	for (const s of sources) {
		const key = s.filename || s.doc_id || 'unknown';
		if (!byDoc[key]) {
			byDoc[key] = s;
		}
		// Keep whichever has a higher rerank_score (if available)
		// Since backend already caps at 3 deduplicated, this is extra safety
	}
	const dedupedSources = Object.values(byDoc);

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
			<span style={{ fontSize: '0.68rem', color: '#55556a', marginRight: 2 }}>
				Sources:
			</span>
			{dedupedSources.map((s, i) => {
				const label = s.filename
					? s.filename.replace(/\.pdf$/i, '')
					: 'Unknown';
				return (
					<button
						key={i}
						onClick={() => onPreview(s)}
						title={`Click to preview: ${s.filename}\nPage ${s.page}\n\n"${s.preview ? s.preview.slice(0, 200) : ''}…"`}
						style={{
							display: 'inline-flex',
							alignItems: 'center',
							gap: 4,
							padding: '3px 9px',
							background: 'rgba(245,158,11,.07)',
							border: '1px solid rgba(245,158,11,.22)',
							borderRadius: 20,
							fontSize: '0.72rem',
							color: '#d4a847',
							cursor: 'pointer',
							transition: 'all .12s',
							fontFamily: 'Inter,sans-serif',
							whiteSpace: 'nowrap',
							maxWidth: 200,
							overflow: 'hidden',
							textOverflow: 'ellipsis',
						}}
						onMouseEnter={(e) => {
							e.currentTarget.style.background = 'rgba(245,158,11,.14)';
							e.currentTarget.style.borderColor = 'rgba(245,158,11,.4)';
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.background = 'rgba(245,158,11,.07)';
							e.currentTarget.style.borderColor = 'rgba(245,158,11,.22)';
						}}
					>
						📄 {label} · p.{s.page}
					</button>
				);
			})}
		</div>
	);
}

// ════════════════════════════════════════
// FIX #1: PDF PAGE PREVIEW MODAL
// The original had a fetch issue — we use the correct URL and
// handle blob properly. Also adds error guidance for missing PyMuPDF.
// ════════════════════════════════════════
function PdfPreviewModal({ chatId, source, onClose }) {
	const [imgSrc, setImgSrc] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [page, setPage] = useState(source.page || 1);
	const prevUrl = useRef(null);

	useEffect(() => {
		setLoading(true);
		setError(null);
		if (prevUrl.current) URL.revokeObjectURL(prevUrl.current);
		setImgSrc(null);

		const url = `${API}/chats/${chatId}/documents/${source.doc_id}/page/${page}`;

		fetch(url)
			.then(async (r) => {
				if (!r.ok) {
					// Try to parse JSON error detail
					const ct = r.headers.get('content-type') || '';
					if (ct.includes('application/json')) {
						const d = await r.json();
						throw new Error(d.detail || `HTTP ${r.status}`);
					}
					throw new Error(`HTTP ${r.status}`);
				}
				return r.blob();
			})
			.then((blob) => {
				const objUrl = URL.createObjectURL(blob);
				prevUrl.current = objUrl;
				setImgSrc(objUrl);
			})
			.catch((e) => setError(e.message))
			.finally(() => setLoading(false));

		return () => {
			if (prevUrl.current) URL.revokeObjectURL(prevUrl.current);
		};
	}, [chatId, source.doc_id, page]);

	return (
		<div
			onClick={onClose}
			style={{
				position: 'fixed',
				inset: 0,
				background: 'rgba(0,0,0,.85)',
				zIndex: 2000,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				padding: 20,
			}}
		>
			<div
				onClick={(e) => e.stopPropagation()}
				style={{
					background: '#111118',
					border: '1px solid #2a2a3a',
					borderRadius: 18,
					width: '100%',
					maxWidth: 780,
					maxHeight: '90vh',
					display: 'flex',
					flexDirection: 'column',
					boxShadow: '0 32px 100px rgba(0,0,0,.9)',
					animation: 'modalIn .18s ease',
					overflow: 'hidden',
				}}
			>
				{/* Header */}
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: 10,
						padding: '14px 18px',
						borderBottom: '1px solid #1e1e2e',
						flexShrink: 0,
					}}
				>
					<span style={{ fontSize: '0.9rem' }}>📄</span>
					<div style={{ flex: 1, minWidth: 0 }}>
						<div
							style={{
								fontFamily: 'Nunito,sans-serif',
								fontWeight: 700,
								fontSize: '0.9rem',
								color: '#e8e8f0',
								whiteSpace: 'nowrap',
								overflow: 'hidden',
								textOverflow: 'ellipsis',
							}}
							title={source.display_name || source.filename}
						>
							{source.display_name || source.filename}
						</div>
						<div style={{ fontSize: '0.7rem', color: '#55556a' }}>
							Page {page}
						</div>
					</div>
					{/* Page navigation */}
					<div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
						<button
							onClick={() => setPage((p) => Math.max(1, p - 1))}
							disabled={page <= 1}
							title='Previous page'
							style={{
								background: '#1a1a24',
								border: '1px solid #2a2a3a',
								color: page <= 1 ? '#3a3a4a' : '#e8e8f0',
								borderRadius: 7,
								padding: '4px 10px',
								fontSize: '0.8rem',
								cursor: page <= 1 ? 'not-allowed' : 'pointer',
							}}
						>
							◀
						</button>
						<span
							style={{
								fontSize: '0.8rem',
								color: '#8888a0',
								minWidth: 50,
								textAlign: 'center',
							}}
						>
							p. {page}
						</span>
						<button
							onClick={() => setPage((p) => p + 1)}
							title='Next page'
							style={{
								background: '#1a1a24',
								border: '1px solid #2a2a3a',
								color: '#e8e8f0',
								borderRadius: 7,
								padding: '4px 10px',
								fontSize: '0.8rem',
								cursor: 'pointer',
							}}
						>
							▶
						</button>
					</div>
					<button
						onClick={onClose}
						title='Close preview'
						style={{
							background: 'transparent',
							border: 'none',
							color: '#55556a',
							fontSize: '1.2rem',
							padding: '2px 6px',
							cursor: 'pointer',
							borderRadius: 6,
						}}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#e8e8f0')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#55556a')}
					>
						✕
					</button>
				</div>

				{/* Preview area */}
				<div
					style={{
						flex: 1,
						overflow: 'auto',
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						padding: 20,
						gap: 16,
						background: '#0c0c0f',
					}}
				>
					{loading && (
						<div
							style={{
								display: 'flex',
								flexDirection: 'column',
								alignItems: 'center',
								gap: 12,
								paddingTop: 60,
								color: '#55556a',
							}}
						>
							<div
								style={{
									width: 36,
									height: 36,
									border: '3px solid #2a2a3a',
									borderTop: '3px solid #7c6af7',
									borderRadius: '50%',
									animation: 'spin 0.8s linear infinite',
								}}
							/>
							<span style={{ fontSize: '0.82rem' }}>
								Rendering page {page}…
							</span>
						</div>
					)}

					{error && !loading && (
						<div
							style={{
								textAlign: 'center',
								padding: '40px 20px',
								color: '#9999b3',
							}}
						>
							<div style={{ fontSize: '2rem', marginBottom: 12 }}>⚠️</div>
							<div style={{ fontSize: '0.85rem', marginBottom: 8 }}>
								{error}
							</div>
							{error.toLowerCase().includes('pymupdf') ||
							error.toLowerCase().includes('fitz') ? (
								<div
									style={{
										fontSize: '0.75rem',
										color: '#55556a',
										fontFamily: 'JetBrains Mono,monospace',
										background: '#1a1a24',
										padding: '8px 14px',
										borderRadius: 8,
										display: 'inline-block',
										marginTop: 8,
									}}
								>
									pip install pymupdf
								</div>
							) : error.includes('501') || error.includes('not found') ? (
								<div
									style={{
										fontSize: '0.75rem',
										color: '#55556a',
										marginTop: 6,
									}}
								>
									Make sure PyMuPDF is installed:{' '}
									<code style={{ color: '#a78bfa' }}>pip install pymupdf</code>
								</div>
							) : null}
						</div>
					)}

					{imgSrc && !loading && (
						<img
							src={imgSrc}
							alt={`Page ${page}`}
							style={{
								maxWidth: '100%',
								borderRadius: 8,
								boxShadow: '0 8px 40px rgba(0,0,0,.6)',
								border: '1px solid #2a2a3a',
								display: 'block',
							}}
						/>
					)}

					{/* Matched excerpt */}
					{source.preview && (
						<div style={{ width: '100%', maxWidth: 680 }}>
							<div
								style={{
									fontSize: '0.68rem',
									color: '#55556a',
									marginBottom: 6,
									textTransform: 'uppercase',
									letterSpacing: '0.08em',
								}}
							>
								Matched excerpt
							</div>
							<div
								style={{
									background: 'rgba(245,158,11,.05)',
									border: '1px solid rgba(245,158,11,.15)',
									borderRadius: 10,
									padding: '10px 14px',
									fontSize: '0.78rem',
									color: '#c49a30',
									lineHeight: 1.65,
									textAlign: 'left',
								}}
							>
								{source.preview}
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

// ════════════════════════════════════════
// THINKING STATE
// ════════════════════════════════════════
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

// ════════════════════════════════════════
// WELCOME
// ════════════════════════════════════════
function Welcome({ onNew, drawerOpen }) {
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
					letterSpacing: '-0.02em',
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
					'📄 Page Preview',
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
				title='Create your first chat to get started'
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

// ════════════════════════════════════════
// SHARED SMALL COMPONENTS
// ════════════════════════════════════════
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
	const confirmBg = danger
		? 'linear-gradient(135deg,#dc2626,#b91c1c)'
		: 'linear-gradient(135deg,#7c6af7,#6d58f0)';
	return (
		<div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
			<button
				onClick={onConfirm}
				style={{
					flex: 1,
					padding: '9px 14px',
					borderRadius: 9,
					border: 'none',
					background: confirmBg,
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

// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================

import { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

const API = 'http://127.0.0.1:8000';
const f = (path, opts = {}) => fetch(API + path, opts).then((r) => r.json());

// ════════════════════════════════════════
// HELPERS
// ════════════════════════════════════════
function fmtSize(bytes) {
	if (!bytes) return '';
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fmtDate(iso) {
	if (!iso) return '';
	try {
		return new Date(iso.replace(' ', 'T')).toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
		});
	} catch {
		return iso;
	}
}

// ════════════════════════════════════════
// ROOT
// ════════════════════════════════════════
export default function App() {
	const [chats, setChats] = useState([]);
	const [activeId, setActiveId] = useState(null);
	const [drawer, setDrawer] = useState(true);

	useEffect(() => {
		f('/chats').then((data) => {
			setChats(data);
			if (data.length > 0) setActiveId(data[0].id);
		});
	}, []);

	async function newChat() {
		const c = await f('/chats', { method: 'POST' });
		setChats((p) => [c, ...p]);
		setActiveId(c.id);
	}

	function updateChatName(id, name) {
		setChats((p) => p.map((c) => (c.id === id ? { ...c, name } : c)));
	}

	async function renameChat(id, name) {
		await f(`/chats/${id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name }),
		});
		updateChatName(id, name);
	}

	async function deleteChat(id) {
		await f(`/chats/${id}`, { method: 'DELETE' });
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
				fontFamily: 'Inter, sans-serif',
				overflow: 'hidden',
			}}
		>
			<style>{`
				@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
				* { box-sizing: border-box; margin: 0; padding: 0; }
				::-webkit-scrollbar { width: 3px; }
				::-webkit-scrollbar-track { background: transparent; }
				::-webkit-scrollbar-thumb { background: #2a2a3a; border-radius: 4px; }
				@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
				@keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
				@keyframes dotBounce { 0%,80%,100%{transform:translateY(0);opacity:.5} 40%{transform:translateY(-5px);opacity:1} }
				@keyframes drawerIn { from{transform:translateX(-100%)} to{transform:translateX(0)} }
				@keyframes modalIn { from{opacity:0;transform:scale(.96) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
				@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
				@keyframes shimmer { from{background-position:-200% 0} to{background-position:200% 0} }
				input:focus { outline: none; }
				button { cursor: pointer; font-family: inherit; }

				/* Markdown styles */
				.md-body { font-size: 0.88rem; line-height: 1.75; color: #e8e8f0; }
				.md-body p { margin-bottom: 0.65em; }
				.md-body p:last-child { margin-bottom: 0; }
				.md-body strong { color: #c4b5fd; font-weight: 600; }
				.md-body em { color: #a5b4fc; font-style: italic; }
				.md-body ul, .md-body ol { padding-left: 1.4em; margin-bottom: 0.65em; }
				.md-body li { margin-bottom: 0.2em; }
				.md-body h1,.md-body h2,.md-body h3 { font-family: 'Nunito',sans-serif; font-weight: 700; margin: 0.8em 0 0.4em; color: #e8e8f0; }
				.md-body h1 { font-size: 1.15em; }
				.md-body h2 { font-size: 1.05em; }
				.md-body h3 { font-size: 0.97em; }
				.md-body blockquote { border-left: 2px solid #7c6af7; padding-left: 12px; color: #9999b3; margin: 0.5em 0; }
				.md-body code { background: #1a1a2e; border: 1px solid #2a2a44; border-radius: 4px; padding: 1px 5px; font-family: 'JetBrains Mono', monospace; font-size: 0.82em; color: #a78bfa; }
				.md-body pre { margin: 0.6em 0; border-radius: 10px; overflow: hidden; border: 1px solid #2a2a3a; }
				.md-body pre code { background: none; border: none; padding: 0; color: inherit; font-size: 0.85em; }
				.md-body table { width: 100%; border-collapse: collapse; margin: 0.7em 0; font-size: 0.83em; }
				.md-body th { background: #1a1a28; color: #a78bfa; font-weight: 600; text-align: left; padding: 7px 10px; border-bottom: 1px solid #2a2a3a; }
				.md-body td { padding: 6px 10px; border-bottom: 1px solid #1e1e2e; color: #c4c4d8; }
				.md-body tr:hover td { background: rgba(124,106,247,.04); }
				.md-body a { color: #818cf8; text-decoration: underline; }
				.md-body hr { border: none; border-top: 1px solid #1e1e2e; margin: 0.8em 0; }

				.cursor-blink { display: inline-block; width: 2px; height: 1em; background: #7c6af7; margin-left: 2px; vertical-align: text-bottom; animation: blink 1s step-start infinite; border-radius: 1px; }
				.chat-menu-btn { opacity: 0 !important; }
				div:hover > div > .chat-menu-btn { opacity: 1 !important; }
			`}</style>

			<Drawer
				open={drawer}
				chats={chats}
				activeId={activeId}
				onSelect={setActiveId}
				onNew={newChat}
				onRename={renameChat}
				onDelete={deleteChat}
			/>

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
						drawerOpen={drawer}
						onToggleDrawer={() => setDrawer((v) => !v)}
						onChatRenamed={updateChatName}
					/>
				) : (
					<Welcome
						onNew={newChat}
						onToggleDrawer={() => setDrawer((v) => !v)}
						drawerOpen={drawer}
					/>
				)}
			</div>
		</div>
	);
}

// ════════════════════════════════════════
// DRAWER
// ════════════════════════════════════════
function Drawer({
	open,
	chats,
	activeId,
	onSelect,
	onNew,
	onRename,
	onDelete,
}) {
	const [renameTarget, setRenameTarget] = useState(null);
	const [deleteTarget, setDeleteTarget] = useState(null);
	const [renameVal, setRenameVal] = useState('');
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
				{/* Logo */}
				<div
					style={{
						padding: '18px 16px 14px',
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
						}}
					>
						Docwise
					</span>
				</div>

				{/* New chat */}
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

				{/* Chat list */}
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
							<div key={c.id} style={{ position: 'relative', marginBottom: 1 }}>
								<div
									onClick={() => onSelect(c.id)}
									style={{
										display: 'flex',
										alignItems: 'center',
										gap: 7,
										padding: '8px 10px',
										borderRadius: 8,
										cursor: 'pointer',
										background: active
											? 'rgba(124,106,247,.14)'
											: 'transparent',
										borderLeft: active
											? '2px solid #7c6af7'
											: '2px solid transparent',
										transition: 'all .12s',
									}}
									onMouseEnter={(e) => {
										if (!active)
											e.currentTarget.style.background =
												'rgba(255,255,255,.04)';
									}}
									onMouseLeave={(e) => {
										if (!active)
											e.currentTarget.style.background = 'transparent';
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
										style={{
											background: 'transparent',
											border: 'none',
											color: '#55556a',
											fontSize: '1rem',
											padding: '1px 4px',
											borderRadius: 4,
											lineHeight: 1,
											flexShrink: 0,
										}}
										className='chat-menu-btn'
										onMouseEnter={(e) => {
											e.currentTarget.style.opacity = '1';
											e.currentTarget.style.color = '#9999b3';
										}}
										onMouseLeave={(e) => {
											e.currentTarget.style.opacity = '0';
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
											icon='✏️'
											label='Rename'
											onClick={() => {
												setRenameVal(c.name);
												setRenameTarget(c);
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
											icon='🗑️'
											label='Delete'
											danger
											onClick={() => {
												setDeleteTarget(c);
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

			{renameTarget && (
				<Modal title='Rename Chat' onClose={() => setRenameTarget(null)}>
					<input
						autoFocus
						value={renameVal}
						onChange={(e) => setRenameVal(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								onRename(renameTarget.id, renameVal);
								setRenameTarget(null);
							}
						}}
						style={mInp}
						placeholder='Enter a new name…'
					/>
					<ModalActions
						confirm='Save'
						onConfirm={() => {
							onRename(renameTarget.id, renameVal);
							setRenameTarget(null);
						}}
						onCancel={() => setRenameTarget(null)}
					/>
				</Modal>
			)}

			{deleteTarget && (
				<Modal title='Delete Chat?' onClose={() => setDeleteTarget(null)}>
					<p
						style={{
							fontSize: '0.85rem',
							color: '#9999b3',
							lineHeight: 1.65,
							marginBottom: 20,
						}}
					>
						<b style={{ color: '#e8e8f0' }}>{deleteTarget.name}</b> and all its
						documents and messages will be permanently deleted.
					</p>
					<ModalActions
						confirm='Delete'
						danger
						onConfirm={() => {
							onDelete(deleteTarget.id);
							setDeleteTarget(null);
						}}
						onCancel={() => setDeleteTarget(null)}
					/>
				</Modal>
			)}
		</>
	);
}

// ════════════════════════════════════════
// CHAT WINDOW
// ════════════════════════════════════════
function ChatWindow({
	chatId,
	chatName,
	drawerOpen,
	onToggleDrawer,
	onChatRenamed,
}) {
	const [docs, setDocs] = useState([]);
	const [selIds, setSelIds] = useState([]);
	const [messages, setMessages] = useState([]);
	const [input, setInput] = useState('');
	const [uploading, setUploading] = useState(false);
	const [thinking, setThinking] = useState(false);
	const [dragOver, setDragOver] = useState(false);
	const [renameDoc, setRenameDoc] = useState(null);
	const [deleteDoc, setDeleteDoc] = useState(null);
	const [renameDocVal, setRenameDocVal] = useState('');
	const [docMenuId, setDocMenuId] = useState(null);
	// PDF preview state
	const [previewDoc, setPreviewDoc] = useState(null); // { doc_id, filename, page, display_name }
	const fileRef = useRef();
	const scrollRef = useRef();
	const docMenuRef = useRef();

	useEffect(() => {
		Promise.all([
			f(`/chats/${chatId}/documents`),
			f(`/chats/${chatId}/messages`),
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
			const newDoc = {
				id: data.doc_id,
				filename: data.filename,
				display_name: data.display_name,
				pages: data.pages,
				file_size: data.file_size,
				chat_id: chatId,
				created_at: new Date().toISOString(),
			};
			setDocs((p) =>
				p.find((d) => d.id === data.doc_id) ? p : [...p, newDoc],
			);
			setSelIds((p) => (p.includes(data.doc_id) ? p : [...p, data.doc_id]));
			f('/chats').then((chats) => {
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
		await f(`/chats/${chatId}/documents/${doc.id}`, { method: 'DELETE' });
		setDocs((p) => p.filter((d) => d.id !== doc.id));
		setSelIds((p) => p.filter((id) => id !== doc.id));
		setDeleteDoc(null);
	}

	async function handleRenameDoc(doc, name) {
		await f(`/chats/${chatId}/documents/${doc.id}`, {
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
	const toggleAll = () =>
		setSelIds(selIds.length === docs.length ? [] : docs.map((d) => d.id));

	async function send() {
		const q = input.trim();
		if (!q || thinking) return;
		if (selIds.length === 0) return alert('Select at least one document');
		setInput('');
		setThinking(true);
		setMessages((p) => [
			...p,
			{ role: 'user', content: q, sources: [] },
			{ role: 'assistant', content: '', sources: [] },
		]);
		try {
			const res = await fetch(`${API}/chats/${chatId}/search-stream`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ query: q, chat_id: chatId, doc_ids: selIds }),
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

	const handleKey = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			send();
		}
	};

	// Find doc metadata by doc_id for preview
	function findDoc(doc_id) {
		return docs.find((d) => d.id === doc_id);
	}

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
				{/* ── Doc panel ── */}
				<div
					style={{
						width: 230,
						minWidth: 230,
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
						{/* Upload zone */}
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

					{/* Doc list */}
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
							return (
								<div
									key={d.id}
									style={{
										borderRadius: 8,
										border: `1px solid ${sel ? 'rgba(124,106,247,.3)' : 'transparent'}`,
										background: sel ? 'rgba(124,106,247,.08)' : 'transparent',
										marginBottom: 4,
										position: 'relative',
										transition: 'all .14s',
										overflow: 'hidden',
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
										{/* Checkbox */}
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
														fontSize: '0.62rem',
														lineHeight: 1,
													}}
												>
													✓
												</span>
											)}
										</div>
										{/* Info */}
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
											>
												{d.display_name}
											</div>
											<div
												style={{
													fontSize: '0.63rem',
													color: '#55556a',
													marginTop: 2,
													display: 'flex',
													gap: 6,
													flexWrap: 'wrap',
												}}
											>
												<span>{d.pages} pages</span>
												{d.file_size ? (
													<span>· {fmtSize(d.file_size)}</span>
												) : null}
												{d.created_at ? (
													<span>· {fmtDate(d.created_at)}</span>
												) : null}
											</div>
										</div>
										{/* ⋮ menu */}
										<div style={{ position: 'relative' }} ref={docMenuRef}>
											<button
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
													<DropItem
														icon='✏️'
														label='Rename'
														onClick={() => {
															setRenameDocVal(d.display_name);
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
														icon='🗑️'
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
								🔍 {selIds.length} PDF{selIds.length > 1 ? 's' : ''} selected
							</div>
						)}
					</div>
				</div>

				{/* ── Chat area ── */}
				<div
					style={{
						flex: 1,
						display: 'flex',
						flexDirection: 'column',
						overflow: 'hidden',
						minWidth: 0,
					}}
				>
					{/* Topbar */}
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
						{!drawerOpen && (
							<button
								onClick={onToggleDrawer}
								style={{
									background: 'transparent',
									border: 'none',
									color: '#55556a',
									fontSize: '1.1rem',
									padding: '4px 6px',
									borderRadius: 6,
									cursor: 'pointer',
								}}
								onMouseEnter={(e) => (e.currentTarget.style.color = '#9999b3')}
								onMouseLeave={(e) => (e.currentTarget.style.color = '#55556a')}
							>
								☰
							</button>
						)}
						{drawerOpen && (
							<button
								onClick={onToggleDrawer}
								style={{
									background: 'transparent',
									border: 'none',
									color: '#55556a',
									fontSize: '1rem',
									padding: '4px 6px',
									borderRadius: 6,
									cursor: 'pointer',
								}}
								onMouseEnter={(e) => (e.currentTarget.style.color = '#9999b3')}
								onMouseLeave={(e) => (e.currentTarget.style.color = '#55556a')}
							>
								◀
							</button>
						)}
						<span
							style={{
								fontFamily: 'Nunito, sans-serif',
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
								{selIds.length} PDF{selIds.length > 1 ? 's' : ''}
							</span>
						)}
						{/* Hybrid + rerank badge */}
						<span
							style={{
								marginLeft: 'auto',
								fontSize: '0.67rem',
								color: '#3a3a5a',
								background: '#111118',
								border: '1px solid #1e1e2e',
								borderRadius: 20,
								padding: '2px 8px',
								display: 'flex',
								alignItems: 'center',
								gap: 4,
							}}
						>
							<span style={{ color: '#7c6af7' }}>⚡</span> Hybrid · Reranked
						</span>
					</div>

					{/* Messages */}
					<div
						ref={scrollRef}
						style={{ flex: 1, overflowY: 'auto', padding: '24px 0' }}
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
											? 'Upload PDFs from the panel to start'
											: selIds.length === 0
												? 'Select documents to start chatting'
												: 'Ask anything across your selected documents'}
									</div>
								</div>
							)}

							{messages.map((m, i) => (
								<div
									key={i}
									style={{ marginBottom: 4, animation: 'fadeUp .2s ease' }}
								>
									{m.role === 'user' ? (
										<div
											style={{
												display: 'flex',
												justifyContent: 'flex-end',
												gap: 9,
												alignItems: 'flex-start',
												marginBottom: 2,
											}}
										>
											<div
												style={{
													background: '#1e1b4b',
													border: '1px solid #3730a3',
													color: '#c7d2fe',
													padding: '11px 15px',
													borderRadius: '14px 14px 4px 14px',
													maxWidth: 540,
													fontSize: '0.88rem',
													lineHeight: 1.72,
												}}
											>
												{m.content}
											</div>
											<div
												style={{
													width: 30,
													height: 30,
													borderRadius: 9,
													background: 'linear-gradient(135deg,#3730a3,#4338ca)',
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
													style={{
														background: '#111118',
														border: '1px solid #1e1e2e',
														color: '#e8e8f0',
														padding: '12px 16px',
														borderRadius: '14px 14px 14px 4px',
														maxWidth: 560,
														fontSize: '0.88rem',
														lineHeight: 1.72,
													}}
												>
													{/* Show thinking state */}
													{!m.content &&
													thinking &&
													i === messages.length - 1 ? (
														<ThinkingState />
													) : m.content ? (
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
																				return (
																					<SyntaxHighlighter
																						style={oneDark}
																						language={match[1]}
																						PreTag='div'
																						customStyle={{
																							margin: 0,
																							borderRadius: 8,
																							fontSize: '0.82em',
																						}}
																						{...props}
																					>
																						{String(children).replace(
																							/\n$/,
																							'',
																						)}
																					</SyntaxHighlighter>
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
															{/* Blinking cursor while streaming */}
															{thinking && i === messages.length - 1 && (
																<span className='cursor-blink' />
															)}
														</>
													) : (
														'…'
													)}
												</div>
												{/* Sources */}
												{m.sources?.length > 0 && (
													<SourceCitations
														sources={m.sources}
														docs={docs}
														chatId={/* pass through */ m.chat_id}
														onPreview={(src) => {
															const doc = docs.find(
																(d) =>
																	d.id === src.doc_id ||
																	d.filename === src.filename,
															);
															if (doc)
																setPreviewDoc({
																	...src,
																	doc_id: doc.id,
																	display_name: doc.display_name,
																});
														}}
													/>
												)}
											</div>
										</div>
									)}
								</div>
							))}
						</div>
					</div>

					{/* ── Input ── */}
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
										resize: 'none',
									}}
									onFocus={(e) =>
										(e.currentTarget.closest('div').style.borderColor =
											'#7c6af7')
									}
									onBlur={(e) =>
										(e.currentTarget.closest('div').style.borderColor =
											'#2a2a3a')
									}
								/>
								<button
									onClick={send}
									disabled={!input.trim() || thinking || selIds.length === 0}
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

			{/* Doc modals */}
			{renameDoc && (
				<Modal title='Rename Document' onClose={() => setRenameDoc(null)}>
					<input
						autoFocus
						value={renameDocVal}
						onChange={(e) => setRenameDocVal(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') handleRenameDoc(renameDoc, renameDocVal);
						}}
						style={mInp}
						placeholder='Enter a new name…'
					/>
					<ModalActions
						confirm='Save'
						onConfirm={() => handleRenameDoc(renameDoc, renameDocVal)}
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

			{/* PDF Page Preview Modal */}
			{previewDoc && (
				<PdfPreviewModal
					chatId={chatId}
					source={previewDoc}
					onClose={() => setPreviewDoc(null)}
				/>
			)}
		</>
	);
}

// ════════════════════════════════════════
// SOURCE CITATIONS  (inline chips)
// ════════════════════════════════════════
function SourceCitations({ sources, docs, onPreview }) {
	return (
		<div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
			<span
				style={{
					fontSize: '0.68rem',
					color: '#55556a',
					alignSelf: 'center',
					marginRight: 2,
				}}
			>
				Sources:
			</span>
			{sources.map((s, i) => {
				const label = s.filename
					? s.filename.replace(/\.pdf$/i, '')
					: 'Unknown';
				return (
					<button
						key={i}
						onClick={() => onPreview(s)}
						title={`${s.filename} — Page ${s.page}\n\n${s.preview}`}
						style={{
							display: 'inline-flex',
							alignItems: 'center',
							gap: 4,
							padding: '3px 9px',
							background: 'rgba(245,158,11,.07)',
							border: '1px solid rgba(245,158,11,.22)',
							borderRadius: 20,
							fontSize: '0.72rem',
							color: '#d4a847',
							cursor: 'pointer',
							transition: 'all .12s',
							fontFamily: 'Inter,sans-serif',
							whiteSpace: 'nowrap',
						}}
						onMouseEnter={(e) => {
							e.currentTarget.style.background = 'rgba(245,158,11,.14)';
							e.currentTarget.style.borderColor = 'rgba(245,158,11,.4)';
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.background = 'rgba(245,158,11,.07)';
							e.currentTarget.style.borderColor = 'rgba(245,158,11,.22)';
						}}
					>
						📄 {label} · p.{s.page}
					</button>
				);
			})}
		</div>
	);
}

// ════════════════════════════════════════
// PDF PAGE PREVIEW MODAL
// ════════════════════════════════════════
function PdfPreviewModal({ chatId, source, onClose }) {
	const [imgSrc, setImgSrc] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [page, setPage] = useState(source.page);

	useEffect(() => {
		setLoading(true);
		setError(null);
		setImgSrc(null);
		const url = `${API}/chats/${chatId}/documents/${source.doc_id}/page/${page}`;
		fetch(url)
			.then((r) => {
				if (!r.ok)
					return r.json().then((d) => {
						throw new Error(d.detail || 'Failed');
					});
				return r.blob();
			})
			.then((blob) => setImgSrc(URL.createObjectURL(blob)))
			.catch((e) => setError(e.message))
			.finally(() => setLoading(false));
	}, [chatId, source.doc_id, page]);

	return (
		<div
			onClick={onClose}
			style={{
				position: 'fixed',
				inset: 0,
				background: 'rgba(0,0,0,.85)',
				zIndex: 2000,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				padding: 20,
			}}
		>
			<div
				onClick={(e) => e.stopPropagation()}
				style={{
					background: '#111118',
					border: '1px solid #2a2a3a',
					borderRadius: 18,
					width: '100%',
					maxWidth: 780,
					maxHeight: '90vh',
					display: 'flex',
					flexDirection: 'column',
					boxShadow: '0 32px 100px rgba(0,0,0,.9)',
					animation: 'modalIn .18s ease',
					overflow: 'hidden',
				}}
			>
				{/* Header */}
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: 10,
						padding: '14px 18px',
						borderBottom: '1px solid #1e1e2e',
						flexShrink: 0,
					}}
				>
					<span style={{ fontSize: '0.9rem' }}>📄</span>
					<div style={{ flex: 1, minWidth: 0 }}>
						<div
							style={{
								fontFamily: 'Nunito,sans-serif',
								fontWeight: 700,
								fontSize: '0.9rem',
								color: '#e8e8f0',
								whiteSpace: 'nowrap',
								overflow: 'hidden',
								textOverflow: 'ellipsis',
							}}
						>
							{source.display_name || source.filename}
						</div>
						<div style={{ fontSize: '0.7rem', color: '#55556a' }}>
							Page {page}
						</div>
					</div>
					{/* Page navigation */}
					<div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
						<button
							onClick={() => setPage((p) => Math.max(1, p - 1))}
							disabled={page <= 1}
							style={{
								background: '#1a1a24',
								border: '1px solid #2a2a3a',
								color: page <= 1 ? '#3a3a4a' : '#e8e8f0',
								borderRadius: 7,
								padding: '4px 10px',
								fontSize: '0.8rem',
								cursor: page <= 1 ? 'not-allowed' : 'pointer',
							}}
						>
							◀
						</button>
						<span
							style={{
								fontSize: '0.8rem',
								color: '#8888a0',
								minWidth: 50,
								textAlign: 'center',
							}}
						>
							p. {page}
						</span>
						<button
							onClick={() => setPage((p) => p + 1)}
							style={{
								background: '#1a1a24',
								border: '1px solid #2a2a3a',
								color: '#e8e8f0',
								borderRadius: 7,
								padding: '4px 10px',
								fontSize: '0.8rem',
								cursor: 'pointer',
							}}
						>
							▶
						</button>
					</div>
					<button
						onClick={onClose}
						style={{
							background: 'transparent',
							border: 'none',
							color: '#55556a',
							fontSize: '1.2rem',
							padding: '2px 6px',
							cursor: 'pointer',
							borderRadius: 6,
						}}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#e8e8f0')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#55556a')}
					>
						✕
					</button>
				</div>

				{/* Preview area */}
				<div
					style={{
						flex: 1,
						overflow: 'auto',
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						padding: 20,
						gap: 16,
						background: '#0c0c0f',
					}}
				>
					{loading && (
						<div
							style={{
								display: 'flex',
								flexDirection: 'column',
								alignItems: 'center',
								gap: 12,
								paddingTop: 60,
								color: '#55556a',
							}}
						>
							<div
								style={{
									width: 36,
									height: 36,
									border: '3px solid #2a2a3a',
									borderTop: '3px solid #7c6af7',
									borderRadius: '50%',
									animation: 'spin 0.8s linear infinite',
								}}
							/>
							<span style={{ fontSize: '0.82rem' }}>
								Rendering page {page}…
							</span>
							<style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
						</div>
					)}
					{error && (
						<div
							style={{
								textAlign: 'center',
								padding: '40px 20px',
								color: '#9999b3',
							}}
						>
							<div style={{ fontSize: '2rem', marginBottom: 12 }}>⚠️</div>
							<div style={{ fontSize: '0.85rem', marginBottom: 8 }}>
								{error}
							</div>
							{error.includes('pymupdf') && (
								<div
									style={{
										fontSize: '0.75rem',
										color: '#55556a',
										fontFamily: 'JetBrains Mono,monospace',
										background: '#1a1a24',
										padding: '8px 14px',
										borderRadius: 8,
										display: 'inline-block',
									}}
								>
									pip install pymupdf
								</div>
							)}
						</div>
					)}
					{imgSrc && !loading && (
						<img
							src={imgSrc}
							alt={`Page ${page}`}
							style={{
								maxWidth: '100%',
								borderRadius: 8,
								boxShadow: '0 8px 40px rgba(0,0,0,.6)',
								border: '1px solid #2a2a3a',
							}}
						/>
					)}

					{/* Preview text excerpt */}
					{source.preview && (
						<div style={{ width: '100%', maxWidth: 680 }}>
							<div
								style={{
									fontSize: '0.68rem',
									color: '#55556a',
									marginBottom: 6,
									textTransform: 'uppercase',
									letterSpacing: '0.08em',
								}}
							>
								Matched excerpt
							</div>
							<div
								style={{
									background: 'rgba(245,158,11,.05)',
									border: '1px solid rgba(245,158,11,.15)',
									borderRadius: 10,
									padding: '10px 14px',
									fontSize: '0.78rem',
									color: '#c49a30',
									lineHeight: 1.65,
								}}
							>
								{source.preview}
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

// ════════════════════════════════════════
// THINKING STATE
// ════════════════════════════════════════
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

// ════════════════════════════════════════
// WELCOME
// ════════════════════════════════════════
function Welcome({ onNew, onToggleDrawer, drawerOpen }) {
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
			{!drawerOpen && (
				<button
					onClick={onToggleDrawer}
					style={{
						position: 'absolute',
						top: 16,
						left: 16,
						background: 'transparent',
						border: 'none',
						color: '#55556a',
						fontSize: '1.1rem',
						cursor: 'pointer',
						padding: '4px 8px',
						borderRadius: 6,
					}}
				>
					☰
				</button>
			)}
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
					letterSpacing: '-0.02em',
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
					'📄 Page Preview',
					'✨ Markdown',
				].map((f) => (
					<span
						key={f}
						style={{
							fontSize: '0.78rem',
							color: '#7c6af7',
							background: 'rgba(124,106,247,.1)',
							border: '1px solid rgba(124,106,247,.2)',
							borderRadius: 20,
							padding: '4px 12px',
						}}
					>
						{f}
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

// ════════════════════════════════════════
// SHARED SMALL COMPONENTS
// ════════════════════════════════════════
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
	const confirmBg = danger
		? 'linear-gradient(135deg,#dc2626,#b91c1c)'
		: 'linear-gradient(135deg,#7c6af7,#6d58f0)';
	return (
		<div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
			<button
				onClick={onConfirm}
				style={{
					flex: 1,
					padding: '9px 14px',
					borderRadius: 9,
					border: 'none',
					background: confirmBg,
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


// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================

import { useState, useRef, useEffect, useCallback } from 'react';

const API = 'http://127.0.0.1:8000';
const f = (path, opts = {}) => fetch(API + path, opts).then((r) => r.json());

// ══════════════════════════════════════════
// ROOT
// ══════════════════════════════════════════
export default function App() {
	const [chats, setChats] = useState([]);
	const [activeId, setActiveId] = useState(null);
	const [drawer, setDrawer] = useState(true);

	useEffect(() => {
		f('/chats').then((data) => {
			setChats(data);
			if (data.length > 0) setActiveId(data[0].id);
		});
	}, []);

	async function newChat() {
		const c = await f('/chats', { method: 'POST' });
		setChats((p) => [c, ...p]);
		setActiveId(c.id);
	}

	function updateChatName(id, name) {
		setChats((p) => p.map((c) => (c.id === id ? { ...c, name } : c)));
	}

	async function renameChat(id, name) {
		await f(`/chats/${id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name }),
		});
		updateChatName(id, name);
	}

	async function deleteChat(id) {
		await f(`/chats/${id}`, { method: 'DELETE' });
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
				fontFamily: 'Inter, sans-serif',
				overflow: 'hidden',
			}}
		>
			<style>{`
				@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;800&family=Inter:wght@400;500;600&display=swap');
				* { box-sizing: border-box; margin: 0; padding: 0; }
				::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: #2a2a3a; border-radius: 4px; }
				@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
				@keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
				@keyframes dotBounce { 0%,80%,100%{transform:scale(.7);opacity:.5} 40%{transform:scale(1);opacity:1} }
				@keyframes drawerIn { from{transform:translateX(-100%)} to{transform:translateX(0)} }
				@keyframes modalIn { from{opacity:0;transform:scale(.96) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
				input:focus { outline: none; }
				button { cursor: pointer; font-family: inherit; }
			`}</style>

			{/* Drawer */}
			<Drawer
				open={drawer}
				chats={chats}
				activeId={activeId}
				onSelect={setActiveId}
				onNew={newChat}
				onRename={renameChat}
				onDelete={deleteChat}
			/>

			{/* Main */}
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
						drawerOpen={drawer}
						onToggleDrawer={() => setDrawer((v) => !v)}
						onChatRenamed={updateChatName}
					/>
				) : (
					<Welcome
						onNew={newChat}
						onToggleDrawer={() => setDrawer((v) => !v)}
						drawerOpen={drawer}
					/>
				)}
			</div>
		</div>
	);
}

// ══════════════════════════════════════════
// DRAWER
// ══════════════════════════════════════════
function Drawer({
	open,
	chats,
	activeId,
	onSelect,
	onNew,
	onRename,
	onDelete,
}) {
	const [renameTarget, setRenameTarget] = useState(null);
	const [deleteTarget, setDeleteTarget] = useState(null);
	const [renameVal, setRenameVal] = useState('');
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
				{/* Logo */}
				<div
					style={{
						padding: '18px 16px 14px',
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
						}}
					>
						Docwise
					</span>
				</div>

				{/* New chat */}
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

				{/* Chat list */}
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
							<div key={c.id} style={{ position: 'relative', marginBottom: 1 }}>
								<div
									onClick={() => onSelect(c.id)}
									style={{
										display: 'flex',
										alignItems: 'center',
										gap: 7,
										padding: '8px 10px',
										borderRadius: 8,
										cursor: 'pointer',
										background: active
											? 'rgba(124,106,247,.14)'
											: 'transparent',
										borderLeft: active
											? '2px solid #7c6af7'
											: '2px solid transparent',
										transition: 'all .12s',
									}}
									onMouseEnter={(e) => {
										if (!active)
											e.currentTarget.style.background =
												'rgba(255,255,255,.04)';
									}}
									onMouseLeave={(e) => {
										if (!active)
											e.currentTarget.style.background = 'transparent';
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
										style={{
											background: 'transparent',
											border: 'none',
											color: '#55556a',
											fontSize: '1rem',
											padding: '1px 4px',
											borderRadius: 4,
											lineHeight: 1,
											flexShrink: 0,
											opacity: 0,
										}}
										className='chat-menu-btn'
										onMouseEnter={(e) => {
											e.currentTarget.style.opacity = '1';
											e.currentTarget.style.color = '#9999b3';
										}}
										onMouseLeave={(e) => {
											e.currentTarget.style.opacity = '0';
										}}
									>
										⋮
									</button>
								</div>

								{/* Dropdown */}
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
											icon='✏️'
											label='Rename'
											onClick={() => {
												setRenameVal(c.name);
												setRenameTarget(c);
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
											icon='🗑️'
											label='Delete'
											danger
											onClick={() => {
												setDeleteTarget(c);
												setMenuId(null);
											}}
										/>
									</div>
								)}
							</div>
						);
					})}
				</div>

				{/* CSS hack to show ⋮ on hover */}
				<style>{`.chat-menu-btn { opacity: 0 !important; } div:hover > div > .chat-menu-btn { opacity: 1 !important; }`}</style>
			</div>

			{/* Rename modal */}
			{renameTarget && (
				<Modal title='Rename Chat' onClose={() => setRenameTarget(null)}>
					<input
						autoFocus
						value={renameVal}
						onChange={(e) => setRenameVal(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								onRename(renameTarget.id, renameVal);
								setRenameTarget(null);
							}
						}}
						style={mInp}
						placeholder='Enter a new name…'
					/>
					<ModalActions
						confirm='Save'
						onConfirm={() => {
							onRename(renameTarget.id, renameVal);
							setRenameTarget(null);
						}}
						onCancel={() => setRenameTarget(null)}
					/>
				</Modal>
			)}

			{/* Delete modal */}
			{deleteTarget && (
				<Modal title='Delete Chat?' onClose={() => setDeleteTarget(null)}>
					<p
						style={{
							fontSize: '0.85rem',
							color: '#9999b3',
							lineHeight: 1.65,
							marginBottom: 20,
						}}
					>
						<b style={{ color: '#e8e8f0' }}>{deleteTarget.name}</b> and all its
						documents and messages will be permanently deleted.
					</p>
					<ModalActions
						confirm='Delete'
						danger
						onConfirm={() => {
							onDelete(deleteTarget.id);
							setDeleteTarget(null);
						}}
						onCancel={() => setDeleteTarget(null)}
					/>
				</Modal>
			)}
		</>
	);
}

// ══════════════════════════════════════════
// CHAT WINDOW
// ══════════════════════════════════════════
function ChatWindow({
	chatId,
	chatName,
	drawerOpen,
	onToggleDrawer,
	onChatRenamed,
}) {
	const [docs, setDocs] = useState([]);
	const [selIds, setSelIds] = useState([]);
	const [messages, setMessages] = useState([]);
	const [input, setInput] = useState('');
	const [uploading, setUploading] = useState(false);
	const [thinking, setThinking] = useState(false);
	const [dragOver, setDragOver] = useState(false);
	const [renameDoc, setRenameDoc] = useState(null);
	const [deleteDoc, setDeleteDoc] = useState(null);
	const [renameDocVal, setRenameDocVal] = useState('');
	const [docMenuId, setDocMenuId] = useState(null);
	const fileRef = useRef();
	const scrollRef = useRef();
	const docMenuRef = useRef();

	useEffect(() => {
		Promise.all([
			f(`/chats/${chatId}/documents`),
			f(`/chats/${chatId}/messages`),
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

	// ── Upload ──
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
			const newDoc = {
				id: data.doc_id,
				filename: data.filename,
				display_name: data.display_name,
				pages: data.pages,
				chat_id: chatId,
			};
			setDocs((p) =>
				p.find((d) => d.id === data.doc_id) ? p : [...p, newDoc],
			);
			setSelIds((p) => (p.includes(data.doc_id) ? p : [...p, data.doc_id]));
			// Refresh chat name
			f('/chats').then((chats) => {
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
		await f(`/chats/${chatId}/documents/${doc.id}`, { method: 'DELETE' });
		setDocs((p) => p.filter((d) => d.id !== doc.id));
		setSelIds((p) => p.filter((id) => id !== doc.id));
		setDeleteDoc(null);
	}

	async function handleRenameDoc(doc, name) {
		await f(`/chats/${chatId}/documents/${doc.id}`, {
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
	const toggleAll = () =>
		setSelIds(selIds.length === docs.length ? [] : docs.map((d) => d.id));

	// ── Send ──
	async function send() {
		const q = input.trim();
		if (!q || thinking) return;
		if (selIds.length === 0) return alert('Select at least one document');
		setInput('');
		setThinking(true);
		setMessages((p) => [
			...p,
			{ role: 'user', content: q, sources: [] },
			{ role: 'assistant', content: '', sources: [] },
		]);
		try {
			const res = await fetch(`${API}/chats/${chatId}/search-stream`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ query: q, chat_id: chatId, doc_ids: selIds }),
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

	const handleKey = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			send();
		}
	};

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
				{/* ── Doc panel ── */}
				<div
					style={{
						width: 220,
						minWidth: 220,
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
						{/* Upload zone */}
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

					{/* Doc list */}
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
							return (
								<div
									key={d.id}
									style={{
										display: 'flex',
										alignItems: 'center',
										gap: 7,
										padding: '7px 8px',
										borderRadius: 8,
										border: `1px solid ${sel ? 'rgba(124,106,247,.3)' : 'transparent'}`,
										background: sel ? 'rgba(124,106,247,.08)' : 'transparent',
										marginBottom: 3,
										position: 'relative',
										transition: 'all .14s',
									}}
								>
									{/* Checkbox */}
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
										}}
									>
										{sel && (
											<span
												style={{
													color: 'white',
													fontSize: '0.62rem',
													lineHeight: 1,
												}}
											>
												✓
											</span>
										)}
									</div>
									{/* Name */}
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
										>
											{d.display_name}
										</div>
										<div
											style={{
												fontSize: '0.65rem',
												color: '#55556a',
												marginTop: 1,
											}}
										>
											{d.pages} pages
										</div>
									</div>
									{/* ⋮ menu */}
									<div style={{ position: 'relative' }} ref={docMenuRef}>
										<button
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
												<DropItem
													icon='✏️'
													label='Rename'
													onClick={() => {
														setRenameDocVal(d.display_name);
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
													icon='🗑️'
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
								🔍 {selIds.length} PDF{selIds.length > 1 ? 's' : ''} selected
							</div>
						)}
					</div>
				</div>

				{/* ── Chat area ── */}
				<div
					style={{
						flex: 1,
						display: 'flex',
						flexDirection: 'column',
						overflow: 'hidden',
						minWidth: 0,
					}}
				>
					{/* Topbar */}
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
						{!drawerOpen && (
							<button
								onClick={onToggleDrawer}
								style={{
									background: 'transparent',
									border: 'none',
									color: '#55556a',
									fontSize: '1.1rem',
									padding: '4px 6px',
									borderRadius: 6,
									cursor: 'pointer',
								}}
								onMouseEnter={(e) => (e.currentTarget.style.color = '#9999b3')}
								onMouseLeave={(e) => (e.currentTarget.style.color = '#55556a')}
							>
								☰
							</button>
						)}
						{drawerOpen && (
							<button
								onClick={onToggleDrawer}
								style={{
									background: 'transparent',
									border: 'none',
									color: '#55556a',
									fontSize: '1rem',
									padding: '4px 6px',
									borderRadius: 6,
									cursor: 'pointer',
								}}
								onMouseEnter={(e) => (e.currentTarget.style.color = '#9999b3')}
								onMouseLeave={(e) => (e.currentTarget.style.color = '#55556a')}
							>
								◀
							</button>
						)}
						<span
							style={{
								fontFamily: 'Nunito, sans-serif',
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
								{selIds.length} PDF{selIds.length > 1 ? 's' : ''}
							</span>
						)}
					</div>

					{/* Messages */}
					<div
						ref={scrollRef}
						style={{ flex: 1, overflowY: 'auto', padding: '24px 0' }}
					>
						<div style={{ maxWidth: 680, margin: '0 auto', padding: '0 24px' }}>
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
											? 'Upload PDFs from the panel to start'
											: selIds.length === 0
												? 'Select documents to start chatting'
												: 'Ask anything across your selected documents'}
									</div>
								</div>
							)}

							{messages.map((m, i) => (
								<div
									key={i}
									style={{ marginBottom: 4, animation: 'fadeUp .2s ease' }}
								>
									{m.role === 'user' ? (
										<div
											style={{
												display: 'flex',
												justifyContent: 'flex-end',
												gap: 9,
												alignItems: 'flex-start',
												marginBottom: 2,
											}}
										>
											<div
												style={{
													background: '#1e1b4b',
													border: '1px solid #3730a3',
													color: '#c7d2fe',
													padding: '11px 15px',
													borderRadius: '14px 14px 4px 14px',
													maxWidth: 520,
													fontSize: '0.88rem',
													lineHeight: 1.72,
												}}
											>
												{m.content}
											</div>
											<div
												style={{
													width: 30,
													height: 30,
													borderRadius: 9,
													background: 'linear-gradient(135deg,#3730a3,#4338ca)',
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
													style={{
														background: '#111118',
														border: '1px solid #1e1e2e',
														color: '#e8e8f0',
														padding: '11px 15px',
														borderRadius: '14px 14px 14px 4px',
														maxWidth: 520,
														fontSize: '0.88rem',
														lineHeight: 1.72,
													}}
												>
													{m.content ||
														(thinking && i === messages.length - 1 ? (
															<ThinkingDots />
														) : (
															'…'
														))}
												</div>
												{m.sources?.length > 0 && (
													<SourceAccordion sources={m.sources} />
												)}
											</div>
										</div>
									)}
								</div>
							))}
						</div>
					</div>

					{/* ── Input ── */}
					<div
						style={{
							flexShrink: 0,
							padding: '12px 24px 20px',
							borderTop: '1px solid #1e1e2e',
						}}
					>
						<div style={{ maxWidth: 680, margin: '0 auto' }}>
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
								onFocus={() => {}} // handled by inner input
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
										resize: 'none',
									}}
									onFocus={(e) =>
										(e.currentTarget.closest('div').style.borderColor =
											'#7c6af7')
									}
									onBlur={(e) =>
										(e.currentTarget.closest('div').style.borderColor =
											'#2a2a3a')
									}
								/>
								<button
									onClick={send}
									disabled={!input.trim() || thinking || selIds.length === 0}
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

			{/* Doc rename modal */}
			{renameDoc && (
				<Modal title='Rename Document' onClose={() => setRenameDoc(null)}>
					<input
						autoFocus
						value={renameDocVal}
						onChange={(e) => setRenameDocVal(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') handleRenameDoc(renameDoc, renameDocVal);
						}}
						style={mInp}
						placeholder='Enter a new name…'
					/>
					<ModalActions
						confirm='Save'
						onConfirm={() => handleRenameDoc(renameDoc, renameDocVal)}
						onCancel={() => setRenameDoc(null)}
					/>
				</Modal>
			)}

			{/* Doc delete modal */}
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

// ══════════════════════════════════════════
// WELCOME
// ══════════════════════════════════════════
function Welcome({ onNew, onToggleDrawer, drawerOpen }) {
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
			{!drawerOpen && (
				<button
					onClick={onToggleDrawer}
					style={{
						position: 'absolute',
						top: 16,
						left: 16,
						background: 'transparent',
						border: 'none',
						color: '#55556a',
						fontSize: '1.1rem',
						cursor: 'pointer',
						padding: '4px 8px',
						borderRadius: 6,
					}}
				>
					☰
				</button>
			)}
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
					letterSpacing: '-0.02em',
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

// ══════════════════════════════════════════
// SHARED SMALL COMPONENTS
// ══════════════════════════════════════════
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

function ThinkingDots() {
	return (
		<span
			style={{
				display: 'flex',
				gap: 4,
				alignItems: 'center',
				padding: '2px 0',
			}}
		>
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
	);
}

function SourceAccordion({ sources }) {
	const [open, setOpen] = useState(false);
	const [idx, setIdx] = useState(null);
	const grouped = sources.reduce((a, s) => {
		const k = s.filename || 'Unknown';
		if (!a[k]) a[k] = [];
		a[k].push(s);
		return a;
	}, {});
	return (
		<div style={{ marginTop: 8, maxWidth: 520 }}>
			<button
				onClick={() => setOpen((v) => !v)}
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 6,
					background: 'rgba(245,158,11,.07)',
					border: '1px solid rgba(245,158,11,.2)',
					borderRadius: 7,
					padding: '5px 10px',
					cursor: 'pointer',
					fontSize: '0.76rem',
					color: '#d4a847',
					marginBottom: open ? 6 : 0,
				}}
			>
				{open ? '▾' : '▸'} 📄 {sources.length} source
				{sources.length > 1 ? 's' : ''} · {Object.keys(grouped).length} file
				{Object.keys(grouped).length > 1 ? 's' : ''}
			</button>
			{open &&
				Object.entries(grouped).map(([fname, srcs]) => (
					<div key={fname} style={{ marginBottom: 6 }}>
						<div
							style={{
								fontSize: '0.72rem',
								fontWeight: 600,
								color: '#a78bfa',
								padding: '3px 8px',
								background: 'rgba(124,106,247,.08)',
								borderRadius: 5,
								marginBottom: 4,
							}}
						>
							📄 {fname.replace(/\.pdf$/i, '')}
						</div>
						{srcs.map((s, i) => {
							const id = `${fname}-${i}`;
							return (
								<div
									key={i}
									style={{
										border: '1px solid rgba(245,158,11,.15)',
										borderRadius: 7,
										marginBottom: 3,
										overflow: 'hidden',
										background: 'rgba(245,158,11,.03)',
									}}
								>
									<button
										onClick={() => setIdx(idx === id ? null : id)}
										style={{
											width: '100%',
											textAlign: 'left',
											padding: '6px 10px',
											background: 'transparent',
											border: 'none',
											cursor: 'pointer',
											color: '#d4a847',
											fontSize: '0.76rem',
											fontWeight: 600,
										}}
									>
										{idx === id ? '▾' : '▸'} Page {s.page}
									</button>
									{idx === id && (
										<div
											style={{
												padding: '7px 10px',
												fontSize: '0.75rem',
												color: '#c49a30',
												lineHeight: 1.6,
												borderTop: '1px solid rgba(245,158,11,.1)',
											}}
										>
											{s.preview}
										</div>
									)}
								</div>
							);
						})}
					</div>
				))}
		</div>
	);
}

// ── Modal ──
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
	const confirmBg = danger
		? 'linear-gradient(135deg,#dc2626,#b91c1c)'
		: 'linear-gradient(135deg,#7c6af7,#6d58f0)';
	return (
		<div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
			<button
				onClick={onConfirm}
				style={{
					flex: 1,
					padding: '9px 14px',
					borderRadius: 9,
					border: 'none',
					background: confirmBg,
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

// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================

import { useEffect, useRef, useState } from 'react';

export default function ChatBox() {
	const [documents, setDocuments] = useState([]);
	const [selectedIds, setSelectedIds] = useState([]);
	const [messages, setMessages] = useState([]);
	const [input, setInput] = useState('');
	const [uploading, setUploading] = useState(false);
	const [thinking, setThinking] = useState(false);
	const [dragOver, setDragOver] = useState(false);
	const [openMenuId, setOpenMenuId] = useState(null);

	const fileRef = useRef();
	const scrollRef = useRef();

	// unique session
	const sessionIdRef = useRef(
		localStorage.getItem('docwise_session') || crypto.randomUUID(),
	);

	useEffect(() => {
		localStorage.setItem('docwise_session', sessionIdRef.current);
	}, []);

	// thinking dots animation
	useEffect(() => {
		const style = document.createElement('style');

		style.innerHTML = `
		@keyframes dotBounce {
			0%, 80%, 100% {
				transform: scale(0.7);
				opacity: 0.5;
			}
			40% {
				transform: scale(1);
				opacity: 1;
			}
		}
		`;

		document.head.appendChild(style);

		return () => {
			document.head.removeChild(style);
		};
	}, []);

	// auto scroll
	useEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
		}
	}, [messages, thinking]);

	// load docs
	useEffect(() => {
		loadDocuments();
	}, []);

	const loadDocuments = async () => {
		try {
			const res = await fetch('http://127.0.0.1:8000/documents');
			const data = await res.json();

			const docs = data.map((d) => ({
				docId: d.doc_id,
				name: d.filename,
				pages: d.pages || null,
			}));

			setDocuments(docs);
		} catch (e) {
			console.error(e);
		}
	};

	// upload
	const uploadPDF = async (file) => {
		if (!file) return;

		setUploading(true);

		try {
			const fd = new FormData();
			fd.append('file', file);

			const res = await fetch('http://127.0.0.1:8000/upload', {
				method: 'POST',
				body: fd,
			});

			const data = await res.json();

			if (data.error) {
				alert(data.error);
				return;
			}

			const newDoc = {
				docId: data.doc_id,
				name: data.filename,
				pages: data.pages,
			};

			setDocuments((prev) => {
				const exists = prev.find((d) => d.docId === data.doc_id);

				if (exists) return prev;

				return [...prev, newDoc];
			});

			setSelectedIds((prev) => {
				if (prev.includes(data.doc_id)) return prev;

				return [...prev, data.doc_id];
			});
		} catch (e) {
			alert('Upload failed: ' + e.message);
		} finally {
			setUploading(false);

			if (fileRef.current) {
				fileRef.current.value = '';
			}
		}
	};

	// multiple upload
	const handleFileChange = async (e) => {
		const files = Array.from(e.target.files || []);

		for (const file of files) {
			await uploadPDF(file);
		}
	};

	const handleDrop = async (e) => {
		e.preventDefault();

		setDragOver(false);

		const files = Array.from(e.dataTransfer.files || []);

		for (const file of files) {
			if (file.type === 'application/pdf') {
				await uploadPDF(file);
			}
		}
	};

	// =====================
	// DELETE PDF
	// =====================
	const deletePDF = async (docId) => {
		try {
			await fetch('http://127.0.0.1:8000/delete', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ doc_id: docId }),
			});

			setDocuments((prev) => prev.filter((d) => d.docId !== docId));
			setSelectedIds((prev) => prev.filter((id) => id !== docId));
		} catch (err) {
			console.error(err);
			alert('Delete failed');
		}
	};

	// =====================
	// RENAME PDF
	// =====================
	const renamePDF = async (docId) => {
		const newName = prompt('Enter new name:');
		if (!newName) return;

		try {
			await fetch('http://127.0.0.1:8000/rename', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					doc_id: docId,
					new_name: newName,
				}),
			});

			setDocuments((prev) =>
				prev.map((d) => (d.docId === docId ? { ...d, name: newName } : d)),
			);
		} catch (err) {
			console.error(err);
			alert('Rename failed');
		}
	};

	// select docs
	const toggleSelect = (docId) => {
		setSelectedIds((prev) =>
			prev.includes(docId)
				? prev.filter((id) => id !== docId)
				: [...prev, docId],
		);
	};

	const toggleAll = () => {
		if (selectedIds.length === documents.length) {
			setSelectedIds([]);
		} else {
			setSelectedIds(documents.map((d) => d.docId));
		}
	};

	// send message
	const sendMessage = async () => {
		const q = input.trim();

		if (!q) return;

		if (selectedIds.length === 0) {
			alert('Please select at least one PDF');
			return;
		}

		if (thinking) return;

		setInput('');
		setThinking(true);

		setMessages((prev) => [
			...prev,
			{
				role: 'user',
				content: q,
				sources: [],
			},
			{
				role: 'assistant',
				content: '',
				sources: [],
			},
		]);

		try {
			const res = await fetch('http://127.0.0.1:8000/search-stream', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					query: q,
					doc_ids: selectedIds,
					session_id: sessionIdRef.current,
				}),
			});

			if (!res.body) {
				throw new Error('No response stream');
			}

			const reader = res.body.getReader();
			const decoder = new TextDecoder();

			let botText = '';
			let buffer = '';

			while (true) {
				const { value, done } = await reader.read();

				if (done) break;

				buffer += decoder.decode(value, {
					stream: true,
				});

				const parts = buffer.split('\n');

				buffer = parts.pop() || '';

				for (const line of parts) {
					if (!line.startsWith('data:')) continue;

					const raw = line.replace('data:', '').trim();

					if (!raw) continue;

					let parsed;

					try {
						parsed = JSON.parse(raw);
					} catch {
						continue;
					}

					if (parsed.error) {
						throw new Error(parsed.error);
					}

					if (parsed.text) {
						botText += parsed.text;

						setMessages((prev) => {
							const updated = [...prev];

							updated[updated.length - 1] = {
								...updated[updated.length - 1],
								content: botText,
							};

							return updated;
						});
					}

					if (parsed.sources) {
						setMessages((prev) => {
							const updated = [...prev];

							updated[updated.length - 1] = {
								...updated[updated.length - 1],
								sources: parsed.sources,
							};

							return updated;
						});
					}
				}
			}
		} catch (e) {
			setMessages((prev) => {
				const updated = [...prev];

				updated[updated.length - 1] = {
					...updated[updated.length - 1],
					content: '⚠️ Error: ' + e.message,
				};

				return updated;
			});
		} finally {
			setThinking(false);
		}
	};

	const handleKeyDown = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			sendMessage();
		}
	};

	return (
		<div style={s.outer}>
			{/* SIDEBAR */}
			<div style={s.sidebar}>
				<div style={s.sideTitle}>◈ Docwise</div>

				{/* Upload */}
				<div
					style={{
						...s.dropZone,
						borderColor: dragOver ? '#7c6af7' : '#353548',
						background: dragOver ? '#22222f' : '#1a1a24',
					}}
					onClick={() => fileRef.current.click()}
					onDragOver={(e) => {
						e.preventDefault();
						setDragOver(true);
					}}
					onDragLeave={() => setDragOver(false)}
					onDrop={handleDrop}
				>
					<div style={{ fontSize: '1.4rem', marginBottom: 5 }}>📄</div>

					<div style={s.dropHint}>
						{uploading ? '⏳ Uploading...' : 'Click or drag PDFs here'}
					</div>
				</div>

				<input
					ref={fileRef}
					type='file'
					accept='.pdf'
					multiple
					style={{ display: 'none' }}
					onChange={handleFileChange}
				/>

				{/* Documents */}
				{documents.length > 0 && (
					<>
						<div style={s.docHeader}>
							<span style={s.docLabel}>PDFs ({documents.length})</span>

							<button style={s.selectAllBtn} onClick={toggleAll}>
								{selectedIds.length === documents.length
									? 'Deselect all'
									: 'Select all'}
							</button>
						</div>

						{documents.map((d) => {
							const selected = selectedIds.includes(d.docId);

							return (
								<div
									key={d.docId}
									style={{
										...s.docRow,
										background: selected
											? 'rgba(124,106,247,.12)'
											: 'transparent',
										borderColor: selected
											? 'rgba(124,106,247,.35)'
											: 'transparent',
									}}
									onClick={() => toggleSelect(d.docId)}
								>
									<div
										style={{
											...s.checkbox,
											background: selected ? '#7c6af7' : 'transparent',
											borderColor: selected ? '#7c6af7' : '#55556a',
										}}
									>
										{selected && '✓'}
									</div>

									<div style={{ flex: 1, minWidth: 0 }}>
										<div style={s.docName}>{d.name.replace(/\.pdf$/i, '')}</div>

										{d.pages && <div style={s.docPages}>{d.pages} pages</div>}
										<div style={{ display: 'flex', gap: 8 }}>
											<div
												key={d.docId}
												className='relative flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-800 transition relative'
											>
												{/* 3 DOT BUTTON */}
												<div className='relative'>
													<button
														onClick={(e) => {
															e.stopPropagation();
															setOpenMenuId(
																openMenuId === d.docId ? null : d.docId,
															);
														}}
														className='p-2 rounded-full hover:bg-gray-800 transition text-gray-300 hover:text-white'
													>
														⋮
													</button>
													{openMenuId === d.docId && (
														<div className='absolute right-0 top-10 w-36 bg-[#1f1f2a] border border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden'>
															{/* RENAME ROW */}
															<button
																onClick={(e) => {
																	e.stopPropagation();
																	renamePDF(d.docId);
																	setOpenMenuId(null);
																}}
																className='w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-200 hover:bg-gray-800 transition'
															>
																✏️ Rename
															</button>

															{/* DIVIDER */}
															<div className='h-[1px] bg-gray-700/50'></div>

															{/* DELETE ROW */}
															<button
																onClick={(e) => {
																	e.stopPropagation();
																	deletePDF(d.docId);
																	setOpenMenuId(null);
																}}
																className='w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition'
															>
																🗑 Delete
															</button>
														</div>
													)}
												</div>
											</div>
										</div>
									</div>
								</div>
							);
						})}
					</>
				)}
			</div>

			{/* CHAT */}
			<div style={s.chatWrap}>
				<div style={s.topbar}>
					<span style={{ color: '#7c6af7' }}>◈</span>

					{selectedIds.length === 0
						? ' Upload PDFs to start'
						: `${selectedIds.length} document(s) selected`}
				</div>

				<div style={s.messages} ref={scrollRef}>
					{messages.length === 0 && (
						<div style={s.empty}>
							<div
								style={{
									fontSize: '2rem',
									marginBottom: 10,
									opacity: 0.3,
								}}
							>
								💬
							</div>

							<div>Upload PDFs and ask questions across all documents</div>
						</div>
					)}

					{messages.map((m, i) => (
						<div key={i}>
							<div
								style={{
									...s.msgRow,
									justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
								}}
							>
								{m.role === 'assistant' && (
									<div
										style={{
											...s.avatar,
											background: 'linear-gradient(135deg,#7c6af7,#a78bfa)',
										}}
									>
										AI
									</div>
								)}

								<div style={m.role === 'user' ? s.userBubble : s.aiBubble}>
									{m.content ||
										(thinking && i === messages.length - 1 ? (
											<ThinkingDots />
										) : (
											'...'
										))}
								</div>

								{m.role === 'user' && (
									<div
										style={{
											...s.avatar,
											background: 'linear-gradient(135deg,#3730a3,#4338ca)',
										}}
									>
										You
									</div>
								)}
							</div>

							{m.role === 'assistant' && m.sources?.length > 0 && (
								<SourceAccordion sources={m.sources} />
							)}
						</div>
					))}
				</div>

				<div style={s.inputOuter}>
					<div style={s.inputInner}>
						<input
							style={s.input}
							value={input}
							onChange={(e) => setInput(e.target.value)}
							onKeyDown={handleKeyDown}
							placeholder='Ask about your PDFs...'
							disabled={thinking}
						/>

						<button
							style={{
								...s.sendBtn,
								background: thinking || !input.trim() ? '#353548' : '#7c6af7',
								cursor: thinking || !input.trim() ? 'not-allowed' : 'pointer',
							}}
							onClick={sendMessage}
							disabled={thinking || !input.trim()}
						>
							{thinking ? '...' : 'Send'}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

// Sources
function SourceAccordion({ sources }) {
	const [open, setOpen] = useState(false);
	const [openIdx, setOpenIdx] = useState(null);

	const grouped = sources.reduce((acc, s) => {
		const key = s.filename || 'Unknown';

		if (!acc[key]) acc[key] = [];

		acc[key].push(s);

		return acc;
	}, {});

	return (
		<div style={{ marginLeft: 44, marginBottom: 10, maxWidth: 640 }}>
			<button style={s.srcToggle} onClick={() => setOpen((v) => !v)}>
				{open ? '▾' : '▸'} 📄 {sources.length} source
				{sources.length > 1 ? 's' : ''} from{' '}
				{Object.keys(grouped).length} file
				{Object.keys(grouped).length > 1 ? 's' : ''}
			</button>

			{open &&
				Object.entries(grouped).map(([fname, srcs]) => (
					<div key={fname} style={{ marginBottom: 6 }}>
						<div style={s.srcFileHeader}>
							📄 {fname.replace(/\.pdf$/i, '')}
						</div>

						{srcs.map((src, i) => {
							const idx = `${fname}-${i}`;

							return (
								<div key={i} style={s.srcItem}>
									<button
										style={s.srcPageBtn}
										onClick={() =>
											setOpenIdx(
												openIdx === idx ? null : idx,
											)
										}
									>
										{openIdx === idx ? '▾' : '▸'} Page{' '}
										{src.page}
									</button>

									{openIdx === idx && (
										<div style={s.srcPreview}>
											{src.preview}
										</div>
									)}
								</div>
							);
						})}
					</div>
				))}
		</div>
	);
}

// Thinking Dots
function ThinkingDots() {
	return (
		<span
			style={{
				display: 'flex',
				gap: 4,
				alignItems: 'center',
				padding: '2px 0',
			}}
		>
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
	);
}

// styles
const s = {
	outer: {
		display: 'flex',
		height: '100vh',
		background: '#0c0c0f',
		color: '#fff',
		fontFamily: 'Inter, sans-serif',
	},

	sidebar: {
		width: 260,
		background: '#13131a',
		borderRight: '1px solid #2a2a3a',
		padding: 18,
		overflowY: 'auto',
	},

	sideTitle: {
		fontSize: '1.1rem',
		fontWeight: 700,
		marginBottom: 14,
	},

	dropZone: {
		border: '1.5px dashed #353548',
		borderRadius: 10,
		padding: 18,
		textAlign: 'center',
		cursor: 'pointer',
		marginBottom: 14,
	},

	dropHint: {
		fontSize: '.8rem',
		color: '#999',
	},

	docHeader: {
		display: 'flex',
		justifyContent: 'space-between',
		marginBottom: 8,
	},

	docLabel: {
		fontSize: '.75rem',
		color: '#777',
	},

	selectAllBtn: {
		background: 'transparent',
		border: 'none',
		color: '#7c6af7',
		cursor: 'pointer',
	},

	docRow: {
		display: 'flex',
		alignItems: 'center',
		gap: 10,
		padding: 10,
		borderRadius: 8,
		border: '1px solid transparent',
		marginBottom: 4,
		cursor: 'pointer',
	},

	checkbox: {
		width: 16,
		height: 16,
		borderRadius: 4,
		border: '1px solid #666',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		fontSize: '.7rem',
		color: '#fff',
	},

	docName: {
		fontSize: '.82rem',
	},

	docPages: {
		fontSize: '.7rem',
		color: '#777',
	},

	chatWrap: {
		flex: 1,
		display: 'flex',
		flexDirection: 'column',
	},

	topbar: {
		padding: 16,
		borderBottom: '1px solid #2a2a3a',
		fontWeight: 600,
	},

	messages: {
		flex: 1,
		overflowY: 'auto',
		padding: 24,
	},

	empty: {
		height: '100%',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		color: '#666',
	},

	msgRow: {
		display: 'flex',
		gap: 10,
		alignItems: 'flex-start',
		marginBottom: 12,
	},

	avatar: {
		width: 30,
		height: 30,
		borderRadius: 8,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		fontSize: '.65rem',
		fontWeight: 700,
		color: '#fff',
		flexShrink: 0,
	},

	userBubble: {
		background: '#312e81',
		padding: '10px 14px',
		borderRadius: '12px 12px 4px 12px',
		maxWidth: 650,
		lineHeight: 1.7,
	},

	aiBubble: {
		background: '#18181f',
		border: '1px solid #2a2a3a',
		padding: '10px 14px',
		borderRadius: '12px 12px 12px 4px',
		maxWidth: 650,
		lineHeight: 1.7,
	},

	inputOuter: {
		padding: 18,
		borderTop: '1px solid #2a2a3a',
	},

	inputInner: {
		display: 'flex',
		gap: 10,
	},

	input: {
		flex: 1,
		padding: 12,
		borderRadius: 10,
		border: '1px solid #353548',
		background: '#1a1a24',
		color: '#fff',
		outline: 'none',
	},

	sendBtn: {
		padding: '0 18px',
		borderRadius: 10,
		border: 'none',
		color: '#fff',
	},

	srcToggle: {
		background: '#1a1a24',
		border: '1px solid #353548',
		padding: '6px 10px',
		borderRadius: 8,
		color: '#d4a847',
		cursor: 'pointer',
		fontSize: '.78rem',
		marginBottom: 6,
	},

	srcFileHeader: {
		fontSize: '.75rem',
		fontWeight: 600,
		color: '#a78bfa',
		padding: '4px 8px',
		background: 'rgba(124,106,247,.08)',
		borderRadius: 6,
		marginBottom: 4,
	},

	srcItem: {
		border: '1px solid #2a2a3a',
		borderRadius: 8,
		marginBottom: 4,
		background: '#141420',
		overflow: 'hidden',
	},

	srcPageBtn: {
		width: '100%',
		textAlign: 'left',
		padding: '8px 12px',
		background: 'transparent',
		border: 'none',
		cursor: 'pointer',
		color: '#d4a847',
		fontWeight: 600,
	},

	srcPreview: {
		padding: '10px 12px',
		fontSize: '.76rem',
		lineHeight: 1.5,
		color: '#d6d6d6',
		borderTop: '1px solid #2a2a3a',
	},
};

// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================
// ==========================================


export default function ChatBox() {
	const [documents, setDocuments] = useState([]);
	const [selectedIds, setSelectedIds] = useState([]);
	const [messages, setMessages] = useState([]);
	const [input, setInput] = useState('');
	const [uploading, setUploading] = useState(false);
	const [thinking, setThinking] = useState(false);
	const [dragOver, setDragOver] = useState(false);

	const fileRef = useRef();
	const scrollRef = useRef();

	// unique session
	const sessionIdRef = useRef(
		localStorage.getItem('docwise_session') || crypto.randomUUID(),
	);

	useEffect(() => {
		localStorage.setItem('docwise_session', sessionIdRef.current);
	}, []);

	// thinking dots animation
	useEffect(() => {
		const style = document.createElement('style');

		style.innerHTML = `
		@keyframes dotBounce {
			0%, 80%, 100% {
				transform: scale(0.7);
				opacity: 0.5;
			}
			40% {
				transform: scale(1);
				opacity: 1;
			}
		}
		`;

		document.head.appendChild(style);

		return () => {
			document.head.removeChild(style);
		};
	}, []);

	// auto scroll
	useEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
		}
	}, [messages, thinking]);

	// load docs
	useEffect(() => {
		loadDocuments();
	}, []);

	const loadDocuments = async () => {
		try {
			const res = await fetch('http://127.0.0.1:8000/documents');
			const data = await res.json();

			const docs = data.map((d) => ({
				docId: d.doc_id,
				name: d.filename,
				pages: d.pages || null,
			}));

			setDocuments(docs);
		} catch (e) {
			console.error(e);
		}
	};

	// upload
	const uploadPDF = async (file) => {
		if (!file) return;

		setUploading(true);

		try {
			const fd = new FormData();
			fd.append('file', file);

			const res = await fetch('http://127.0.0.1:8000/upload', {
				method: 'POST',
				body: fd,
			});

			const data = await res.json();

			if (data.error) {
				alert(data.error);
				return;
			}

			const newDoc = {
				docId: data.doc_id,
				name: data.filename,
				pages: data.pages,
			};

			setDocuments((prev) => {
				const exists = prev.find((d) => d.docId === data.doc_id);

				if (exists) return prev;

				return [...prev, newDoc];
			});

			setSelectedIds((prev) => {
				if (prev.includes(data.doc_id)) return prev;

				return [...prev, data.doc_id];
			});
		} catch (e) {
			alert('Upload failed: ' + e.message);
		} finally {
			setUploading(false);

			if (fileRef.current) {
				fileRef.current.value = '';
			}
		}
	};

	// multiple upload
	const handleFileChange = async (e) => {
		const files = Array.from(e.target.files || []);

		for (const file of files) {
			await uploadPDF(file);
		}
	};

	const handleDrop = async (e) => {
		e.preventDefault();

		setDragOver(false);

		const files = Array.from(e.dataTransfer.files || []);

		for (const file of files) {
			if (file.type === 'application/pdf') {
				await uploadPDF(file);
			}
		}
	};

	// select docs
	const toggleSelect = (docId) => {
		setSelectedIds((prev) =>
			prev.includes(docId)
				? prev.filter((id) => id !== docId)
				: [...prev, docId],
		);
	};

	const toggleAll = () => {
		if (selectedIds.length === documents.length) {
			setSelectedIds([]);
		} else {
			setSelectedIds(documents.map((d) => d.docId));
		}
	};

	// send message
	const sendMessage = async () => {
		const q = input.trim();

		if (!q) return;

		if (selectedIds.length === 0) {
			alert('Please select at least one PDF');
			return;
		}

		if (thinking) return;

		setInput('');
		setThinking(true);

		setMessages((prev) => [
			...prev,
			{
				role: 'user',
				content: q,
				sources: [],
			},
			{
				role: 'assistant',
				content: '',
				sources: [],
			},
		]);

		try {
			const res = await fetch('http://127.0.0.1:8000/search-stream', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					query: q,
					doc_ids: selectedIds,
					session_id: sessionIdRef.current,
				}),
			});

			if (!res.body) {
				throw new Error('No response stream');
			}

			const reader = res.body.getReader();
			const decoder = new TextDecoder();

			let botText = '';
			let buffer = '';

			while (true) {
				const { value, done } = await reader.read();

				if (done) break;

				buffer += decoder.decode(value, {
					stream: true,
				});

				const parts = buffer.split('\n');

				buffer = parts.pop() || '';

				for (const line of parts) {
					if (!line.startsWith('data:')) continue;

					const raw = line.replace('data:', '').trim();

					if (!raw) continue;

					let parsed;

					try {
						parsed = JSON.parse(raw);
					} catch {
						continue;
					}

					if (parsed.error) {
						throw new Error(parsed.error);
					}

					if (parsed.text) {
						botText += parsed.text;

						setMessages((prev) => {
							const updated = [...prev];

							updated[updated.length - 1] = {
								...updated[updated.length - 1],
								content: botText,
							};

							return updated;
						});
					}

					if (parsed.sources) {
						setMessages((prev) => {
							const updated = [...prev];

							updated[updated.length - 1] = {
								...updated[updated.length - 1],
								sources: parsed.sources,
							};

							return updated;
						});
					}
				}
			}
		} catch (e) {
			setMessages((prev) => {
				const updated = [...prev];

				updated[updated.length - 1] = {
					...updated[updated.length - 1],
					content: '⚠️ Error: ' + e.message,
				};

				return updated;
			});
		} finally {
			setThinking(false);
		}
	};

	const handleKeyDown = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			sendMessage();
		}
	};

	return (
		<div style={s.outer}>
			{/* SIDEBAR */}
			<div style={s.sidebar}>
				<div style={s.sideTitle}>◈ Docwise</div>

				{/* Upload */}
				<div
					style={{
						...s.dropZone,
						borderColor: dragOver ? '#7c6af7' : '#353548',
						background: dragOver ? '#22222f' : '#1a1a24',
					}}
					onClick={() => fileRef.current.click()}
					onDragOver={(e) => {
						e.preventDefault();
						setDragOver(true);
					}}
					onDragLeave={() => setDragOver(false)}
					onDrop={handleDrop}
				>
					<div style={{ fontSize: '1.4rem', marginBottom: 5 }}>📄</div>

					<div style={s.dropHint}>
						{uploading ? '⏳ Uploading...' : 'Click or drag PDFs here'}
					</div>
				</div>

				<input
					ref={fileRef}
					type='file'
					accept='.pdf'
					multiple
					style={{ display: 'none' }}
					onChange={handleFileChange}
				/>

				{/* Documents */}
				{documents.length > 0 && (
					<>
						<div style={s.docHeader}>
							<span style={s.docLabel}>PDFs ({documents.length})</span>

							<button style={s.selectAllBtn} onClick={toggleAll}>
								{selectedIds.length === documents.length
									? 'Deselect all'
									: 'Select all'}
							</button>
						</div>

						{documents.map((d) => {
							const selected = selectedIds.includes(d.docId);

							return (
								<div
									key={d.docId}
									style={{
										...s.docRow,
										background: selected
											? 'rgba(124,106,247,.12)'
											: 'transparent',
										borderColor: selected
											? 'rgba(124,106,247,.35)'
											: 'transparent',
									}}
									onClick={() => toggleSelect(d.docId)}
								>
									<div
										style={{
											...s.checkbox,
											background: selected ? '#7c6af7' : 'transparent',
											borderColor: selected ? '#7c6af7' : '#55556a',
										}}
									>
										{selected && '✓'}
									</div>

									<div style={{ flex: 1, minWidth: 0 }}>
										<div style={s.docName}>{d.name.replace(/\.pdf$/i, '')}</div>

										{d.pages && <div style={s.docPages}>{d.pages} pages</div>}
									</div>
								</div>
							);
						})}
					</>
				)}
			</div>

			{/* CHAT */}
			<div style={s.chatWrap}>
				<div style={s.topbar}>
					<span style={{ color: '#7c6af7' }}>◈</span>

					{selectedIds.length === 0
						? ' Upload PDFs to start'
						: `${selectedIds.length} document(s) selected`}
				</div>

				<div style={s.messages} ref={scrollRef}>
					{messages.length === 0 && (
						<div style={s.empty}>
							<div
								style={{
									fontSize: '2rem',
									marginBottom: 10,
									opacity: 0.3,
								}}
							>
								💬
							</div>

							<div>Upload PDFs and ask questions across all documents</div>
						</div>
					)}

					{messages.map((m, i) => (
						<div key={i}>
							<div
								style={{
									...s.msgRow,
									justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
								}}
							>
								{m.role === 'assistant' && (
									<div
										style={{
											...s.avatar,
											background: 'linear-gradient(135deg,#7c6af7,#a78bfa)',
										}}
									>
										AI
									</div>
								)}

								<div style={m.role === 'user' ? s.userBubble : s.aiBubble}>
									{m.content ||
										(thinking && i === messages.length - 1 ? (
											<ThinkingDots />
										) : (
											'...'
										))}
								</div>

								{m.role === 'user' && (
									<div
										style={{
											...s.avatar,
											background: 'linear-gradient(135deg,#3730a3,#4338ca)',
										}}
									>
										You
									</div>
								)}
							</div>

							{m.role === 'assistant' && m.sources?.length > 0 && (
								<SourceAccordion sources={m.sources} />
							)}
						</div>
					))}
				</div>

				<div style={s.inputOuter}>
					<div style={s.inputInner}>
						<input
							style={s.input}
							value={input}
							onChange={(e) => setInput(e.target.value)}
							onKeyDown={handleKeyDown}
							placeholder='Ask about your PDFs...'
							disabled={thinking}
						/>

						<button
							style={{
								...s.sendBtn,
								background: thinking || !input.trim() ? '#353548' : '#7c6af7',
								cursor: thinking || !input.trim() ? 'not-allowed' : 'pointer',
							}}
							onClick={sendMessage}
							disabled={thinking || !input.trim()}
						>
							{thinking ? '...' : 'Send'}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

// Sources
function SourceAccordion({ sources }) {
	const [open, setOpen] = useState(false);
	const [openIdx, setOpenIdx] = useState(null);

	const grouped = sources.reduce((acc, s) => {
		const key = s.filename || 'Unknown';

		if (!acc[key]) acc[key] = [];

		acc[key].push(s);

		return acc;
	}, {});

	return (
		<div style={{ marginLeft: 44, marginBottom: 10, maxWidth: 640 }}>
			<button style={s.srcToggle} onClick={() => setOpen((v) => !v)}>
				{open ? '▾' : '▸'} 📄 {sources.length} source
				{sources.length > 1 ? 's' : ''} from {Object.keys(grouped).length} file
				{Object.keys(grouped).length > 1 ? 's' : ''}
			</button>

			{open &&
				Object.entries(grouped).map(([fname, srcs]) => (
					<div key={fname} style={{ marginBottom: 6 }}>
						<div style={s.srcFileHeader}>📄 {fname.replace(/\.pdf$/i, '')}</div>

						{srcs.map((src, i) => {
							const idx = `${fname}-${i}`;

							return (
								<div key={i} style={s.srcItem}>
									<button
										style={s.srcPageBtn}
										onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
									>
										{openIdx === idx ? '▾' : '▸'} Page {src.page}
									</button>

									{openIdx === idx && (
										<div style={s.srcPreview}>{src.preview}</div>
									)}
								</div>
							);
						})}
					</div>
				))}
		</div>
	);
}

// Thinking Dots
function ThinkingDots() {
	return (
		<span
			style={{
				display: 'flex',
				gap: 4,
				alignItems: 'center',
				padding: '2px 0',
			}}
		>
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
	);
}

// styles
const s = {
	outer: {
		display: 'flex',
		height: '100vh',
		background: '#0c0c0f',
		color: '#fff',
		fontFamily: 'Inter, sans-serif',
	},

	sidebar: {
		width: 260,
		background: '#13131a',
		borderRight: '1px solid #2a2a3a',
		padding: 18,
		overflowY: 'auto',
	},

	sideTitle: {
		fontSize: '1.1rem',
		fontWeight: 700,
		marginBottom: 14,
	},

	dropZone: {
		border: '1.5px dashed #353548',
		borderRadius: 10,
		padding: 18,
		textAlign: 'center',
		cursor: 'pointer',
		marginBottom: 14,
	},

	dropHint: {
		fontSize: '.8rem',
		color: '#999',
	},

	docHeader: {
		display: 'flex',
		justifyContent: 'space-between',
		marginBottom: 8,
	},

	docLabel: {
		fontSize: '.75rem',
		color: '#777',
	},

	selectAllBtn: {
		background: 'transparent',
		border: 'none',
		color: '#7c6af7',
		cursor: 'pointer',
	},

	docRow: {
		display: 'flex',
		alignItems: 'center',
		gap: 10,
		padding: 10,
		borderRadius: 8,
		border: '1px solid transparent',
		marginBottom: 4,
		cursor: 'pointer',
	},

	checkbox: {
		width: 16,
		height: 16,
		borderRadius: 4,
		border: '1px solid #666',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		fontSize: '.7rem',
		color: '#fff',
	},

	docName: {
		fontSize: '.82rem',
	},

	docPages: {
		fontSize: '.7rem',
		color: '#777',
	},

	chatWrap: {
		flex: 1,
		display: 'flex',
		flexDirection: 'column',
	},

	topbar: {
		padding: 16,
		borderBottom: '1px solid #2a2a3a',
		fontWeight: 600,
	},

	messages: {
		flex: 1,
		overflowY: 'auto',
		padding: 24,
	},

	empty: {
		height: '100%',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		color: '#666',
	},

	msgRow: {
		display: 'flex',
		gap: 10,
		alignItems: 'flex-start',
		marginBottom: 12,
	},

	avatar: {
		width: 30,
		height: 30,
		borderRadius: 8,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		fontSize: '.65rem',
		fontWeight: 700,
		color: '#fff',
		flexShrink: 0,
	},

	userBubble: {
		background: '#312e81',
		padding: '10px 14px',
		borderRadius: '12px 12px 4px 12px',
		maxWidth: 650,
		lineHeight: 1.7,
	},

	aiBubble: {
		background: '#18181f',
		border: '1px solid #2a2a3a',
		padding: '10px 14px',
		borderRadius: '12px 12px 12px 4px',
		maxWidth: 650,
		lineHeight: 1.7,
	},

	inputOuter: {
		padding: 18,
		borderTop: '1px solid #2a2a3a',
	},

	inputInner: {
		display: 'flex',
		gap: 10,
	},

	input: {
		flex: 1,
		padding: 12,
		borderRadius: 10,
		border: '1px solid #353548',
		background: '#1a1a24',
		color: '#fff',
		outline: 'none',
	},

	sendBtn: {
		padding: '0 18px',
		borderRadius: 10,
		border: 'none',
		color: '#fff',
	},

	srcToggle: {
		background: '#1a1a24',
		border: '1px solid #353548',
		padding: '6px 10px',
		borderRadius: 8,
		color: '#d4a847',
		cursor: 'pointer',
		fontSize: '.78rem',
		marginBottom: 6,
	},

	srcFileHeader: {
		fontSize: '.75rem',
		fontWeight: 600,
		color: '#a78bfa',
		padding: '4px 8px',
		background: 'rgba(124,106,247,.08)',
		borderRadius: 6,
		marginBottom: 4,
	},

	srcItem: {
		border: '1px solid #2a2a3a',
		borderRadius: 8,
		marginBottom: 4,
		background: '#141420',
		overflow: 'hidden',
	},

	srcPageBtn: {
		width: '100%',
		textAlign: 'left',
		padding: '8px 12px',
		background: 'transparent',
		border: 'none',
		cursor: 'pointer',
		color: '#d4a847',
		fontWeight: 600,
	},

	srcPreview: {
		padding: '10px 12px',
		fontSize: '.76rem',
		lineHeight: 1.5,
		color: '#d6d6d6',
		borderTop: '1px solid #2a2a3a',
	},
};
