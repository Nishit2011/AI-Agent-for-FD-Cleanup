import React, { useState, useEffect, useRef, useCallback } from 'react';

/* ═══════════════════════════════════════════════════════════════════════
   INITIAL DATA — these become React state so they mutate on commit
   ═══════════════════════════════════════════════════════════════════════ */

const INITIAL_CODEBASE = {
  'src/components/ProductCard.jsx': {
    content: `import React from 'react';
import { useFeatureFlag } from '../hooks/useFeatureFlag';
import { PriceDisplay } from './PriceDisplay';
import { QuickView } from './QuickView';

export const ProductCard = ({ product }) => {
  const isNewLayoutEnabled = useFeatureFlag('F001');
  const isQuickViewEnabled = useFeatureFlag('F003');
  const isBadgeEnabled = useFeatureFlag('F007');

  return (
    <div className="product-card">
      {isNewLayoutEnabled ? (
        <div className="product-card--v2">
          <img src={product.image} alt={product.name} className="product-img--large" />
          <div className="product-details--horizontal">
            <h3>{product.name}</h3>
            <PriceDisplay price={product.price} layout="inline" />
          </div>
        </div>
      ) : (
        <div className="product-card--v1">
          <img src={product.image} alt={product.name} className="product-img--small" />
          <h3>{product.name}</h3>
          <PriceDisplay price={product.price} layout="stacked" />
        </div>
      )}

      {isBadgeEnabled ? (
        <span className="urgency-badge">{product.stockLeft} left!</span>
      ) : null}

      {isQuickViewEnabled ? (
        <QuickView product={product} />
      ) : (
        <a href={'/product/' + product.id}>View Details</a>
      )}
    </div>
  );
};`,
    flags: ['F001', 'F003', 'F007'],
  },
  'src/components/Header.jsx': {
    content: `import React from 'react';
import { useFeatureFlag } from '../hooks/useFeatureFlag';
import { SearchBar } from './SearchBar';
import { MegaMenu } from './MegaMenu';

export const Header = () => {
  const isVisualSearchEnabled = useFeatureFlag('F006');
  const isMegaMenuEnabled = useFeatureFlag('F004');

  return (
    <header className="site-header">
      <div className="logo">
        <img src="/logo.svg" alt="VS" />
      </div>

      <nav className="main-nav">
        {isMegaMenuEnabled ? (
          <MegaMenu categories={navCategories} />
        ) : (
          <ul className="nav-links">
            {navCategories.map(cat => (
              <li key={cat.id}><a href={cat.url}>{cat.name}</a></li>
            ))}
          </ul>
        )}
      </nav>

      <div className="search-container">
        {isVisualSearchEnabled ? (
          <SearchBar enableVisualSearch={true} enableCamera={true} />
        ) : (
          <SearchBar enableVisualSearch={false} enableCamera={false} />
        )}
      </div>
    </header>
  );
};`,
    flags: ['F006', 'F004'],
  },
  'src/pages/PDP.jsx': {
    content: `import React, { useState, useEffect } from 'react';
import { useFeatureFlag } from '../hooks/useFeatureFlag';
import { ChatAssistant } from '../components/ChatAssistant';
import { SizeGuide } from '../components/SizeGuide';
import { ReviewSection } from '../components/ReviewSection';

export const PDP = ({ productId }) => {
  const [product, setProduct] = useState(null);
  const isChatEnabled = useFeatureFlag('F002');
  const isNewSizeGuide = useFeatureFlag('F005');

  useEffect(() => {
    fetchProduct(productId).then(setProduct);
  }, [productId]);

  if (!product) return <LoadingSkeleton />;

  return (
    <div className="pdp-container">
      <div className="pdp-gallery">
        <ImageGallery images={product.images} />
      </div>

      <div className="pdp-info">
        <h1>{product.name}</h1>
        <PriceDisplay price={product.price} />

        {isNewSizeGuide ? (
          <SizeGuide
            productType={product.category}
            enableAR={true}
            showFitPredictor={true}
          />
        ) : (
          <SizeGuide
            productType={product.category}
            enableAR={false}
            showFitPredictor={false}
          />
        )}

        <AddToCartButton product={product} />
      </div>

      <ReviewSection productId={productId} />

      {isChatEnabled ? (
        <ChatAssistant
          context={{ productId, category: product.category }}
          position="bottom-right"
        />
      ) : null}
    </div>
  );
};`,
    flags: ['F002', 'F005'],
  },
  'src/components/Checkout.jsx': {
    content: `import React from 'react';
import { useFeatureFlag } from '../hooks/useFeatureFlag';
import { ExpressCheckout } from './ExpressCheckout';

export const Checkout = ({ cart }) => {
  const isExpressCheckoutEnabled = useFeatureFlag('F001');
  const isNewPaymentFlow = useFeatureFlag('F003');

  return (
    <div className="checkout-page">
      <h2>Checkout</h2>
      <OrderSummary items={cart.items} />

      {isExpressCheckoutEnabled ? (
        <ExpressCheckout
          cart={cart}
          enableOneClick={true}
          enableApplePay={true}
        />
      ) : (
        <StandardCheckout cart={cart} />
      )}

      <div className="payment-section">
        {isNewPaymentFlow ? (
          <PaymentForm
            layout="accordion"
            enableSaveCard={true}
            showInstallments={true}
          />
        ) : (
          <PaymentForm
            layout="tabs"
            enableSaveCard={false}
            showInstallments={false}
          />
        )}
      </div>
    </div>
  );
};`,
    flags: ['F001', 'F003'],
  },
};

const INITIAL_REGISTRY = {
  F001: { name: 'New Product Layout + Express Checkout', status: '100% Enhancement', owner: 'Team Alpha', cleaned: false },
  F002: { name: 'PDP Chat Assistant', status: '100% Control', owner: 'Team AI', cleaned: false },
  F003: { name: 'Quick View + New Payment Flow', status: '100% Enhancement', owner: 'Team Beta', cleaned: false },
  F004: { name: 'Mega Menu Navigation', status: '100% Control', owner: 'Team UX', cleaned: false },
  F005: { name: 'AR Size Guide', status: '100% Enhancement', owner: 'Team Innovation', cleaned: false },
  F006: { name: 'Visual Search', status: '100% Enhancement', owner: 'Team AI', cleaned: false },
  F007: { name: 'Urgency Badges', status: '100% Enhancement', owner: 'Team Growth', cleaned: false },
};

/* ═══════════════════════════════════════════════════════════════════════
   DEEP CLONE HELPERS
   ═══════════════════════════════════════════════════════════════════════ */
function cloneCodebase(cb) {
  const out = {};
  for (const [k, v] of Object.entries(cb)) {
    out[k] = { content: v.content, flags: [...v.flags] };
  }
  return out;
}
function cloneRegistry(reg) {
  const out = {};
  for (const [k, v] of Object.entries(reg)) {
    out[k] = { ...v };
  }
  return out;
}

/* ═══════════════════════════════════════════════════════════════════════
   CLEANUP ENGINE
   Operates on the LIVE codebase state, not constants.
   ═══════════════════════════════════════════════════════════════════════ */

function getVarNamesForFD(code, fdId) {
  const regex = new RegExp(`const (\\w+) = useFeatureFlag\\('${fdId}'\\)`, 'g');
  const names = [];
  let m;
  while ((m = regex.exec(code)) !== null) names.push(m[1]);
  return names;
}

function analyzeFile(codebase, filePath, fdId, flagValue) {
  const fileData = codebase[filePath];
  if (!fileData) return null;
  const code = fileData.content;
  const lines = code.split('\n');
  const varNames = getVarNamesForFD(code, fdId);
  const deletedLines = new Set();
  const reasons = {};

  lines.forEach((line, i) => {
    if (line.includes(`useFeatureFlag('${fdId}')`)) {
      deletedLines.add(i);
      reasons[i] = `FD hook: useFeatureFlag('${fdId}')`;
    }
  });

  for (const varName of varNames) {
    let i = 0;
    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (trimmed.startsWith('{' + varName) && trimmed.includes('?') && trimmed.endsWith('(')) {
        const blockStart = i;
        let ifStart = i + 1, ifEnd = -1, elseStart = -1, elseEnd = -1, blockEnd = -1, isNullPattern = false;
        for (let j = i + 1; j < lines.length; j++) {
          const lt = lines[j].trim();
          if (lt === ') : null}') { isNullPattern = true; ifEnd = j - 1; blockEnd = j; break; }
          if (lt === ') : (') { ifEnd = j - 1; elseStart = j + 1; }
          if (elseStart > 0 && lt === ')}') { elseEnd = j - 1; blockEnd = j; break; }
        }
        if (blockEnd > 0) {
          deletedLines.add(blockStart);
          reasons[blockStart] = `FD conditional: {${varName} ? (`;
          deletedLines.add(blockEnd);
          reasons[blockEnd] = 'FD conditional closing';
          if (isNullPattern) {
            if (!flagValue) {
              for (let k = ifStart; k <= ifEnd; k++) { deletedLines.add(k); reasons[k] = `Dead code: enhancement-only (${fdId} → Control)`; }
            }
          } else if (elseStart > 0 && elseEnd >= 0) {
            const sepLine = ifEnd + 1;
            deletedLines.add(sepLine);
            reasons[sepLine] = 'FD branch separator';
            if (flagValue) {
              for (let k = elseStart; k <= elseEnd; k++) { deletedLines.add(k); reasons[k] = `Dead code: control branch (${fdId} → Enhancement)`; }
            } else {
              for (let k = ifStart; k <= ifEnd; k++) { deletedLines.add(k); reasons[k] = `Dead code: enhancement branch (${fdId} → Control)`; }
            }
          }
          i = blockEnd + 1; continue;
        }
      }
      i++;
    }
  }

  const otherFlags = fileData.flags.filter(f => f !== fdId);
  if (otherFlags.length === 0) {
    lines.forEach((line, i) => {
      if (line.includes("import { useFeatureFlag }")) { deletedLines.add(i); reasons[i] = 'Unused import: useFeatureFlag'; }
    });
  }
  return { lines, deletedLines, reasons };
}

function generateCleanup(codebase, registry, fdId) {
  const fdInfo = registry[fdId];
  if (!fdInfo || fdInfo.cleaned) return [];
  const flagValue = fdInfo.status.includes('Enhancement');
  const results = [];
  for (const [filePath, fileData] of Object.entries(codebase)) {
    if (!fileData.flags.includes(fdId)) continue;
    const analysis = analyzeFile(codebase, filePath, fdId, flagValue);
    if (analysis && analysis.deletedLines.size > 0) {
      results.push({ file: filePath, lines: analysis.lines, deletedLines: analysis.deletedLines, reasons: analysis.reasons, totalLines: analysis.lines.length, deletedCount: analysis.deletedLines.size });
    }
  }
  return results;
}

/**
 * COMMIT: actually mutates the codebase.
 * Deleted lines are commented out with // [FD-CLEANUP: fdId] prefix.
 * FD is removed from the file's flags. Registry marked cleaned.
 */
function applyCleanup(codebase, registry, fdId, cleanupResults, approvedFiles) {
  const newCodebase = cloneCodebase(codebase);
  const newRegistry = cloneRegistry(registry);

  for (const result of cleanupResults) {
    if (!approvedFiles.has(result.file)) continue;
    const lines = result.lines;
    const newLines = lines.map((line, i) => {
      if (result.deletedLines.has(i)) {
        const reason = result.reasons[i] || 'FD cleanup';
        return `// [FD-CLEANUP: ${fdId}] ${line.trimStart()}  /* ${reason} */`;
      }
      return line;
    });
    newCodebase[result.file] = {
      content: newLines.join('\n'),
      flags: newCodebase[result.file].flags.filter(f => f !== fdId),
    };
  }

  newRegistry[fdId] = { ...newRegistry[fdId], cleaned: true, cleanedAt: new Date().toLocaleString() };
  return { newCodebase, newRegistry };
}

/* ═══════════════════════════════════════════════════════════════════════
   SCAN LOGS
   ═══════════════════════════════════════════════════════════════════════ */

function buildScanLogs(codebase, registry, fdId) {
  const fdInfo = registry[fdId];
  const files = Object.keys(codebase);
  const logs = [
    { msg: `🤖 Agent initialized — targeting ${fdId}: "${fdInfo.name}"`, type: 'info' },
    { msg: `📋 FD status: ${fdInfo.status}`, type: 'info' },
    { msg: `🎯 Strategy: keep ${fdInfo.status.includes('Enhancement') ? 'ENHANCEMENT' : 'CONTROL'} branch, comment out dead code`, type: 'info' },
    { msg: `🔍 Scanning ${files.length} source files...\n`, type: 'info' },
  ];
  files.forEach(f => {
    const has = codebase[f].flags.includes(fdId);
    logs.push({ msg: has ? `  ✦ ${f} — ${fdId} FOUND` : `  · ${f} — clean`, type: has ? 'found' : 'skip' });
  });
  const n = files.filter(f => codebase[f].flags.includes(fdId)).length;
  logs.push({ msg: '', type: 'info' });
  logs.push({ msg: `⚙️  Analyzing ${n} affected files...`, type: 'info' });
  logs.push({ msg: `🧠 Resolving ${fdId} → ${fdInfo.status.includes('Enhancement') ? 'TRUE' : 'FALSE'}`, type: 'info' });
  logs.push({ msg: `🗑️  Marking dead branches for comment-out...`, type: 'info' });
  logs.push({ msg: `📝 Checking unused imports...`, type: 'info' });
  logs.push({ msg: '', type: 'info' });
  logs.push({ msg: `✅ Done — ${n} files ready for review.`, type: 'success' });
  return logs;
}

/* ═══════════════════════════════════════════════════════════════════════
   CODE VIEWER
   ═══════════════════════════════════════════════════════════════════════ */

function CodeViewer({ lines, deletedLines, reasons, showOnlyDeleted }) {
  const display = showOnlyDeleted
    ? lines.map((text, i) => ({ text, num: i, del: deletedLines ? deletedLines.has(i) : false })).filter(l => l.del)
    : lines.map((text, i) => ({ text, num: i, del: deletedLines ? deletedLines.has(i) : false }));

  return (
    <div style={{ background: '#0d1117', overflow: 'auto', maxHeight: 500, fontSize: 13, fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.7 }}>
      {display.map(line => {
        const isCommented = line.text.trimStart().startsWith('// [FD-CLEANUP:');
        return (
          <div key={line.num} title={line.del && reasons ? (reasons[line.num] || '') : ''} style={{
            display: 'flex', alignItems: 'flex-start', padding: '1px 0',
            background: line.del ? 'rgba(248,81,73,0.1)' : isCommented ? 'rgba(248,81,73,0.05)' : 'transparent',
            borderLeft: line.del ? '3px solid #f85149' : isCommented ? '3px solid #f8514944' : '3px solid transparent',
          }}>
            <span style={{ width: 48, textAlign: 'right', color: line.del ? '#f8514955' : isCommented ? '#f8514944' : '#484f58', fontSize: 12, paddingRight: 12, flexShrink: 0, userSelect: 'none' }}>
              {line.num + 1}
            </span>
            <span style={{ width: 20, flexShrink: 0, fontWeight: 700, textAlign: 'center', color: line.del ? '#f85149' : 'transparent' }}>
              {line.del ? '−' : ' '}
            </span>
            <code style={{
              whiteSpace: 'pre', flex: 1, paddingRight: 16,
              color: line.del ? '#f8514988' : isCommented ? '#f8514966' : '#c9d1d9',
              textDecoration: line.del ? 'line-through' : 'none',
              textDecorationColor: '#f8514955',
              fontStyle: isCommented ? 'italic' : 'normal',
            }}>{line.text}</code>
            {line.del && reasons && reasons[line.num] && (
              <span style={{ fontSize: 10, color: '#f8514999', background: 'rgba(248,81,73,0.06)', padding: '2px 8px', borderRadius: 3, whiteSpace: 'nowrap', marginRight: 12, flexShrink: 0 }}>
                {reasons[line.num]}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Read-only file viewer for the Codebase Explorer tab */
function FileViewer({ content }) {
  const lines = content.split('\n');
  return (
    <div style={{ background: '#0d1117', overflow: 'auto', maxHeight: 500, fontSize: 13, fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.7 }}>
      {lines.map((text, i) => {
        const isCommented = text.trimStart().startsWith('// [FD-CLEANUP:');
        return (
          <div key={i} style={{
            display: 'flex', alignItems: 'flex-start', padding: '1px 0',
            background: isCommented ? 'rgba(248,81,73,0.06)' : 'transparent',
            borderLeft: isCommented ? '3px solid #f8514955' : '3px solid transparent',
          }}>
            <span style={{ width: 48, textAlign: 'right', color: isCommented ? '#f8514944' : '#484f58', fontSize: 12, paddingRight: 12, flexShrink: 0, userSelect: 'none' }}>
              {i + 1}
            </span>
            <code style={{
              whiteSpace: 'pre', flex: 1, paddingRight: 16,
              color: isCommented ? '#f8514977' : '#c9d1d9',
              fontStyle: isCommented ? 'italic' : 'normal',
            }}>{text}</code>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════════════════════════════════ */

const PAGES = ['dashboard', 'cleanup'];

export default function App() {
  // ── Live state ──
  const [codebase, setCodebase] = useState(() => cloneCodebase(INITIAL_CODEBASE));
  const [registry, setRegistry] = useState(() => cloneRegistry(INITIAL_REGISTRY));
  const [commitLog, setCommitLog] = useState([]);

  // ── Navigation ──
  const [page, setPage] = useState('dashboard');       // 'dashboard' | 'cleanup'
  const [dashTab, setDashTab] = useState('registry');   // 'registry' | 'codebase' | 'history'
  const [explorerFile, setExplorerFile] = useState(Object.keys(INITIAL_CODEBASE)[0]);

  // ── Cleanup flow ──
  const [step, setStep] = useState('select');           // select | scanning | review | committed
  const [selectedFD, setSelectedFD] = useState('');
  const [fdInput, setFdInput] = useState('');
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLogs, setScanLogs] = useState([]);
  const [cleanupResults, setCleanupResults] = useState([]);
  const [expandedFile, setExpandedFile] = useState(null);
  const [approvedFiles, setApprovedFiles] = useState(new Set());
  const [rejectedFiles, setRejectedFiles] = useState(new Set());
  const [viewMode, setViewMode] = useState({});
  const logRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [scanLogs]);

  // cleanup interval on unmount
  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const activeFDs = Object.entries(registry).filter(([, v]) => !v.cleaned);
  const cleanedFDs = Object.entries(registry).filter(([, v]) => v.cleaned);

  const handleScan = () => {
    const fd = fdInput.toUpperCase().trim();
    if (!registry[fd] || registry[fd].cleaned) return;
    setSelectedFD(fd);
    setStep('scanning');
    setScanProgress(0);
    setScanLogs([]);
    setCleanupResults([]);
    setApprovedFiles(new Set());
    setRejectedFiles(new Set());
    setExpandedFile(null);
    setViewMode({});

    const logs = buildScanLogs(codebase, registry, fd);
    let idx = 0;
    intervalRef.current = setInterval(() => {
      if (idx >= logs.length) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        const results = generateCleanup(codebase, registry, fd);
        setCleanupResults(results);
        if (results.length > 0) setExpandedFile(results[0].file);
        setTimeout(() => setStep('review'), 500);
        return;
      }
      const currentLog = logs[idx];
      idx++;
      if (currentLog) setScanLogs(prev => [...prev, currentLog]);
      setScanProgress(Math.round((idx / logs.length) * 100));
    }, 250);
  };

  const handleApprove = (f) => {
    setApprovedFiles(p => { const s = new Set(p); s.add(f); return s; });
    setRejectedFiles(p => { const s = new Set(p); s.delete(f); return s; });
  };
  const handleReject = (f) => {
    setRejectedFiles(p => { const s = new Set(p); s.add(f); return s; });
    setApprovedFiles(p => { const s = new Set(p); s.delete(f); return s; });
  };
  const allReviewed = cleanupResults.length > 0 && cleanupResults.every(r => approvedFiles.has(r.file) || rejectedFiles.has(r.file));

  const handleCommit = () => {
    const { newCodebase, newRegistry } = applyCleanup(codebase, registry, selectedFD, cleanupResults, approvedFiles);
    setCodebase(newCodebase);
    setRegistry(newRegistry);
    const entry = {
      fdId: selectedFD,
      name: registry[selectedFD].name,
      files: cleanupResults.filter(r => approvedFiles.has(r.file)).map(r => r.file),
      linesCommented: cleanupResults.filter(r => approvedFiles.has(r.file)).reduce((a, r) => a + r.deletedCount, 0),
      timestamp: new Date().toLocaleString(),
    };
    setCommitLog(prev => [entry, ...prev]);
    setStep('committed');
  };

  const resetCleanup = () => {
    setStep('select'); setSelectedFD(''); setFdInput(''); setScanProgress(0);
    setScanLogs([]); setCleanupResults([]); setExpandedFile(null);
    setApprovedFiles(new Set()); setRejectedFiles(new Set()); setViewMode({});
  };

  const goToCleanup = (fdId) => {
    resetCleanup();
    setFdInput(fdId || '');
    setPage('cleanup');
  };

  const fdInfo = selectedFD ? registry[selectedFD] : null;

  /* ─── Styles ─── */
  const c = {
    bg: '#0a0f1a', card: '#0d1117', card2: '#161b22', border: '#21262d',
    green: '#10b981', red: '#f85149', yellow: '#f59e0b', text: '#e2e8f0',
    muted: '#8b949e', dim: '#484f58', mono: "'JetBrains Mono', monospace", sans: "'DM Sans', sans-serif",
  };

  return (
    <div style={{ minHeight: '100vh', background: c.bg, color: c.text, fontFamily: c.sans }}>

      {/* ═══ HEADER ═══ */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 28px', borderBottom: `1px solid ${c.border}`, background: c.card }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 38, height: 38, borderRadius: 9, background: `linear-gradient(135deg, ${c.green}, #059669)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: c.mono, fontWeight: 700, fontSize: 13, color: '#fff' }}>FD</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em' }}>Feature Flag Cleanup Agent</h1>
            <p style={{ margin: 0, fontSize: 11, color: c.dim, fontFamily: c.mono }}>AI-powered dead code elimination</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {['dashboard', 'cleanup'].map(p => (
            <button key={p} onClick={() => { setPage(p); if (p === 'cleanup') resetCleanup(); }}
              style={{
                padding: '7px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer', borderRadius: 6,
                background: page === p ? c.card2 : 'transparent', color: page === p ? c.text : c.muted,
                border: `1px solid ${page === p ? c.border : 'transparent'}`, fontFamily: c.sans, textTransform: 'capitalize',
              }}>{p}</button>
          ))}
        </div>
      </header>

      {/* ═══════════════════════════════════════════
          DASHBOARD PAGE
          ═══════════════════════════════════════════ */}
      {page === 'dashboard' && (
        <div style={{ maxWidth: 1100, margin: '24px auto', padding: '0 24px' }}>

          {/* Stats bar */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
            {[
              { label: 'Total FDs', value: Object.keys(registry).length, color: c.text },
              { label: 'Active', value: activeFDs.length, color: c.yellow },
              { label: 'Cleaned', value: cleanedFDs.length, color: c.green },
              { label: 'Source Files', value: Object.keys(codebase).length, color: c.muted },
            ].map(s => (
              <div key={s.label} style={{ flex: 1, background: c.card, borderRadius: 10, padding: '16px 20px', border: `1px solid ${c.border}` }}>
                <div style={{ fontSize: 28, fontWeight: 700, fontFamily: c.mono, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, color: c.dim, marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 20 }}>
            {['registry', 'codebase', 'history'].map((t, i) => (
              <button key={t} onClick={() => setDashTab(t)} style={{
                padding: '8px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                background: dashTab === t ? c.card2 : 'transparent', color: dashTab === t ? c.text : c.dim,
                border: `1px solid ${c.border}`, borderRadius: i === 0 ? '8px 0 0 8px' : i === 2 ? '0 8px 8px 0' : 0,
                borderLeft: i > 0 ? 'none' : undefined, fontFamily: c.mono, textTransform: 'capitalize',
              }}>{t}</button>
            ))}
          </div>

          {/* ── REGISTRY TAB ── */}
          {dashTab === 'registry' && (
            <div style={{ background: c.card, borderRadius: 10, border: `1px solid ${c.border}`, overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr 160px 120px 100px', padding: '10px 16px', background: c.card2, borderBottom: `1px solid ${c.border}`, fontSize: 12, fontWeight: 600, color: c.dim, fontFamily: c.mono, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <span>ID</span><span>Name</span><span>Status</span><span>Owner</span><span>Action</span>
              </div>
              {Object.entries(registry).map(([id, info]) => (
                <div key={id} style={{
                  display: 'grid', gridTemplateColumns: '70px 1fr 160px 120px 100px', padding: '12px 16px',
                  borderBottom: `1px solid ${c.border}`, alignItems: 'center',
                  background: info.cleaned ? 'rgba(248,81,73,0.04)' : 'transparent',
                }}>
                  <span style={{ fontFamily: c.mono, fontWeight: 700, fontSize: 14, color: info.cleaned ? c.red : c.green, textDecoration: info.cleaned ? 'line-through' : 'none' }}>{id}</span>
                  <span style={{ fontSize: 13, color: info.cleaned ? '#f8514977' : c.text, textDecoration: info.cleaned ? 'line-through' : 'none' }}>{info.name}</span>
                  <span style={{ fontSize: 12, fontFamily: c.mono, color: info.cleaned ? c.red : info.status.includes('Enhancement') ? c.green : c.yellow }}>
                    {info.cleaned ? '✗ CLEANED' : info.status}
                  </span>
                  <span style={{ fontSize: 12, color: c.dim }}>{info.owner}</span>
                  <span>
                    {info.cleaned ? (
                      <span style={{ fontSize: 11, color: c.dim, fontFamily: c.mono }}>{info.cleanedAt}</span>
                    ) : (
                      <button onClick={() => goToCleanup(id)} style={{
                        padding: '4px 12px', fontSize: 12, fontWeight: 600, borderRadius: 4, cursor: 'pointer',
                        background: `${c.green}18`, color: c.green, border: `1px solid ${c.green}33`, fontFamily: c.sans,
                      }}>Clean</button>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* ── CODEBASE TAB ── */}
          {dashTab === 'codebase' && (
            <div style={{ display: 'flex', gap: 16, minHeight: 400 }}>
              {/* File list */}
              <div style={{ width: 260, flexShrink: 0, background: c.card, borderRadius: 10, border: `1px solid ${c.border}`, overflow: 'hidden' }}>
                <div style={{ padding: '10px 14px', background: c.card2, borderBottom: `1px solid ${c.border}`, fontSize: 12, fontWeight: 600, color: c.dim, fontFamily: c.mono, textTransform: 'uppercase' }}>Files</div>
                {Object.entries(codebase).map(([path, data]) => (
                  <div key={path} onClick={() => setExplorerFile(path)} style={{
                    padding: '10px 14px', cursor: 'pointer', borderBottom: `1px solid ${c.border}`,
                    background: explorerFile === path ? c.card2 : 'transparent',
                  }}>
                    <div style={{ fontFamily: c.mono, fontSize: 12, fontWeight: 500, color: explorerFile === path ? c.text : c.muted }}>{path.split('/').pop()}</div>
                    <div style={{ fontSize: 11, color: c.dim, marginTop: 2 }}>{path}</div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                      {data.flags.map(f => (
                        <span key={f} style={{ fontSize: 10, fontFamily: c.mono, fontWeight: 600, color: c.yellow, background: `${c.yellow}15`, padding: '1px 6px', borderRadius: 3 }}>{f}</span>
                      ))}
                      {data.content.includes('// [FD-CLEANUP:') && (
                        <span style={{ fontSize: 10, fontFamily: c.mono, fontWeight: 600, color: c.red, background: `${c.red}15`, padding: '1px 6px', borderRadius: 3 }}>has cleanups</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {/* File content */}
              <div style={{ flex: 1, background: c.card, borderRadius: 10, border: `1px solid ${c.border}`, overflow: 'hidden' }}>
                <div style={{ padding: '10px 16px', background: c.card2, borderBottom: `1px solid ${c.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: c.mono, fontSize: 13, fontWeight: 500 }}>{explorerFile}</span>
                  <span style={{ fontSize: 11, color: c.dim, fontFamily: c.mono }}>{codebase[explorerFile]?.content.split('\n').length} lines</span>
                </div>
                {codebase[explorerFile] && <FileViewer content={codebase[explorerFile].content} />}
              </div>
            </div>
          )}

          {/* ── HISTORY TAB ── */}
          {dashTab === 'history' && (
            <div style={{ background: c.card, borderRadius: 10, border: `1px solid ${c.border}`, overflow: 'hidden' }}>
              {commitLog.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: c.dim }}>No cleanups committed yet. Go clean some FDs!</div>
              ) : commitLog.map((entry, i) => (
                <div key={i} style={{ padding: '14px 20px', borderBottom: `1px solid ${c.border}`, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 18, background: `${c.green}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: c.green, flexShrink: 0 }}>✓</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>
                      Cleaned <span style={{ color: c.red, fontFamily: c.mono }}>{entry.fdId}</span> — {entry.name}
                    </div>
                    <div style={{ fontSize: 12, color: c.muted, marginTop: 4 }}>
                      {entry.files.length} file{entry.files.length !== 1 ? 's' : ''} · {entry.linesCommented} lines commented out
                    </div>
                    <div style={{ fontSize: 11, color: c.dim, fontFamily: c.mono, marginTop: 4 }}>
                      {entry.files.join(' · ')}
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: c.dim, fontFamily: c.mono, flexShrink: 0 }}>{entry.timestamp}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════
          CLEANUP PAGE
          ═══════════════════════════════════════════ */}
      {page === 'cleanup' && (
        <>
          {/* ── SELECT ── */}
          {step === 'select' && (
            <div style={{ maxWidth: 920, margin: '36px auto', padding: '0 24px' }}>
              <div style={{ background: c.card, borderRadius: 12, padding: 28, border: `1px solid ${c.border}`, marginBottom: 24 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 12, color: c.dim, textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: c.mono }}>
                  Enter Feature Flag ID to clean up
                </label>
                <div style={{ display: 'flex', gap: 12 }}>
                  <input value={fdInput} onChange={e => setFdInput(e.target.value)} placeholder="e.g. F001" autoFocus
                    onKeyDown={e => e.key === 'Enter' && registry[fdInput.toUpperCase().trim()] && !registry[fdInput.toUpperCase().trim()].cleaned && handleScan()}
                    style={{ flex: 1, padding: '14px 18px', fontSize: 20, fontFamily: c.mono, fontWeight: 600, background: c.bg, border: `2px solid ${c.border}`, borderRadius: 8, color: c.text, outline: 'none', letterSpacing: '0.05em' }} />
                  <button onClick={handleScan}
                    disabled={!registry[fdInput.toUpperCase().trim()] || registry[fdInput.toUpperCase().trim()]?.cleaned}
                    style={{ padding: '14px 28px', fontSize: 15, fontWeight: 600, background: `linear-gradient(135deg, ${c.green}, #059669)`, color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', opacity: (registry[fdInput.toUpperCase().trim()] && !registry[fdInput.toUpperCase().trim()]?.cleaned) ? 1 : 0.4, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
                    ⚡ Scan Codebase
                  </button>
                </div>
                {(() => {
                  const fd = registry[fdInput.toUpperCase().trim()];
                  if (!fd) return fdInput.length >= 2 ? <p style={{ marginTop: 10, color: c.red, fontSize: 13 }}>FD not found in registry</p> : null;
                  if (fd.cleaned) return <p style={{ marginTop: 10, color: c.red, fontSize: 13 }}>⚠ {fdInput.toUpperCase().trim()} has already been cleaned ({fd.cleanedAt})</p>;
                  return (
                    <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: `${c.green}10`, borderRadius: 8, border: `1px solid ${c.green}30` }}>
                      <span style={{ fontFamily: c.mono, fontWeight: 700, color: c.green, fontSize: 14, background: `${c.green}20`, padding: '2px 10px', borderRadius: 4 }}>{fdInput.toUpperCase().trim()}</span>
                      <span style={{ fontSize: 14 }}>{fd.name}</span>
                      <span style={{ fontSize: 13, color: c.dim, marginLeft: 'auto', fontFamily: c.mono }}>{fd.status}</span>
                    </div>
                  );
                })()}
              </div>
              <div style={{ background: c.card, borderRadius: 12, padding: 28, border: `1px solid ${c.border}` }}>
                <h3 style={{ margin: '0 0 16px', fontSize: 12, fontWeight: 600, color: c.dim, textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: c.mono }}>
                  FD Registry — click to select
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {Object.entries(registry).map(([id, info]) => (
                    <button key={id} onClick={() => !info.cleaned && setFdInput(id)}
                      style={{
                        display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 16px',
                        background: info.cleaned ? `${c.red}06` : c.bg,
                        border: `1px solid ${fdInput.toUpperCase().trim() === id && !info.cleaned ? c.green : info.cleaned ? `${c.red}33` : c.border}`,
                        borderRadius: 8, cursor: info.cleaned ? 'not-allowed' : 'pointer', textAlign: 'left', color: c.text,
                        opacity: info.cleaned ? 0.6 : 1,
                      }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontFamily: c.mono, fontWeight: 700, fontSize: 15, color: info.cleaned ? c.red : c.green, textDecoration: info.cleaned ? 'line-through' : 'none' }}>{id}</span>
                        <span style={{ fontSize: 11, fontFamily: c.mono, fontWeight: 500, color: info.cleaned ? c.red : info.status.includes('Enhancement') ? c.green : c.yellow }}>
                          {info.cleaned ? '✗ CLEANED' : `● ${info.status.includes('Enhancement') ? 'Enhancement' : 'Control'}`}
                        </span>
                      </div>
                      <span style={{ fontSize: 13, color: info.cleaned ? `${c.muted}88` : '#cbd5e1', textDecoration: info.cleaned ? 'line-through' : 'none' }}>{info.name}</span>
                      <span style={{ fontSize: 11, color: c.dim }}>{info.owner}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── SCANNING ── */}
          {step === 'scanning' && (
            <div style={{ maxWidth: 860, margin: '36px auto', padding: '0 24px' }}>
              <div style={{ height: 4, background: c.border, borderRadius: 2, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ height: '100%', background: `linear-gradient(90deg, ${c.green}, #34d399)`, width: `${scanProgress}%`, transition: 'width 0.3s', borderRadius: 2 }} />
              </div>
              <p style={{ fontSize: 13, color: c.dim, fontFamily: c.mono, marginBottom: 16 }}>
                {scanProgress < 100 ? `Scanning... ${scanProgress}%` : 'Analysis complete — loading review...'}
              </p>
              <div style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: 10, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 14px', background: c.card2, borderBottom: `1px solid ${c.border}` }}>
                  <span style={{ width: 12, height: 12, borderRadius: 6, background: c.red }} />
                  <span style={{ width: 12, height: 12, borderRadius: 6, background: c.yellow }} />
                  <span style={{ width: 12, height: 12, borderRadius: 6, background: c.green }} />
                  <span style={{ marginLeft: 8, fontSize: 12, fontFamily: c.mono, color: c.dim }}>fd-cleanup-agent</span>
                </div>
                <div ref={logRef} style={{ padding: 20, fontFamily: c.mono, fontSize: 13, lineHeight: 1.9, maxHeight: 460, overflowY: 'auto' }}>
                  {scanLogs.filter(Boolean).map((log, i) => (
                    <div key={i} style={{ whiteSpace: 'pre-wrap', color: log.type === 'found' ? c.green : log.type === 'success' ? '#34d399' : log.type === 'skip' ? c.dim : c.muted }}>{log.msg}</div>
                  ))}
                  {scanProgress < 100 && <span style={{ color: c.green, animation: 'blink 1s infinite' }}>▊</span>}
                </div>
              </div>
            </div>
          )}

          {/* ── REVIEW ── */}
          {step === 'review' && (
            <div style={{ maxWidth: 1100, margin: '24px auto', padding: '0 24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>
                    Review: <span style={{ color: c.green }}>{selectedFD}</span>
                    <span style={{ fontSize: 14, fontWeight: 400, color: c.dim, marginLeft: 12 }}>{fdInfo?.name}</span>
                  </h2>
                  <p style={{ margin: '6px 0 0', fontSize: 14, color: c.muted }}>
                    {cleanupResults.length} file{cleanupResults.length !== 1 ? 's' : ''} · {cleanupResults.reduce((a, r) => a + r.deletedCount, 0)} lines to comment out · Keep <strong style={{ color: c.text }}>{fdInfo?.status.includes('Enhancement') ? 'Enhancement' : 'Control'}</strong>
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  {allReviewed && approvedFiles.size > 0 && (
                    <button onClick={handleCommit} style={{ padding: '10px 24px', fontSize: 14, fontWeight: 600, background: `linear-gradient(135deg, ${c.green}, #059669)`, color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
                      ✓ Commit {approvedFiles.size} approved
                    </button>
                  )}
                  <button onClick={resetCleanup} style={{ padding: '10px 20px', fontSize: 14, fontWeight: 500, background: 'transparent', color: c.muted, border: `1px solid ${c.border}`, borderRadius: 8, cursor: 'pointer' }}>Cancel</button>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {cleanupResults.map(result => {
                  const isExp = expandedFile === result.file;
                  const isApp = approvedFiles.has(result.file);
                  const isRej = rejectedFiles.has(result.file);
                  const mode = viewMode[result.file] || 'full';
                  return (
                    <div key={result.file} style={{ background: c.card, borderRadius: 10, border: `1px solid ${isApp ? c.green : isRej ? c.red : c.border}`, overflow: 'hidden', transition: 'border-color 0.3s' }}>
                      <div onClick={() => setExpandedFile(isExp ? null : result.file)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', cursor: 'pointer', background: c.card2, flexWrap: 'wrap', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 11, color: c.dim, width: 16 }}>{isExp ? '▼' : '▶'}</span>
                          <span style={{ fontFamily: c.mono, fontSize: 14, fontWeight: 500 }}>{result.file}</span>
                          <span style={{ fontFamily: c.mono, fontSize: 12, color: c.red, background: `${c.red}18`, padding: '2px 8px', borderRadius: 4 }}>−{result.deletedCount} lines</span>
                          {isApp && <span style={{ fontSize: 12, color: c.green, background: `${c.green}18`, padding: '2px 10px', borderRadius: 4, fontWeight: 600 }}>✓ Approved</span>}
                          {isRej && <span style={{ fontSize: 12, color: c.red, background: `${c.red}18`, padding: '2px 10px', borderRadius: 4, fontWeight: 600 }}>✗ Rejected</span>}
                        </div>
                        <div style={{ display: 'flex', gap: 8 }} onClick={e => e.stopPropagation()}>
                          <button onClick={() => handleApprove(result.file)} style={{ padding: '6px 16px', fontSize: 13, fontWeight: 600, borderRadius: 6, cursor: 'pointer', background: `${c.green}12`, color: c.green, border: `1px solid ${c.green}33`, opacity: isApp ? 1 : 0.7 }}>Approve</button>
                          <button onClick={() => handleReject(result.file)} style={{ padding: '6px 16px', fontSize: 13, fontWeight: 600, borderRadius: 6, cursor: 'pointer', background: `${c.red}12`, color: c.red, border: `1px solid ${c.red}33`, opacity: isRej ? 1 : 0.7 }}>Reject</button>
                        </div>
                      </div>
                      {isExp && (
                        <>
                          <div style={{ display: 'flex', padding: '8px 16px', borderBottom: `1px solid ${c.border}`, borderTop: `1px solid ${c.border}`, background: c.card }}>
                            {['full', 'deleted'].map((m, i) => (
                              <button key={m} onClick={() => setViewMode(p => ({ ...p, [result.file]: m }))} style={{
                                padding: '5px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                                background: mode === m ? c.card2 : 'transparent', color: mode === m ? (m === 'deleted' ? c.red : c.text) : c.dim,
                                border: `1px solid ${c.border}`, borderRadius: i === 0 ? '6px 0 0 6px' : '0 6px 6px 0',
                                borderLeft: i > 0 ? 'none' : undefined, fontFamily: c.mono,
                              }}>{m === 'full' ? 'Full File' : `Deleted Only (${result.deletedCount})`}</button>
                            ))}
                          </div>
                          <CodeViewer lines={result.lines} deletedLines={result.deletedLines} reasons={result.reasons} showOnlyDeleted={mode === 'deleted'} />
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── COMMITTED ── */}
          {step === 'committed' && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 80px)', padding: 24 }}>
              <div style={{ background: c.card, borderRadius: 16, padding: 48, border: `1px solid ${c.green}40`, textAlign: 'center', maxWidth: 560, width: '100%' }}>
                <div style={{ width: 68, height: 68, borderRadius: 34, background: `linear-gradient(135deg, ${c.green}, #059669)`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, color: '#fff', marginBottom: 22, boxShadow: `0 0 30px ${c.green}33` }}>✓</div>
                <h2 style={{ margin: '0 0 10px', fontSize: 26, fontWeight: 700 }}>Cleanup Committed</h2>
                <p style={{ margin: '0 0 8px', fontSize: 15, color: c.muted, lineHeight: 1.6 }}>
                  <strong style={{ color: c.text }}>{selectedFD}</strong> has been cleaned. Dead code is now <strong style={{ color: c.red }}>commented out</strong> in the source files.
                </p>
                <p style={{ margin: '0 0 28px', fontSize: 13, color: c.dim }}>
                  Go to Dashboard → Codebase to see the actual changes in the files.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 28 }}>
                  {[
                    { n: approvedFiles.size, l: 'Files Updated' },
                    { n: cleanupResults.filter(r => approvedFiles.has(r.file)).reduce((a, r) => a + r.deletedCount, 0), l: 'Lines Commented' },
                  ].map(s => (
                    <div key={s.l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 24px', background: c.card2, borderRadius: 10, border: `1px solid ${c.border}`, minWidth: 120 }}>
                      <span style={{ fontSize: 28, fontWeight: 700, fontFamily: c.mono, color: c.green }}>{s.n}</span>
                      <span style={{ fontSize: 12, color: c.dim, marginTop: 4 }}>{s.l}</span>
                    </div>
                  ))}
                </div>
                <div style={{ background: c.card2, borderRadius: 8, padding: '12px 16px', marginBottom: 24, border: `1px solid ${c.border}`, textAlign: 'left' }}>
                  <code style={{ fontFamily: c.mono, fontSize: 13, color: c.muted }}>
                    git commit -m "chore: cleanup FD {selectedFD} — {fdInfo?.name}"
                  </code>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                  <button onClick={() => { setPage('dashboard'); setDashTab('codebase'); }} style={{ padding: '12px 24px', fontSize: 14, fontWeight: 600, background: `${c.green}18`, color: c.green, border: `1px solid ${c.green}33`, borderRadius: 8, cursor: 'pointer' }}>
                    View in Codebase →
                  </button>
                  <button onClick={() => { resetCleanup(); }} style={{ padding: '12px 24px', fontSize: 14, fontWeight: 600, background: `linear-gradient(135deg, ${c.green}, #059669)`, color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
                    Clean Another FD
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
