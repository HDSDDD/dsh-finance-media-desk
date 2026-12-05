/* 工作台配色以宿主 token 为回退，按主题明度派生纸白、炭灰与墨绿。 */

const FM_STYLES = `
.fm-root {
  --fm-bg: var(--dsw-alias-bg-base);
  --fm-surface: var(--dsw-alias-bg-layer-1);
  --fm-surface-2: var(--dsw-alias-bg-layer-2);
  --fm-overlay: var(--dsw-alias-bg-overlay);
  --fm-border: var(--dsw-alias-border-l2);
  --fm-border-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
  --fm-hover: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
  --fm-text: var(--dsw-alias-label-primary);
  --fm-muted: var(--dsw-alias-label-secondary);
  --fm-brand: var(--dsw-alias-brand-primary);
  --fm-success: var(--dsw-alias-state-success-primary);
  --fm-warn: var(--dsw-alias-state-warn-primary);
  --fm-error: var(--dsw-alias-state-error-primary);
  --fm-idle: var(--dsw-alias-state-idle-primary);
  --fm-brand-weak: color-mix(in srgb, var(--fm-brand) 11%, transparent);
  --fm-brand-line: color-mix(in srgb, var(--fm-brand) 35%, transparent);
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--fm-bg);
  color: var(--fm-text);
  font-size: 13px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
/* 从宿主的实际明度推导配色，不依赖操作系统的深浅模式。 */
@supports (color: oklch(from black calc(l * .5) .08 165)) {
  .fm-root {
    --fm-bg: oklch(from var(--dsw-alias-bg-base) calc(.10 + l * .86) .011 85);
    --fm-surface: oklch(from var(--dsw-alias-bg-base) calc(.16 + l * .83) .005 85);
    --fm-surface-2: oklch(from var(--dsw-alias-bg-base) calc(.20 + l * .72) .014 100);
    --fm-overlay: var(--fm-surface);
    --fm-text: oklch(from var(--dsw-alias-label-primary) clamp(.24, l, .94) .016 157);
    --fm-brand: oklch(from var(--dsw-alias-label-primary) calc(.33 + l * .49) .084 164);
    --fm-muted: color-mix(in oklab, var(--fm-text) 74%, var(--fm-surface));
    --fm-border: color-mix(in oklab, var(--fm-text) 18%, var(--fm-surface));
  }
}
.fm-root, .fm-root * { box-sizing: border-box; }
.fm-root button { font: inherit; }
/* 注意：这里不要给 button 设 color: inherit —— 会覆盖 .fm-btn-primary 等在深色底上的反白文字。 */
.fm-root h1, .fm-root h2, .fm-root h3, .fm-root p { margin: 0; }
.fm-root svg { flex: none; }

/* ---------- 顶部 ---------- */
.fm-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--fm-border);
  background: var(--fm-surface);
  flex: none;
}
.fm-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.fm-logo { display: flex; align-items: center; justify-content: center; }
.fm-brand-text { min-width: 0; }
.fm-brand-title { font-size: 14.5px; font-weight: 650; letter-spacing: 0.2px; white-space: nowrap; }
.fm-brand-sub { font-size: 11px; color: var(--fm-muted); white-space: nowrap; }
.fm-view-tabs {
  display: flex;
  gap: 2px;
  padding: 2px;
  border-radius: 9px;
  background: var(--fm-surface-2);
  border: 1px solid var(--fm-border);
}
.fm-view-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: transparent;
  color: var(--fm-muted);
  padding: 5px 12px;
  border-radius: 7px;
  font-size: 12.5px;
  cursor: pointer;
}
.fm-view-tab:hover { color: var(--fm-text); }
.fm-view-tab.is-active { background: var(--fm-bg); color: var(--fm-brand); box-shadow: 0 1px 2px color-mix(in srgb, var(--fm-text) 8%, transparent); }
.fm-header-right { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.fm-save { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--fm-muted); margin-right: 6px; }
.fm-save-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--fm-success); display: inline-block; }
.fm-save.is-saving .fm-save-dot { background: var(--fm-warn); animation: fm-pulse 1.1s ease-in-out infinite; }
.fm-save.is-error { color: var(--fm-error); }
.fm-save-time { font-style: normal; opacity: 0.7; }
@keyframes fm-pulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }

.fm-offline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 16px;
  font-size: 12px;
  background: color-mix(in srgb, var(--fm-warn) 14%, transparent);
  color: var(--fm-text);
  border-bottom: 1px solid var(--fm-border);
  flex: none;
}
.fm-offline-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-conflict {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  font-size: 12px;
  background: color-mix(in srgb, var(--fm-warn) 10%, transparent);
  border-bottom: 1px solid var(--fm-border);
  flex: none;
}
.fm-conflict-text { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
.fm-conflict-text strong { font-size: 12.5px; }
.fm-conflict-text span { color: var(--fm-muted); font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ---------- 布局 ---------- */
.fm-main { flex: 1; min-height: 0; display: flex; overflow: hidden; }
.fm-split { display: flex; flex: 1; min-height: 0; overflow: hidden; }
.fm-loading { display: flex; flex-direction: column; gap: 10px; align-items: center; justify-content: center; flex: 1; color: var(--fm-muted); font-size: 13px; }
.fm-spinner {
  width: 22px; height: 22px; border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--fm-brand) 25%, transparent);
  border-top-color: var(--fm-brand);
  animation: fm-spin 0.9s linear infinite;
}
@keyframes fm-spin { to { transform: rotate(360deg); } }

/* ---------- 列表 ---------- */
.fm-list { width: 318px; flex: none; display: flex; flex-direction: column; min-height: 0; border-right: 1px solid var(--fm-border); background: var(--fm-bg); }
.fm-list-head { padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; border-bottom: 1px solid var(--fm-border); flex: none; }
.fm-search { display: flex; align-items: center; gap: 6px; padding: 0 8px; border: 1px solid var(--fm-border); border-radius: 8px; background: var(--fm-surface); height: 30px; }
.fm-search svg { color: var(--fm-muted); }
.fm-search-input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; color: var(--fm-text); font-size: 12.5px; }
.fm-search-input::placeholder { color: var(--fm-muted); }
.fm-filters { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.fm-list-count { margin-left: auto; font-size: 11px; color: var(--fm-muted); white-space: nowrap; }
.fm-list-body { flex: 1; min-height: 0; overflow-y: auto; padding: 6px 8px 20px; }
.fm-list-none { padding: 28px 10px; text-align: center; color: var(--fm-muted); font-size: 12px; }
.fm-row {
  display: flex; flex-direction: column; gap: 5px; width: 100%; text-align: left;
  padding: 9px 10px; margin-bottom: 2px; border: 1px solid transparent; border-left: 2px solid transparent;
  border-radius: 9px; background: transparent; cursor: pointer;
}
.fm-row:hover { background: var(--fm-hover); }
.fm-row.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); border-left-color: var(--fm-brand); }
.fm-row { position: relative; padding-right: 34px; }
.fm-row-actions { position: absolute; right: 3px; top: 50%; transform: translateY(-50%); display: flex; opacity: 0; transition: opacity 0.12s ease; }
.fm-row:hover .fm-row-actions, .fm-row:focus-within .fm-row-actions, .fm-row.is-active .fm-row-actions { opacity: 1; }
.fm-row-top { display: flex; align-items: center; gap: 6px; justify-content: space-between; }
.fm-row-title { display: flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.fm-row-date { font-size: 11px; color: var(--fm-muted); flex: none; }
.fm-row-bottom { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.fm-row-stage { font-size: 11px; color: var(--fm-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* ---------- 进度点 ---------- */
.fm-dots { display: inline-flex; align-items: center; gap: 3px; flex: none; }
.fm-dot { width: 5px; height: 5px; border-radius: 50%; background: color-mix(in srgb, var(--fm-muted) 28%, transparent); display: inline-block; }
.fm-dot.is-done { background: var(--fm-brand); }
.fm-dot.is-active { background: var(--fm-brand); box-shadow: 0 0 0 2px color-mix(in srgb, var(--fm-brand) 22%, transparent); }
.fm-dots.is-compact .fm-dot { width: 4px; height: 4px; }

/* ---------- 标签 / 按钮 ---------- */
.fm-tag { font-style: normal; font-size: 10.5px; line-height: 1.6; padding: 0 5px; border-radius: 4px; background: var(--fm-surface-2); color: var(--fm-muted); white-space: nowrap; }
.fm-tag.is-soft, .fm-tag.fm-tag-soft { background: var(--fm-brand-weak); color: var(--fm-brand); }
.fm-tag.fm-tag-warn { background: color-mix(in srgb, var(--fm-warn) 16%, transparent); color: var(--fm-text); border: 1px solid color-mix(in srgb, var(--fm-warn) 45%, transparent); }
.fm-chips { display: flex; flex-wrap: wrap; gap: 4px; }
.fm-chip {
  padding: 2px 9px; border-radius: 999px; border: 1px solid var(--fm-border);
  background: transparent; color: var(--fm-muted); font-size: 11.5px; cursor: pointer;
}
.fm-chip:hover { color: var(--fm-text); border-color: var(--fm-border-strong); background: var(--fm-hover); }
.fm-chip.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); color: var(--fm-brand); }
.fm-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 30px; padding: 0 11px; border-radius: 8px; border: 1px solid var(--fm-border);
  background: var(--fm-surface); color: var(--fm-text); font-size: 12.5px; cursor: pointer;
  white-space: nowrap; transition: background 0.12s ease, border-color 0.12s ease;
}
.fm-btn:hover:not(:disabled) { background: var(--fm-hover); border-color: var(--fm-border-strong); }
.fm-btn:disabled { opacity: 0.45; cursor: default; }
.fm-btn-primary { background: var(--fm-brand); border-color: var(--fm-brand); color: var(--fm-bg); }
.fm-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--fm-brand) 88%, var(--fm-text)); border-color: var(--fm-brand); }
.fm-btn-ghost { background: transparent; }
.fm-btn-subtle { background: transparent; border-color: transparent; color: var(--fm-muted); }
.fm-btn-subtle:hover:not(:disabled) { color: var(--fm-text); background: var(--fm-surface-2); }
.fm-btn-danger { color: var(--fm-error); border-color: color-mix(in srgb, var(--fm-error) 40%, transparent); background: transparent; }
.fm-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--fm-error) 10%, transparent); }
.fm-btn-sm { height: 26px; padding: 0 9px; font-size: 11.5px; border-radius: 7px; }
.fm-btn.is-active { background: var(--fm-brand-weak); color: var(--fm-brand); border-color: var(--fm-brand-line); }
.fm-icon-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; border-radius: 7px; border: 1px solid transparent;
  background: transparent; color: var(--fm-muted); cursor: pointer; flex: none;
}
.fm-icon-btn:hover:not(:disabled) { background: var(--fm-hover); color: var(--fm-text); }
.fm-icon-btn:disabled { opacity: 0.35; cursor: default; }
.fm-icon-btn.is-active { color: var(--fm-warn); background: color-mix(in srgb, var(--fm-warn) 12%, transparent); }
.fm-icon-btn.is-danger:hover:not(:disabled) { color: var(--fm-error); background: color-mix(in srgb, var(--fm-error) 12%, transparent); }
.fm-icon { display: block; }

/* ---------- 详情 ---------- */
.fm-detail { flex: 1; min-width: 0; display: flex; overflow: hidden; }
.fm-detail-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.fm-detail-head { padding: 12px 16px 10px; border-bottom: 1px solid var(--fm-border); display: flex; flex-direction: column; gap: 8px; flex: none; }
.fm-detail-title-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.fm-episode-no { font-size: 11px; color: var(--fm-muted); white-space: nowrap; letter-spacing: 0.3px; }
.fm-title-input {
  flex: 1; min-width: 0; border: none; background: transparent; outline: none;
  font-size: 17px; font-weight: 650; color: var(--fm-text); padding: 2px 0; border-bottom: 1px solid transparent;
}
.fm-title-input:focus { border-bottom-color: var(--fm-brand-line); }
.fm-title-input::placeholder { color: var(--fm-muted); font-weight: 500; }
.fm-title-actions { display: flex; align-items: center; gap: 2px; margin-left: auto; flex: none; }
.fm-status-chip { font-size: 11px; padding: 1px 8px; border-radius: 999px; white-space: nowrap; border: 1px solid transparent; flex: none; color: var(--fm-text); }
.fm-status-draft { border-color: color-mix(in srgb, var(--fm-idle) 60%, transparent); background: color-mix(in srgb, var(--fm-idle) 18%, transparent); }
.fm-status-scheduled { border-color: color-mix(in srgb, var(--fm-warn) 60%, transparent); background: color-mix(in srgb, var(--fm-warn) 16%, transparent); }
.fm-status-published { border-color: color-mix(in srgb, var(--fm-success) 60%, transparent); background: color-mix(in srgb, var(--fm-success) 16%, transparent); }
.fm-detail-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.fm-meta-item { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--fm-muted); }
.fm-meta-item > span:first-child { white-space: nowrap; }
.fm-meta-check { cursor: pointer; }
.fm-meta-check input { accent-color: var(--fm-brand); }
.fm-meta-progress { display: inline-flex; align-items: center; gap: 8px; font-size: 11px; color: var(--fm-muted); margin-left: auto; }
.fm-input-inline { width: 132px; height: 26px; padding: 2px 7px; font-size: 11.5px; }
.fm-input-narrow { width: 74px; }

/* ---------- 阶段轨 ---------- */
.fm-rail { display: flex; align-items: stretch; gap: 6px; padding: 9px 16px; border-bottom: 1px solid var(--fm-border); overflow-x: auto; flex: none; }
.fm-rail-group { display: flex; flex-direction: column; gap: 3px; padding-right: 8px; border-right: 1px dashed var(--fm-border); }
.fm-rail-group:last-child { border-right: none; padding-right: 0; }
.fm-rail-group-name { font-size: 10px; letter-spacing: 0.6px; color: var(--fm-muted); text-transform: uppercase; }
.fm-rail-steps { display: flex; gap: 3px; }
.fm-step {
  display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 9px;
  border-radius: 8px; border: 1px solid transparent; background: transparent;
  color: var(--fm-muted); font-size: 12px; cursor: pointer; white-space: nowrap;
}
.fm-step:hover { background: var(--fm-surface-2); color: var(--fm-text); }
.fm-step.is-done { color: var(--fm-text); }
.fm-step.is-done .fm-step-icon { color: var(--fm-success); }
.fm-step.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); color: var(--fm-brand); font-weight: 600; }
.fm-step.is-active .fm-step-icon { color: var(--fm-brand); }
.fm-step-check { display: inline-flex; color: var(--fm-success); }
.fm-step-icon { display: inline-flex; }

.fm-stage-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 16px; border-bottom: 1px solid var(--fm-border); flex: none; }
.fm-stage-name { display: inline-flex; align-items: center; gap: 7px; color: var(--fm-brand); }
.fm-stage-name strong { font-size: 13.5px; color: var(--fm-text); }
.fm-stage-actions { display: flex; align-items: center; gap: 4px; }
.fm-stage-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 14px 16px 48px; }
.fm-stage { max-width: 1120px; display: flex; flex-direction: column; gap: 14px; }

/* ---------- 表单 ---------- */
.fm-form { display: flex; flex-direction: column; gap: 12px; }
.fm-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 14px; }
.fm-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.fm-field-wide { grid-column: 1 / -1; }
.fm-field-label { font-size: 11px; font-weight: 600; color: var(--fm-muted); letter-spacing: 0.2px; }
.fm-field-hint { font-size: 11px; color: var(--fm-muted); }
.fm-input {
  width: 100%; min-width: 0; padding: 6px 8px; border-radius: 7px;
  border: 1px solid var(--fm-border); background: var(--fm-surface); color: var(--fm-text); font-size: 12.5px;
  outline: none; font-family: inherit;
}
.fm-input:hover { border-color: var(--fm-border-strong); }
.fm-input:focus { border-color: var(--fm-brand); box-shadow: 0 0 0 2px var(--fm-brand-weak); }
.fm-input::placeholder { color: var(--fm-muted); }
.fm-textarea { resize: vertical; min-height: 44px; line-height: 1.55; }
.fm-select { appearance: auto; cursor: pointer; }
.fm-block { display: flex; flex-direction: column; gap: 8px; }
.fm-hint { font-size: 11.5px; color: var(--fm-muted); }
.fm-alert { font-size: 11.5px; color: var(--fm-error); background: color-mix(in srgb, var(--fm-error) 10%, transparent); border: 1px solid color-mix(in srgb, var(--fm-error) 30%, transparent); padding: 5px 8px; border-radius: 7px; }
.fm-inline { display: flex; align-items: center; gap: 6px; }
.fm-inline-grow { flex: 1; min-width: 0; }

/* ---------- 区块头 ---------- */
.fm-section-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.fm-section-titles { min-width: 0; }
.fm-section-title { font-size: 12.5px; font-weight: 650; }
.fm-section-hint { font-size: 11px; color: var(--fm-muted); }
.fm-section-actions { display: flex; gap: 4px; flex: none; }

/* ---------- 表格 ---------- */
.fm-table-wrap { display: flex; flex-direction: column; gap: 6px; }
.fm-table { width: 100%; border: 1px solid var(--fm-border); border-radius: 9px; overflow: hidden; overflow-x: auto; background: var(--fm-surface); }
.fm-tr { display: grid; align-items: stretch; border-top: 1px solid var(--fm-border); }
.fm-tr:first-child { border-top: none; }
.fm-th { background: var(--fm-surface-2); color: var(--fm-muted); font-size: 10.5px; letter-spacing: 0.2px; }
.fm-th > span { padding: 6px 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fm-tr:not(.fm-th) > .fm-input { border: none; border-radius: 0; background: transparent; padding: 6px 8px; height: 100%; min-height: 30px; }
.fm-tr:not(.fm-th) > .fm-input:focus { box-shadow: inset 0 0 0 1px var(--fm-brand); background: var(--fm-bg); }
.fm-tr:not(.fm-th) > .fm-textarea { min-height: 34px; }
.fm-tr:not(.fm-th) > .fm-icon-btn { margin: 2px; }
.fm-tr > .fm-icon-btn { align-self: center; }
.fm-table-empty { padding: 16px; color: var(--fm-muted); font-size: 12px; border: 1px dashed var(--fm-border-strong); border-radius: 9px; text-align: center; }
.fm-table-foot { display: flex; }

/* ---------- 空状态 ---------- */
.fm-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 40px 24px; text-align: center; color: var(--fm-muted); flex: 1; }
.fm-empty-mark { width: 50px; height: 50px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: var(--fm-brand-weak); color: var(--fm-brand); }
.fm-empty-title { font-size: 14px; color: var(--fm-text); font-weight: 650; }
.fm-empty-body { font-size: 12px; max-width: 420px; }
.fm-empty-actions { margin-top: 4px; }
.fm-empty-btns { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }

/* ---------- 文案编辑 ---------- */
.fm-script-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface); position: sticky; top: -14px; z-index: 2; flex-wrap: wrap; }
.fm-script-stat { display: flex; align-items: center; gap: 8px; }
.fm-script-stat strong { font-size: 13px; color: var(--fm-brand); }
.fm-parts { display: flex; flex-direction: column; gap: 12px; }
.fm-part { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); overflow: hidden; }
.fm-part-head { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-bottom: 1px solid var(--fm-border); background: var(--fm-surface-2); }
.fm-part-index { font-size: 11px; color: var(--fm-muted); width: 20px; }
.fm-part-name { flex: 1; border: none; background: transparent; outline: none; font-size: 13px; font-weight: 650; color: var(--fm-text); padding: 3px 4px; border-radius: 5px; }
.fm-part-name:focus { background: var(--fm-bg); box-shadow: inset 0 0 0 1px var(--fm-brand); }
.fm-paragraphs { display: flex; flex-direction: column; gap: 8px; padding: 10px; }
.fm-paragraph { display: flex; gap: 8px; align-items: flex-start; }
.fm-paragraph-gutter { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 58px; flex: none; padding-top: 4px; }
.fm-paragraph-no { font-size: 10.5px; color: var(--fm-muted); white-space: nowrap; }
.fm-paragraph .fm-textarea { flex: 1; }

/* ---------- 分镜编辑 ---------- */
.fm-shots { display: flex; flex-direction: column; gap: 10px; }
.fm-shot { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 8px; display: flex; flex-direction: column; gap: 8px; }
.fm-shot-head { display: flex; align-items: center; gap: 6px; }
.fm-shot-no { font-size: 12px; font-weight: 700; color: var(--fm-brand); width: 26px; flex: none; }
.fm-shot-time { width: 96px; flex: none; }
.fm-shot-dash { color: var(--fm-muted); }
.fm-shot-seconds { width: 82px; flex: none; }
.fm-shot-status { width: 104px; flex: none; }
.fm-shot-head .fm-icon-btn { margin-left: auto; }
.fm-shot-body { display: grid; grid-template-columns: 1.15fr 1fr; gap: 8px; }
.fm-shot-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.fm-metrics { display: grid; grid-template-columns: repeat(6, minmax(90px, 1fr)); gap: 8px; }

/* ---------- 侧栏卡片 ---------- */
.fm-aside { width: 252px; flex: none; border-left: 1px solid var(--fm-border); padding: 12px; overflow-y: auto; background: var(--fm-bg); }
.fm-card { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 11px; margin-bottom: 10px; display: flex; flex-direction: column; gap: 8px; }
.fm-card-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.fm-card-title { font-size: 12px; font-weight: 650; color: var(--fm-muted); letter-spacing: 0.2px; }
.fm-card-head-actions { display: flex; gap: 2px; }
.fm-kv { display: flex; flex-direction: column; }
.fm-kv-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 2.5px 0; }
.fm-kv-label { font-size: 11.5px; color: var(--fm-muted); }
.fm-kv-value { font-size: 12.5px; font-weight: 600; }
.fm-countdown { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; border-top: 1px dashed var(--fm-border); padding-top: 7px; }
.fm-countdown strong { font-size: 17px; color: var(--fm-text); font-weight: 700; }
.fm-countdown.is-warn .fm-kv-label::before,
.fm-countdown.is-over .fm-kv-label::before,
.fm-countdown.is-done .fm-kv-label::before {
  content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%;
  margin-right: 5px; vertical-align: middle; background: var(--fm-success);
}
.fm-countdown.is-warn .fm-kv-label::before { background: var(--fm-warn); }
.fm-countdown.is-over .fm-kv-label::before { background: var(--fm-error); }
.fm-folder { display: flex; flex-direction: column; gap: 6px; }
.fm-folder-path { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--fm-muted); word-break: break-all; }
.fm-folder-path > span { flex: 1; min-width: 0; }
.fm-folder-dirs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.fm-folder-dir { display: flex; align-items: baseline; justify-content: space-between; gap: 4px; padding: 3px 6px; border-radius: 6px; background: var(--fm-surface-2); }
.fm-folder-dir em { font-style: normal; font-size: 10.5px; color: var(--fm-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-folder-dir strong { font-size: 11.5px; }
.fm-folder-subdirs { display: flex; flex-wrap: wrap; gap: 3px; align-items: center; }
.fm-docs { display: flex; flex-direction: column; gap: 2px; }
.fm-doc { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-size: 11px; }
.fm-doc-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-text); }
.fm-doc-size { color: var(--fm-muted); font-size: 10px; flex: none; }
.fm-folder-empty { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }

/* ---------- 弹窗 ---------- */
.fm-overlay {
  position: fixed; inset: 0; z-index: 90;
  display: flex; align-items: center; justify-content: center; padding: 24px;
  background: color-mix(in srgb, var(--fm-idle) 38%, transparent);
}
.fm-modal {
  width: min(520px, 100%); max-height: 86vh; display: flex; flex-direction: column;
  background: var(--fm-overlay); color: var(--fm-text);
  border: 1px solid var(--fm-border-strong); border-radius: 14px;
  box-shadow: 0 20px 60px color-mix(in srgb, var(--fm-text) 22%, transparent);
  overflow: hidden;
}
.fm-modal.is-wide { width: min(880px, 100%); }
.fm-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-bottom: 1px solid var(--fm-border); flex: none; }
.fm-modal-title { font-size: 14px; font-weight: 650; }
.fm-modal-body { padding: 14px; overflow-y: auto; min-height: 0; }
.fm-modal-foot { padding: 10px 14px; border-top: 1px solid var(--fm-border); flex: none; }
.fm-modal-actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
.fm-modal-note { margin-right: auto; font-size: 11.5px; color: var(--fm-muted); }
.fm-confirm-text { font-size: 12.5px; line-height: 1.6; }

.fm-versions { display: flex; flex-direction: column; gap: 12px; }
.fm-versions-save { display: flex; gap: 8px; align-items: center; }
.fm-versions-save .fm-input { flex: 1; }
.fm-version-list { display: flex; flex-direction: column; gap: 6px; }
.fm-version { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface); }
.fm-version-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.fm-version-label { font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-version-meta { font-size: 11px; color: var(--fm-muted); }
.fm-version .fm-btn { flex: none; max-width: 320px; }

/* ---------- 导入 ---------- */
.fm-import { display: flex; flex-direction: column; gap: 9px; }
.fm-import-bar { display: flex; gap: 8px; }
.fm-import-tools { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-import-list { max-height: 46vh; overflow-y: auto; border: 1px solid var(--fm-border); border-radius: 10px; }
.fm-import-loading { padding: 24px; text-align: center; color: var(--fm-muted); font-size: 12px; }
.fm-import-row { display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px; border-top: 1px solid var(--fm-border); cursor: pointer; }
.fm-import-row:first-child { border-top: none; }
.fm-import-row:hover { background: var(--fm-surface-2); }
.fm-import-row.is-checked { background: var(--fm-brand-weak); }
.fm-import-row.is-imported { opacity: 0.62; cursor: default; }
.fm-import-row input { margin-top: 3px; accent-color: var(--fm-brand); }
.fm-import-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.fm-import-title { display: flex; align-items: baseline; gap: 6px; font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-import-date { font-style: normal; font-size: 11px; color: var(--fm-muted); font-weight: 400; }
.fm-import-meta { font-size: 11px; color: var(--fm-muted); }
.fm-import-tags { display: flex; flex-wrap: wrap; gap: 3px; }
.fm-idea-list { display: flex; flex-direction: column; gap: 6px; }
.fm-idea-row { display: flex; align-items: center; gap: 6px; }

/* ---------- 看板 ---------- */
.fm-board { flex: 1; display: grid; grid-template-columns: repeat(4, minmax(200px, 1fr)); gap: 10px; padding: 14px 16px; min-height: 0; overflow: auto; }
.fm-board-col { display: flex; flex-direction: column; min-height: 0; border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface); overflow: hidden; }
.fm-board-col.is-over { border-color: var(--fm-brand); box-shadow: 0 0 0 2px var(--fm-brand-weak) inset; }
.fm-board-col-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 9px 11px; border-bottom: 1px solid var(--fm-border); background: var(--fm-surface-2); flex: none; }
.fm-board-col-name { font-size: 12px; font-weight: 650; }
.fm-board-col-count { font-size: 11px; color: var(--fm-muted); background: var(--fm-bg); border: 1px solid var(--fm-border); border-radius: 999px; padding: 0 7px; }
.fm-board-col-body { flex: 1; min-height: 60px; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 7px; }
.fm-board-empty { padding: 18px 8px; text-align: center; color: var(--fm-muted); font-size: 11.5px; }
.fm-board-card { display: flex; flex-direction: column; gap: 5px; text-align: left; padding: 9px 10px; border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-bg); cursor: grab; }
.fm-board-card:hover { border-color: var(--fm-border-strong); background: var(--fm-hover); }
.fm-board-card.is-dragging { opacity: 0.5; }
.fm-board-card.is-active { border-color: var(--fm-brand-line); background: var(--fm-brand-weak); }
.fm-board-card-top { display: flex; align-items: center; gap: 5px; }
.fm-board-card-title { flex: 1; min-width: 0; font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-board-flag { width: 6px; height: 6px; border-radius: 50%; background: var(--fm-warn); display: inline-block; flex: none; }
.fm-board-card-meta { display: flex; justify-content: space-between; gap: 6px; font-size: 11px; color: var(--fm-muted); }

/* ---------- 排期 ---------- */
.fm-schedule { flex: 1; display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; min-height: 0; overflow: auto; }
.fm-schedule-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.fm-schedule-nav { display: flex; align-items: center; gap: 6px; }
.fm-schedule-title { font-size: 15px; font-weight: 650; min-width: 108px; text-align: center; }
.fm-schedule-legend { display: flex; gap: 10px; flex-wrap: wrap; }
.fm-legend { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--fm-muted); }
.fm-legend::before { content: ''; width: 7px; height: 7px; border-radius: 2px; background: var(--fm-idle); display: inline-block; }
.fm-legend-scheduled::before { background: var(--fm-warn); }
.fm-legend-published::before { background: var(--fm-success); }
.fm-legend-draft::before { background: var(--fm-idle); }
.fm-calendar { border: 1px solid var(--fm-border); border-radius: 11px; overflow: hidden; background: var(--fm-surface); }
.fm-cal-head { display: grid; grid-template-columns: repeat(7, 1fr); background: var(--fm-surface-2); border-bottom: 1px solid var(--fm-border); }
.fm-cal-weekday { padding: 6px 8px; font-size: 11px; color: var(--fm-muted); text-align: center; }
.fm-cal-cell { min-height: 92px; border-top: 1px solid var(--fm-border); border-left: 1px solid var(--fm-border); padding: 4px 5px; display: flex; flex-direction: column; gap: 3px; }
.fm-cal-cell:nth-child(7n + 2) { border-left: none; }
.fm-cal-cell.is-out { background: color-mix(in srgb, var(--fm-surface-2) 60%, transparent); }
.fm-cal-cell.is-today { box-shadow: inset 0 0 0 1px var(--fm-brand-line); }
.fm-cal-date { display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: var(--fm-muted); padding: 1px 2px; }
.fm-cal-cell.is-today .fm-cal-date span { color: var(--fm-brand); font-weight: 700; }
.fm-cal-date em { font-style: normal; font-size: 10px; }
.fm-cal-items { display: flex; flex-direction: column; gap: 2px; min-height: 0; }
.fm-cal-item { display: flex; flex-direction: column; gap: 0; text-align: left; border: none; border-left: 2px solid var(--fm-idle); border-radius: 4px; background: var(--fm-surface-2); padding: 2px 5px; cursor: pointer; overflow: hidden; }
.fm-cal-item:hover { background: var(--fm-brand-weak); }
.fm-cal-item.fm-cal-scheduled { border-left-color: var(--fm-warn); }
.fm-cal-item.fm-cal-published { border-left-color: var(--fm-success); }
.fm-cal-item-time { font-size: 9.5px; color: var(--fm-muted); }
.fm-cal-item-title { font-size: 10.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-schedule-foot { display: flex; justify-content: flex-end; }

/* ---------- Toast ---------- */
.fm-toast {
  position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 120;
  padding: 8px 16px; border-radius: 999px; font-size: 12px;
  background: var(--fm-overlay); color: var(--fm-text);
  border: 1px solid var(--fm-border-strong);
  box-shadow: 0 8px 30px color-mix(in srgb, var(--fm-text) 16%, transparent);
  max-width: 70vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.fm-toast-success { border-color: color-mix(in srgb, var(--fm-success) 45%, transparent); }
.fm-toast-warn { border-color: color-mix(in srgb, var(--fm-warn) 45%, transparent); color: var(--fm-warn); }
.fm-toast-error { border-color: color-mix(in srgb, var(--fm-error) 45%, transparent); color: var(--fm-error); }

/* ---------- AI 选题助手 ---------- */
.fm-ai {
  border: 1px solid var(--fm-brand-line);
  border-radius: 11px;
  background: color-mix(in srgb, var(--fm-brand) 4%, var(--fm-surface));
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.fm-ai-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.fm-ai-modelbar { display: inline-flex; align-items: center; gap: 4px; }
.fm-ai-model-select { height: 26px; font-size: 11.5px; padding: 1px 6px; max-width: 240px; width: auto; }
.fm-ai-modelbar .fm-icon-btn { width: 24px; height: 24px; }
.fm-ai-title { display: inline-flex; align-items: center; gap: 6px; color: var(--fm-brand); }
.fm-ai-title strong { font-size: 13px; color: var(--fm-text); }
.fm-ai-model { font-size: 11px; color: var(--fm-muted); border: 1px solid var(--fm-border); border-radius: 999px; padding: 0 8px; }
.fm-ai-last { margin-left: auto; }
.fm-ai-form { display: flex; flex-direction: column; gap: 8px; }
.fm-ai-actions { display: flex; align-items: center; gap: 8px; }
.fm-spinner-sm { width: 16px; height: 16px; }
.fm-ai-sources { display: flex; flex-direction: column; gap: 4px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-ai-src { display: flex; align-items: baseline; gap: 6px; font-size: 11px; min-width: 0; }
.fm-ai-src-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--fm-idle); flex: none; align-self: center; }
.fm-ai-src-dot.is-ok { background: var(--fm-success); }
.fm-ai-src-dot.is-fail { background: var(--fm-error); }
.fm-ai-src-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-ai-src-meta { flex: none; max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-muted); }
.fm-ai-results { display: flex; flex-direction: column; gap: 8px; }
.fm-ai-results-head { display: flex; align-items: baseline; gap: 8px; font-size: 12.5px; }
.fm-ai-sugg { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.fm-ai-sugg-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-ai-sugg-no { font-size: 11px; font-weight: 700; color: var(--fm-brand); }
.fm-ai-sugg-title { flex: 1; min-width: 0; font-size: 13px; }
.fm-ai-sugg-actions { display: flex; gap: 6px; flex: none; }
.fm-ai-sugg-titles { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.fm-ai-sugg-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; }
.fm-ai-sugg-field { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.fm-ai-sugg-label { font-size: 10.5px; color: var(--fm-muted); letter-spacing: 0.2px; }
.fm-ai-sugg-text { font-size: 12px; line-height: 1.55; white-space: pre-wrap; }
.fm-ai-sugg-fit { display: flex; gap: 6px; align-items: baseline; font-size: 11.5px; color: var(--fm-muted); border-top: 1px dashed var(--fm-border); padding-top: 6px; }
.fm-ai-rounds { display: flex; flex-wrap: wrap; gap: 4px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-ai-round { display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 999px; border: 1px solid var(--fm-border); background: transparent; color: var(--fm-muted); font-size: 11px; cursor: pointer; }
.fm-ai-round:hover { color: var(--fm-text); border-color: var(--fm-border-strong); }
.fm-ai-round.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); color: var(--fm-brand); }
.fm-ai-round-mark { font-style: normal; font-size: 10px; opacity: 0.8; }
.fm-ai-viewfeedback { margin-left: auto; max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-ai-refine { display: flex; flex-direction: column; gap: 6px; border-top: 1px dashed var(--fm-border); padding-top: 9px; }
.fm-ai-chips { display: flex; flex-wrap: wrap; gap: 4px; }
.fm-ai-search { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.fm-ai-searchinfo { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 11px; color: var(--fm-muted); border-top: 1px dashed var(--fm-border); padding-top: 7px; }
.fm-ai-sugg-change { font-size: 11.5px; color: var(--fm-muted); background: var(--fm-surface-2); border-radius: 6px; padding: 3px 7px; display: flex; gap: 6px; align-items: baseline; }
.fm-plan {
  border: 1px solid var(--fm-border);
  border-radius: 11px;
  background: var(--fm-surface);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.fm-plan-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.fm-plan-actions { margin-left: auto; display: flex; gap: 6px; }
.fm-plan-body { display: flex; flex-direction: column; gap: 10px; }
.fm-plan-sec { display: flex; flex-direction: column; gap: 4px; }
.fm-plan-sec-title { font-size: 11px; font-weight: 600; color: var(--fm-muted); letter-spacing: 0.2px; }
.fm-plan-list { margin: 0; padding-left: 18px; font-size: 12px; line-height: 1.6; display: flex; flex-direction: column; gap: 2px; }
.fm-plan-items { display: flex; flex-direction: column; gap: 4px; }
.fm-plan-item { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; font-size: 12px; line-height: 1.5; }
.fm-plan-item strong { font-weight: 600; }
.fm-plan-note { color: var(--fm-muted); font-size: 11px; }
.fm-plan-query { font-size: 11px; color: var(--fm-brand); background: var(--fm-brand-weak); border-radius: 4px; padding: 0 5px; }
.fm-plan-go { display: flex; flex-wrap: wrap; gap: 6px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-context {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  margin-bottom: 12px;
  border: 1px dashed var(--fm-brand-line);
  border-radius: 9px;
  background: color-mix(in srgb, var(--fm-brand) 5%, transparent);
  font-size: 12px;
  min-width: 0;
}
.fm-context-label { color: var(--fm-muted); font-size: 11px; flex: none; }
.fm-context-text { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 52%; }
.fm-context-sub { color: var(--fm-muted); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 26%; }
.fm-context .fm-btn { margin-left: auto; flex: none; }

/* ---------- 研究阶段 ---------- */
.fm-research { display: flex; flex-direction: column; gap: 18px; }
.fm-research-modelbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px 10px;
  border: 1px solid var(--fm-border);
  border-radius: 9px;
  background: var(--fm-surface);
  font-size: 11.5px;
}
.fm-research-modelbar .fm-hint { margin-left: auto; max-width: 70%; }
.fm-research-modelbar .fm-ai-model-select { max-width: 280px; }
.fm-ai-error { display: flex; flex-direction: column; gap: 6px; }
.fm-error-model { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-material-model { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 11.5px; }
.fm-material-model .fm-hint { margin-left: auto; }
.fm-research-cta { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 12px; }
.fm-ai-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-ai-reply {
  border: 1px solid var(--fm-brand-line);
  border-radius: 9px;
  background: color-mix(in srgb, var(--fm-brand) 6%, transparent);
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.fm-ai-reply strong { font-size: 11px; color: var(--fm-brand); letter-spacing: 0.2px; }
.fm-ai-reply p { font-size: 12px; line-height: 1.6; white-space: pre-wrap; }
.fm-research-angles { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-research-gaps { display: flex; flex-direction: column; gap: 4px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-alert-list { margin: 0; padding-left: 18px; }
.fm-outline-list { display: flex; flex-direction: column; gap: 8px; }
.fm-outline-sec {
  border: 1px solid var(--fm-border);
  border-radius: 9px;
  background: var(--fm-surface);
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.fm-outline-sec-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-outline-index { font-size: 11px; font-weight: 700; color: var(--fm-brand); flex: none; width: 24px; }
.fm-outline-title { flex: 1; min-width: 180px; font-weight: 600; }
.fm-outline-sec-foot { display: flex; align-items: center; gap: 6px; }
.fm-outline-queries { flex: 1; min-width: 160px; font-size: 11.5px; }
.fm-outline-feedback { display: flex; align-items: flex-start; gap: 8px; border-top: 1px dashed var(--fm-border); padding-top: 9px; }
.fm-outline-feedback .fm-textarea { flex: 1; }
.fm-outline-feedback .fm-btn { flex: none; }
.fm-research-history { display: flex; flex-direction: column; gap: 5px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-history-row { display: flex; align-items: center; gap: 8px; font-size: 11.5px; min-width: 0; }
.fm-history-row strong { flex: none; color: var(--fm-brand); }
.fm-history-change { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.fm-history-feedback { color: var(--fm-muted); font-style: normal; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 34%; }
.fm-history-row .fm-btn { margin-left: auto; flex: none; }
.fm-folder-line { display: flex; align-items: center; gap: 6px; font-size: 11.5px; min-width: 0; }
.fm-folder-line .fm-folder-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 60%; color: var(--fm-muted); }
.fm-tabs { display: flex; gap: 4px; flex-wrap: wrap; }
.fm-material-form { border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface-2); padding: 9px; }
.fm-material-form-body { display: flex; flex-direction: column; gap: 6px; }
.fm-material-form-foot { display: flex; align-items: center; gap: 6px; }
.fm-material-form-foot .fm-btn { margin-left: auto; }
.fm-dropzone {
  border: 1px dashed var(--fm-border-strong);
  border-radius: 9px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  color: var(--fm-muted);
  font-size: 11.5px;
  text-align: center;
}
.fm-block.is-dragging .fm-dropzone { border-color: var(--fm-brand); background: var(--fm-brand-weak); color: var(--fm-brand); }
.fm-materials { display: flex; flex-direction: column; border: 1px solid var(--fm-border); border-radius: 9px; overflow: hidden; }
.fm-material {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 9px;
  border-bottom: 1px solid var(--fm-border);
  font-size: 11.5px;
  min-width: 0;
}
.fm-material:last-child { border-bottom: none; }
.fm-material-code { font-weight: 700; color: var(--fm-brand); flex: none; width: 34px; }
.fm-material-kind { flex: none; font-size: 10.5px; color: var(--fm-muted); border: 1px solid var(--fm-border); border-radius: 4px; padding: 0 4px; }
.fm-material-title {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: var(--fm-text);
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0;
}
.fm-material-title:hover { color: var(--fm-brand); }
.fm-material-meta { flex: none; color: var(--fm-muted); }
.fm-material-summary { flex: 0 1 24%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-muted); font-size: 11px; }
.fm-digest-progress { display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: var(--fm-brand); }
.fm-digest { border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface); padding: 9px; display: flex; flex-direction: column; gap: 7px; }
.fm-digest-head { display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap; }
.fm-digest-head .fm-hint { margin-left: auto; }
.fm-digest-summary { font-size: 12px; line-height: 1.7; white-space: pre-wrap; }
.fm-digest-block { display: flex; flex-direction: column; gap: 3px; border-top: 1px dashed var(--fm-border); padding-top: 6px; }
.fm-digest-segment { display: flex; align-items: baseline; gap: 6px; font-size: 11.5px; min-width: 0; }
.fm-digest-segment strong { flex: none; color: var(--fm-brand); }
.fm-digest-segment-title { flex: none; font-weight: 600; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-selection-info { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-material-section { flex: none; max-width: 18%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-brand); }
.fm-material-note { flex: none; max-width: 22%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-muted); }
.fm-material-text-body { display: flex; flex-direction: column; gap: 8px; }
.fm-material-text {
  margin: 0;
  max-height: 62vh;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.7;
  background: var(--fm-surface-2);
  border: 1px solid var(--fm-border);
  border-radius: 8px;
  padding: 10px;
}
.fm-loading-inline { display: flex; align-items: center; gap: 8px; color: var(--fm-muted); }
.fm-input-grow { flex: 1; min-width: 140px; }
.fm-check { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--fm-muted); white-space: nowrap; }
.fm-select-sm { height: 26px; padding: 1px 6px; font-size: 11px; width: auto; max-width: 150px; }
.fm-findings-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-findings-feedback .fm-textarea { width: 100%; }
.fm-finding-groups { display: flex; flex-direction: column; gap: 12px; }
.fm-finding-group { display: flex; flex-direction: column; gap: 6px; }
.fm-finding-group-head { display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap; border-bottom: 1px solid var(--fm-border); padding-bottom: 4px; }
.fm-finding-group-head strong { font-size: 12.5px; }
.fm-finding {
  border: 1px solid var(--fm-border);
  border-radius: 9px;
  background: var(--fm-surface);
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.fm-finding-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-finding-actions { margin-left: auto; display: flex; gap: 4px; align-items: center; }
.fm-finding-code { font-weight: 700; color: var(--fm-brand); font-size: 11px; }
.fm-finding-text { font-size: 12.5px; line-height: 1.6; white-space: pre-wrap; }
.fm-finding-metrics { font-size: 11.5px; color: var(--fm-text); background: var(--fm-surface-2); border-radius: 5px; padding: 3px 7px; }
.fm-finding-quote {
  margin: 0;
  border-left: 2px solid var(--fm-brand-line);
  padding-left: 8px;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--fm-muted);
  white-space: pre-wrap;
}
.fm-conflict { display: flex; flex-direction: column; gap: 2px; font-size: 12px; padding: 5px 0; border-bottom: 1px dashed var(--fm-border); }
.fm-draft { display: flex; flex-direction: column; gap: 9px; }
.fm-draft-meta { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.fm-draft-thesis { border: 1px solid var(--fm-brand-line); border-radius: 9px; background: color-mix(in srgb, var(--fm-brand) 6%, transparent); padding: 8px 10px; display: flex; flex-direction: column; gap: 3px; }
.fm-draft-thesis p { font-size: 12.5px; line-height: 1.6; font-weight: 600; }
.fm-conclusions { display: flex; flex-direction: column; gap: 6px; }
.fm-conclusion { border: 1px solid var(--fm-border); border-radius: 9px; padding: 7px 9px; display: flex; flex-direction: column; gap: 5px; }
.fm-conclusion-text { font-size: 12.5px; line-height: 1.6; }
.fm-conclusion-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11px; color: var(--fm-muted); }
.fm-conclusion-meta .fm-btn { margin-left: auto; }
.fm-md {
  border: 1px solid var(--fm-border);
  border-radius: 10px;
  background: var(--fm-surface);
  padding: 12px 14px;
  max-height: 60vh;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.fm-md-h { font-weight: 700; line-height: 1.45; }
.fm-md-h1 { font-size: 15px; }
.fm-md-h2 { font-size: 13.5px; }
.fm-md-h3 { font-size: 12.5px; }
.fm-md-h4 { font-size: 12px; color: var(--fm-muted); }
.fm-md-p { font-size: 12.5px; line-height: 1.75; }
.fm-md-list { margin: 0; padding-left: 20px; font-size: 12.5px; line-height: 1.7; }
.fm-md-quote { border-left: 2px solid var(--fm-brand-line); padding-left: 9px; color: var(--fm-muted); font-size: 12px; line-height: 1.65; }
.fm-md-cite { color: var(--fm-brand); font-size: 11px; background: var(--fm-brand-weak); border-radius: 4px; padding: 0 4px; }
.fm-md-code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11.5px; background: var(--fm-surface-2); border-radius: 4px; padding: 0 4px; }
.fm-md-hr { border: none; border-top: 1px dashed var(--fm-border); width: 100%; margin: 4px 0; }
.fm-md-table-wrap { overflow-x: auto; }
.fm-md-table { border-collapse: collapse; font-size: 11.5px; min-width: 100%; }
.fm-md-table th, .fm-md-table td { border: 1px solid var(--fm-border); padding: 4px 7px; text-align: left; vertical-align: top; }
.fm-md-table th { background: var(--fm-surface-2); font-weight: 600; }
.fm-citations { display: flex; flex-direction: column; gap: 4px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-citation { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; font-size: 11.5px; }
.fm-citation-code { color: var(--fm-brand); font-weight: 700; }
.fm-citation-title { min-width: 0; }
.fm-citation-quote { color: var(--fm-muted); font-style: normal; flex-basis: 100%; padding-left: 30px; }
.fm-link { color: var(--fm-brand); text-decoration: none; font-size: 11px; }
.fm-link:hover { text-decoration: underline; }
.fm-coverage { display: flex; flex-direction: column; gap: 3px; }
.fm-coverage-row { display: flex; align-items: center; gap: 7px; font-size: 11.5px; }
.fm-context-stack { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.fm-context-stack .fm-context { margin-bottom: 0; }
.fm-context-research { border-style: solid; }
.fm-card-note { display: flex; flex-direction: column; gap: 2px; border-top: 1px dashed var(--fm-border); padding-top: 7px; }
.fm-card-note-text { font-size: 11.5px; line-height: 1.6; color: var(--fm-text); }
.fm-research .fm-section-head { align-items: flex-start; }
.fm-research .fm-section-actions { flex-wrap: wrap; justify-content: flex-end; }

/* ---------- 文案（0.5.0 共写） ---------- */
.fm-stage.fm-script { max-width: 1460px; }
.fm-script-bar-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.fm-script-empty-outline { border: 1px dashed var(--fm-border); border-radius: 12px; background: var(--fm-surface); padding: 10px; }
.fm-script-layout { display: grid; grid-template-columns: minmax(0, 1fr) 420px; gap: 16px; align-items: start; }
.fm-script-main { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.fm-script-side {
  position: sticky; top: 46px; align-self: start;
  display: flex; flex-direction: column; gap: 12px;
  max-height: calc(100vh - 190px); min-height: 0;
}

.fm-script-outline {
  border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface);
  padding: 11px 12px; display: flex; flex-direction: column; gap: 8px;
}
.fm-script-outline-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.fm-script-outline-titles h2 { margin: 0; font-size: 13.5px; }
.fm-script-outline-titles .fm-section-hint { margin: 2px 0 0; }
.fm-script-outline-tools { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
.fm-script-thesis {
  margin: 0; font-size: 12px; line-height: 1.7; color: var(--fm-text);
  background: var(--fm-brand-weak); border-radius: 7px; padding: 6px 9px;
}
.fm-script-outline-reply { margin: 0; font-size: 11.5px; line-height: 1.65; color: var(--fm-muted); }
.fm-script-outline-reply strong { color: var(--fm-text); }
.fm-script-outline-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.fm-script-chip {
  border: 1px solid var(--fm-border); background: var(--fm-bg); color: var(--fm-muted);
  border-radius: 999px; padding: 3px 9px; font-size: 11.5px; cursor: pointer;
  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.fm-script-chip:hover { color: var(--fm-text); border-color: var(--fm-border-strong); }
.fm-script-chip.is-active { border-color: var(--fm-brand); color: var(--fm-brand); background: var(--fm-brand-weak); }
.fm-script-outline-foot {
  display: flex; justify-content: space-between; gap: 8px; align-items: center;
  border-top: 1px dashed var(--fm-border); padding-top: 6px; font-size: 11.5px;
}
.fm-script-error { color: var(--fm-error); font-size: 11px; }

.fm-script-section {
  border: 1px solid var(--fm-border); border-radius: 12px; background: var(--fm-surface);
  padding: 12px; display: flex; flex-direction: column; gap: 8px; scroll-margin-top: 70px;
}
.fm-script-section.is-active { border-color: var(--fm-brand-line); box-shadow: 0 0 0 2px var(--fm-brand-weak); }
.fm-script-section-head { display: flex; gap: 8px; align-items: flex-start; }
.fm-script-section-no {
  font-size: 11px; font-weight: 700; color: var(--fm-brand);
  background: var(--fm-brand-weak); border-radius: 6px; padding: 3px 5px; margin-top: 3px;
}
.fm-script-section-titles { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.fm-script-title-input {
  border: none; background: transparent; font-size: 14.5px; font-weight: 650;
  color: var(--fm-text); padding: 2px 0; width: 100%;
}
.fm-script-title-input:focus { outline: none; border-bottom: 1px solid var(--fm-brand); }
.fm-script-section-meta { display: flex; gap: 8px; align-items: center; font-size: 11px; color: var(--fm-muted); flex-wrap: wrap; }
.fm-script-count { font-variant-numeric: tabular-nums; color: var(--fm-brand); }
.fm-script-count.is-plain { color: var(--fm-muted); }
.fm-script-brief { margin: 0; font-size: 12px; line-height: 1.65; color: var(--fm-muted); }
.fm-script-points { display: flex; flex-wrap: wrap; gap: 5px; }
.fm-script-point { font-size: 11px; border: 1px dashed var(--fm-border); border-radius: 6px; padding: 2px 6px; color: var(--fm-text); }
.fm-script-evidence { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; font-size: 11px; }
.fm-script-input {
  width: 100%; resize: vertical; min-height: 190px; border: 1px solid var(--fm-border);
  border-radius: 9px; background: var(--fm-bg); color: var(--fm-text); padding: 10px 12px;
  font-size: 13.5px; line-height: 1.85; font-family: inherit;
}
.fm-script-input:focus { outline: none; border-color: var(--fm-brand); box-shadow: 0 0 0 2px var(--fm-brand-weak); }
.fm-script-section-foot { display: flex; gap: 6px; align-items: center; justify-content: flex-end; flex-wrap: wrap; }
.fm-script-section-foot .fm-hint { margin-right: auto; font-size: 11px; }
.fm-script-selection-bar {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  background: var(--fm-brand-weak); border: 1px solid var(--fm-brand-line);
  border-radius: 8px; padding: 4px 8px; font-size: 11px; color: var(--fm-brand);
}
.fm-script-add-row { display: flex; justify-content: flex-start; }

.fm-script-card {
  border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface);
  padding: 10px; display: flex; flex-direction: column; gap: 8px; min-height: 0;
}
.fm-script-card-head { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; }
.fm-script-card-titles h3 { margin: 0; font-size: 13px; }
.fm-script-card-titles .fm-hint { font-size: 11px; display: block; margin-top: 2px; max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-script-card-tools { display: flex; gap: 2px; }
.fm-script-card.is-collapsed { flex: 0 0 auto; padding-bottom: 8px; }
.fm-script-card.is-collapsed > :not(.fm-script-card-head) { display: none !important; }
.fm-script-context.is-collapsed, .fm-script-chat.is-collapsed { min-height: 0; }
.fm-script-running-other {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  border: 1px dashed var(--fm-brand-line); background: var(--fm-brand-weak);
  border-radius: 7px; padding: 4px 8px; font-size: 11px; color: var(--fm-brand);
}
.fm-script-context { flex: 0 1 38%; min-height: 150px; }
.fm-script-refs { overflow: auto; display: flex; flex-direction: column; gap: 7px; padding-right: 2px; }
.fm-script-ref { border: 1px solid var(--fm-border); border-radius: 8px; padding: 7px 8px; background: var(--fm-bg); display: flex; flex-direction: column; gap: 4px; }
.fm-script-ref-head { display: flex; gap: 5px; align-items: center; flex-wrap: wrap; font-size: 10.5px; }
.fm-script-ref-kind { border-radius: 4px; padding: 1px 5px; background: var(--fm-brand-weak); color: var(--fm-brand); font-weight: 600; }
.fm-script-ref-kind.is-material { color: var(--fm-warn); background: color-mix(in srgb, var(--fm-warn) 12%, transparent); }
.fm-script-ref-kind.is-draft { color: var(--fm-success); background: color-mix(in srgb, var(--fm-success) 12%, transparent); }
.fm-script-ref-code { color: var(--fm-muted); font-variant-numeric: tabular-nums; }
.fm-script-ref-warn { color: var(--fm-warn); }
.fm-script-ref-title { margin: 0; font-size: 12px; font-weight: 600; line-height: 1.5; }
.fm-script-ref-snippet {
  margin: 0; font-size: 11.5px; line-height: 1.6; color: var(--fm-muted);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.fm-script-ref-snippet.is-open { display: block; max-height: 190px; overflow: auto; white-space: pre-wrap; }
.fm-script-ref-actions { display: flex; gap: 4px; justify-content: flex-end; flex-wrap: wrap; }
.fm-script-ref-filters { display: flex; gap: 4px; align-items: center; flex-wrap: wrap; font-size: 11px; }
.fm-script-ref-filters .fm-hint { margin-left: auto; }
.fm-script-filter {
  border: 1px solid transparent; background: transparent; color: var(--fm-muted);
  border-radius: 999px; padding: 2px 7px; font-size: 10.5px; cursor: pointer;
}
.fm-script-filter.is-active { border-color: var(--fm-brand-line); color: var(--fm-brand); background: var(--fm-brand-weak); }
.fm-script-ref-empty { padding: 8px 2px; }
.fm-script-search { display: flex; gap: 4px; align-items: center; }
.fm-script-search .fm-input { flex: 1; min-width: 0; font-size: 11.5px; padding: 4px 7px; }

.fm-script-chat { flex: 1 1 62%; min-height: 0; }
.fm-script-assistant-model { display: flex; gap: 5px; align-items: center; flex-wrap: wrap; }
.fm-script-model-select { max-width: 200px; font-size: 11.5px; padding: 3px 6px; }
.fm-script-effort-select { max-width: 110px; font-size: 11.5px; padding: 3px 6px; }
.fm-script-quickbar { display: flex; gap: 5px; align-items: center; flex-wrap: wrap; }
.fm-script-auto {
  display: inline-flex; align-items: center; gap: 5px; border: 1px solid var(--fm-border);
  background: transparent; color: var(--fm-muted); border-radius: 999px; padding: 3px 8px;
  font-size: 10.5px; cursor: pointer;
}
.fm-script-auto.is-active { color: var(--fm-brand); border-color: var(--fm-brand-line); background: var(--fm-brand-weak); }
.fm-script-auto-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--fm-idle); }
.fm-script-auto.is-active .fm-script-auto-dot { background: var(--fm-brand); }
.fm-script-auto:disabled { opacity: 0.5; cursor: not-allowed; }
.fm-script-webstatus {
  display: flex; gap: 6px; align-items: center; flex-wrap: wrap;
  font-size: 10.5px; color: var(--fm-brand); background: var(--fm-brand-weak);
  border-radius: 6px; padding: 3px 7px;
}
.fm-script-webstatus.is-done { color: var(--fm-muted); background: var(--fm-hover); }
.fm-script-webrefs { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }
.fm-script-webref {
  font-size: 10.5px; color: var(--fm-brand); text-decoration: none;
  border: 1px solid var(--fm-brand-line); border-radius: 999px; padding: 1px 7px;
  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.fm-script-webref:hover { background: var(--fm-brand-weak); }
.fm-script-quicktips { display: flex; gap: 4px; flex-wrap: wrap; }
.fm-script-quicktip {
  border: 1px dashed var(--fm-border); background: transparent; color: var(--fm-muted);
  border-radius: 999px; padding: 2px 8px; font-size: 10.5px; cursor: pointer;
}
.fm-script-quicktip:hover { color: var(--fm-text); border-color: var(--fm-border-strong); }
.fm-script-messages {
  flex: 1; min-height: 170px; overflow: auto; display: flex; flex-direction: column; gap: 10px;
  padding: 6px 2px; border-top: 1px dashed var(--fm-border); border-bottom: 1px dashed var(--fm-border);
}
.fm-script-chat-empty { padding: 10px 2px; }
.fm-script-msg { display: flex; flex-direction: column; gap: 5px; font-size: 12px; line-height: 1.7; }
.fm-script-messages > .is-streaming { order: -1; }
.fm-script-msg.is-user { align-self: flex-end; background: var(--fm-brand-weak); border-radius: 9px; padding: 6px 9px; max-width: 92%; }
.fm-script-msg-role { display: flex; gap: 6px; align-items: center; font-size: 10.5px; color: var(--fm-muted); font-weight: 600; }
.fm-script-msg-role .fm-hint { font-weight: 400; }
.fm-script-msg-text { margin: 0; white-space: pre-wrap; }
.fm-script-msg-body { min-width: 0; }
.fm-script-msg-body .fm-md-p { font-size: 12px; line-height: 1.75; }
.fm-script-msg-body .fm-md-h { font-size: 12.5px; margin-top: 7px; }
.fm-script-msg-body .fm-md-list { font-size: 12px; line-height: 1.7; }
.fm-script-msg-refs { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; }
.fm-script-msg-actions { display: flex; gap: 4px; justify-content: flex-end; flex-wrap: wrap; }
.fm-script-msg-usage { font-size: 10px; color: var(--fm-muted); text-align: right; }
.fm-script-thinking { display: flex; gap: 6px; align-items: center; color: var(--fm-muted); font-size: 11.5px; }
.fm-cot { border: 1px solid var(--fm-border); border-radius: 7px; background: var(--fm-bg); padding: 5px 7px; font-size: 11px; }
.fm-cot summary { cursor: pointer; display: flex; gap: 6px; align-items: center; color: var(--fm-muted); font-weight: 600; font-size: 10.5px; flex-wrap: wrap; }
.fm-cot-note { font-size: 10px; color: var(--fm-muted); opacity: 0.8; margin-top: 3px; }
.fm-cot-text {
  margin: 5px 0 0; white-space: pre-wrap; font-family: inherit; font-size: 11px;
  line-height: 1.65; color: var(--fm-muted); max-height: 220px; overflow: auto;
}
.fm-cot.is-live { border-color: var(--fm-brand-line); }
.fm-script-chat-input { display: flex; gap: 6px; align-items: flex-end; }
.fm-script-chat-input .fm-textarea { flex: 1; font-size: 12px; }

.fm-script-outline-editor { display: flex; flex-direction: column; gap: 10px; }
.fm-script-outline-rows { display: flex; flex-direction: column; gap: 8px; max-height: 52vh; overflow: auto; padding-right: 3px; }
.fm-script-outline-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 6px; background: var(--fm-bg); }
.fm-script-outline-row-head { display: flex; gap: 5px; align-items: center; flex-wrap: wrap; }
.fm-script-outline-no { font-size: 10.5px; color: var(--fm-muted); }
.fm-script-outline-title { flex: 1; min-width: 160px; font-weight: 600; }
.fm-script-outline-row-foot { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.fm-script-outline-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.fm-script-outline-refine { display: flex; flex-direction: column; gap: 6px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }

.fm-script-orphan { border: 1px dashed var(--fm-border); border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 6px; font-size: 11.5px; }
.fm-script-orphan p { margin: 0; color: var(--fm-muted); white-space: pre-wrap; max-height: 120px; overflow: auto; }
.fm-script-orphan-actions { display: flex; gap: 5px; justify-content: flex-end; }
.fm-script-legacy summary { cursor: pointer; font-size: 12px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.fm-script-legacy-part { border-top: 1px dashed var(--fm-border); padding: 6px 0; font-size: 11.5px; }
.fm-script-legacy-part p { margin: 3px 0; color: var(--fm-muted); }

/* ---------- 大纲阶段（0.7.0） ---------- */
.fm-outline-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.fm-outline-top-titles h2 { margin: 0; }
.fm-outline-top-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.fm-outline-layout { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 16px; align-items: start; }
.fm-outline-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.fm-outline-aside {
  position: sticky; top: 46px; align-self: start;
  display: flex; flex-direction: column; gap: 12px;
  max-height: calc(100vh - 190px); min-height: 0; overflow-y: auto; padding-right: 2px;
}
.fm-outline-base .fm-textarea { min-height: 54px; }
.fm-outline-sections { display: flex; flex-direction: column; gap: 10px; }
.fm-outline-sec { border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface); }
.fm-outline-sec-head { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; padding: 8px 10px; }
.fm-outline-sec-no {
  font-size: 10.5px; font-weight: 700; color: var(--fm-brand);
  background: var(--fm-brand-weak); border-radius: 5px; padding: 2px 5px;
}
.fm-outline-sec-title { flex: 1; min-width: 160px; font-weight: 650; }
.fm-outline-sec-body { padding: 0 10px 10px; display: flex; flex-direction: column; gap: 7px; }
.fm-outline-sec-foot { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11px; }
.fm-outline-sec-foot .fm-tag { margin-left: auto; }
.fm-outline-points { display: flex; flex-direction: column; gap: 5px; }
.fm-outline-point-tags { display: flex; gap: 5px; flex-wrap: wrap; }
.fm-outline-point-tag {
  display: inline-flex; align-items: center; gap: 1px;
  border: 1px dashed var(--fm-border); border-radius: 6px;
  padding: 1px 2px 1px 7px; font-size: 11px; color: var(--fm-text);
}
.fm-outline-point-tag .fm-icon-btn { width: 18px; height: 18px; }
.fm-outline-point-add { display: flex; gap: 5px; }
.fm-outline-point-add .fm-input { flex: 1; min-width: 0; }
.fm-outline-ref-chips { display: flex; gap: 4px; flex-wrap: wrap; }
.fm-outline-add-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-outline-empty { padding: 6px; }
.fm-outline-ai .fm-textarea { margin: 4px 0 6px; }
.fm-outline-ai-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 6px 0; }
.fm-outline-ref-add { display: flex; gap: 5px; }
.fm-outline-ref-add .fm-input { flex: 1; min-width: 0; }
.fm-outline-ref-draft {
  border: 1px dashed var(--fm-brand-line); background: var(--fm-brand-weak);
  border-radius: 8px; padding: 8px; margin-top: 8px;
  display: flex; flex-direction: column; gap: 4px;
}
.fm-outline-ref-draft strong { font-size: 12px; }
.fm-outline-ref-draft p { margin: 0; }
.fm-outline-ref-draft-text {
  font-size: 11px; line-height: 1.6; color: var(--fm-muted);
  max-height: 110px; overflow: auto; white-space: pre-wrap;
}
.fm-outline-ref-draft-actions { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
.fm-outline-ref-manual { display: flex; flex-direction: column; gap: 5px; margin-top: 8px; }
.fm-outline-ref-manual-actions { display: flex; justify-content: flex-end; }
.fm-outline-ref-list { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; max-height: 340px; overflow-y: auto; }
.fm-outline-ref-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 6px 8px; background: var(--fm-bg); }
.fm-outline-ref-row.is-open { border-color: var(--fm-brand-line); }
.fm-outline-ref-row-head { display: flex; align-items: center; gap: 5px; }
.fm-outline-ref-code { font-size: 10.5px; font-weight: 700; color: var(--fm-brand); flex: none; }
.fm-outline-ref-row-title { flex: 1; min-width: 0; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-outline-ref-row-body { display: flex; flex-direction: column; gap: 5px; margin-top: 6px; }
.fm-outline-ref-url { margin: 2px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ---------- 文案 v2：大纲导航 + 单节写作（0.7.0） ---------- */
.fm-script-layout-v2 {
  grid-template-columns: 216px minmax(0, 1fr) 380px;
  grid-template-areas: 'nav main side';
}
.fm-script-layout-v2 .fm-script-nav { grid-area: nav; }
.fm-script-layout-v2 .fm-script-main { grid-area: main; }
.fm-script-layout-v2 .fm-script-side { grid-area: side; }
.fm-script-nav {
  position: sticky; top: 46px; align-self: start;
  display: flex; flex-direction: column; overflow: hidden;
  border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface);
  max-height: calc(100vh - 200px); min-height: 0;
}
.fm-script-nav-head {
  padding: 10px 11px; border-bottom: 1px solid var(--fm-border);
  display: flex; flex-direction: column; gap: 2px;
}
.fm-script-nav-head strong { font-size: 12.5px; }
.fm-script-nav-list { flex: 1; overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 3px; }
.fm-script-nav-item {
  display: flex; align-items: flex-start; gap: 6px; width: 100%; text-align: left;
  border: 1px solid transparent; border-left: 2px solid transparent;
  border-radius: 7px; background: transparent; color: var(--fm-text);
  padding: 6px 6px; cursor: pointer;
}
.fm-script-nav-item:hover { background: var(--fm-hover); }
.fm-script-nav-item.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); border-left-color: var(--fm-brand); }
.fm-script-nav-no { font-size: 10px; font-weight: 700; color: var(--fm-muted); padding-top: 2px; flex: none; }
.fm-script-nav-item.is-active .fm-script-nav-no { color: var(--fm-brand); }
.fm-script-nav-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.fm-script-nav-title { font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-script-nav-meta { display: flex; align-items: center; gap: 4px; font-size: 10px; color: var(--fm-muted); flex-wrap: wrap; }
.fm-script-nav-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--fm-muted); flex: none; }
.fm-script-nav-item.is-done .fm-script-nav-dot { background: var(--fm-brand); }
.fm-script-nav-item.is-doing .fm-script-nav-dot { background: var(--fm-warn); }
.fm-script-nav-item.is-cut { opacity: 0.5; }
.fm-script-nav-chars { margin-left: auto; font-variant-numeric: tabular-nums; white-space: nowrap; }
.fm-script-nav-chars.is-done { color: var(--fm-brand); }
.fm-script-nav-foot { padding: 8px; border-top: 1px solid var(--fm-border); display: flex; flex-direction: column; gap: 4px; }
.fm-script-write-nav { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.fm-script-context-foot { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; margin: 6px 0 0; }

@media (max-width: 1440px) {
  .fm-script-layout-v2 { grid-template-columns: 196px minmax(0, 1fr) 350px; }
  .fm-outline-layout { grid-template-columns: minmax(0, 1fr) 340px; }
}
@media (max-width: 1240px) {
  .fm-script-layout { grid-template-columns: minmax(0, 1fr) 360px; }
  .fm-script-layout-v2 {
    grid-template-columns: 200px minmax(0, 1fr);
    grid-template-areas: 'nav main' 'side side';
  }
  .fm-script-layout-v2 .fm-script-side {
    position: static; max-height: none;
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start;
  }
  .fm-script-nav { position: static; max-height: 420px; }
  .fm-outline-layout { grid-template-columns: minmax(0, 1fr); }
  .fm-outline-aside { position: static; max-height: none; overflow: visible; }
}
@media (max-width: 1080px) {
  .fm-script-layout { grid-template-columns: 1fr; }
  .fm-script-side { position: static; max-height: none; }
  .fm-script-layout-v2 { grid-template-columns: 1fr; grid-template-areas: 'nav' 'main' 'side'; }
  .fm-script-layout-v2 .fm-script-side { grid-template-columns: 1fr; }
  .fm-script-context { max-height: 46vh; }
  .fm-script-chat { min-height: 460px; max-height: 70vh; }
}

/* ---------- 配音阶段（0.6.0） ---------- */
.fm-voice-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface); flex-wrap: wrap; }
.fm-voice-bar-stat, .fm-voice-bar-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-voice-bar-actions .fm-input-narrow { width: 68px; }
.fm-voice-meta { display: flex; align-items: flex-end; gap: 12px; flex-wrap: wrap; }
.fm-voice-meta .fm-field { min-width: 130px; }
.fm-voice-layout { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(340px, 0.9fr); gap: 16px; align-items: start; }
.fm-voice-script, .fm-voice-timing { min-width: 0; border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 12px 14px; }
.fm-voice-panel-head { margin-bottom: 6px; }
.fm-voice-script-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; background: var(--fm-surface-2); }
.fm-voice-script-row.is-missing { border-style: dashed; }
.fm-voice-script-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.fm-voice-script-head strong { font-size: 14.5px; }
.fm-voice-script-text { white-space: pre-wrap; word-break: break-word; color: var(--fm-text); font-size: 16px; line-height: 1.95; letter-spacing: 0.01em; }
.fm-voice-mode { display: flex; gap: 4px; }
.fm-voice-timing { display: flex; flex-direction: column; gap: 10px; }
/* 录音上传/播放放在分节列表下面：先看稿、先对时，再拖录音。 */
.fm-voice-timing > .fm-voice-drop { order: 3; margin: 6px 0 0; }
.fm-voice-timing > .fm-voice-unassigned { order: 4; }
.fm-voice-drop { border: 1px dashed var(--fm-border); border-radius: 9px; padding: 10px; background: var(--fm-surface-2); }
.fm-voice-drop.is-dragging { border-color: var(--fm-brand); background: var(--fm-brand-weak); }
.fm-voice-audio { display: flex; flex-direction: column; gap: 8px; }
.fm-voice-audio-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-voice-audio-player { width: 100%; height: 34px; }
.fm-voice-audio-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-voice-audio-actions label.fm-btn, .fm-voice-file-btn { cursor: pointer; }
.fm-voice-audio-actions input[type=file], .fm-voice-file-btn input[type=file] { display: none; }
.fm-voice-segments-hint { display: flex; align-items: center; gap: 8px; color: var(--fm-muted); }
.fm-voice-rows { display: flex; flex-direction: column; gap: 8px; }
.fm-voice-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 8px 10px; background: var(--fm-surface); }
.fm-voice-row.is-missing { border-style: dashed; }
.fm-voice-row-title { display: flex; align-items: center; gap: 8px; min-width: 0; }
.fm-voice-row-title strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-voice-row-no { color: var(--fm-muted); font-variant-numeric: tabular-nums; }
.fm-voice-row-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 4px 0; }
.fm-voice-row-meta .is-over { color: var(--fm-warn); }
.fm-voice-row-inputs { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-voice-time { width: 92px; }
.fm-voice-time-read { min-width: 92px; color: var(--fm-muted); font-variant-numeric: tabular-nums; }
.fm-voice-seconds { width: 74px; }
.fm-voice-dash { color: var(--fm-muted); }
.fm-voice-row-actions { display: flex; align-items: center; gap: 4px; }
.fm-voice-file-btn { display: inline-flex; align-items: center; gap: 5px; max-width: 210px; padding: 5px 8px; border: 1px solid var(--fm-border); border-radius: 6px; background: var(--fm-surface-2); color: var(--fm-text); }
.fm-voice-file-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }
.fm-voice-row-time { display: none; }
.fm-voice-unassigned { margin-top: 10px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-voice-unassigned-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 6px 0; }

/* ---------- 分镜阶段（0.6.0） ---------- */
.fm-storyboard { gap: 10px; }
.fm-board-header { display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 10px; }
.fm-board-header-stats, .fm-board-header-actions, .fm-board-filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-board-filters { padding-top: 4px; border-top: 1px solid var(--fm-border); }
.fm-board-banner { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 7px 10px; border: 1px solid var(--fm-border); border-radius: 8px; background: var(--fm-surface-2); color: var(--fm-muted); }
.fm-board-progress { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 8px 10px; border: 1px solid var(--fm-brand-line); border-radius: 8px; background: var(--fm-brand-weak); }
.fm-board-progress-bar { flex: 1; min-width: 120px; height: 6px; border-radius: 999px; background: var(--fm-border); overflow: hidden; }
.fm-board-progress-bar span { display: block; height: 100%; background: var(--fm-brand); transition: width 0.25s ease; }
.fm-storyboard-layout { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(340px, 0.85fr); gap: 14px; align-items: start; min-height: 0; }
.fm-storyboard-list { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.fm-storyboard-detail-pane { position: sticky; top: -14px; min-width: 0; }
.fm-board-section { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 10px; }
.fm-board-section-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.fm-board-section-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.fm-board-section-actions { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.fm-board-section-plan { margin: 6px 0; color: var(--fm-muted); font-size: 12px; line-height: 1.6; }
.fm-board-section-warnings { display: flex; gap: 6px; flex-wrap: wrap; margin: 4px 0; }
.fm-board-data-chips { display: flex; gap: 6px; flex-wrap: wrap; margin: 4px 0; }
.fm-coverage { position: relative; height: 7px; border-radius: 999px; background: var(--fm-border); overflow: hidden; margin: 8px 0; }
.fm-coverage-seg { position: absolute; top: 0; bottom: 0; min-width: 2px; background: var(--fm-brand); opacity: 0.85; cursor: pointer; }
.fm-coverage-seg.is-data { background: var(--fm-success); }
.fm-coverage-seg.is-broll { background: var(--fm-idle); }
.fm-coverage-seg.is-icon { background: var(--fm-warn); }
.fm-coverage-seg.is-document { background: var(--fm-brand); }
.fm-coverage-seg.is-diagram { background: var(--fm-muted); }
.fm-coverage-seg.is-portrait { background: var(--fm-success); opacity: 0.55; }
.fm-coverage-seg.is-transition { background: var(--fm-border-strong); }
.fm-board-feedback { display: grid; gap: 6px; border: 1px dashed var(--fm-border); border-radius: 8px; padding: 8px; margin: 6px 0; background: var(--fm-surface-2); }
.fm-board-section-empty { padding: 10px 2px; color: var(--fm-muted); }
.fm-shot-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 7px 9px; margin-top: 6px; background: var(--fm-surface-2); cursor: pointer; }
.fm-shot-row:hover { border-color: var(--fm-border-strong); }
.fm-shot-row.is-active { border-color: var(--fm-brand); box-shadow: 0 0 0 1px var(--fm-brand-line) inset; background: var(--fm-surface); }
.fm-shot-row-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-shot-row-no { color: var(--fm-muted); font-variant-numeric: tabular-nums; }
.fm-shot-row-time { color: var(--fm-muted); font-variant-numeric: tabular-nums; font-size: 12px; }
.fm-shot-row-warn { display: inline-flex; align-items: center; gap: 2px; color: var(--fm-warn); font-size: 11px; }
.fm-shot-row-status { margin-left: auto; color: var(--fm-muted); font-size: 11px; }
.fm-shot-row-narration { margin-top: 4px; font-size: 12.5px; line-height: 1.6; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.fm-shot-row-screen { margin-top: 2px; color: var(--fm-muted); font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-tag-kind.is-data { background: color-mix(in srgb, var(--fm-success) 14%, transparent); color: var(--fm-text); border: 1px solid color-mix(in srgb, var(--fm-success) 35%, transparent); }
.fm-tag-kind.is-document { background: var(--fm-brand-weak); border: 1px solid var(--fm-brand-line); color: var(--fm-text); }
.fm-tag-kind.is-icon { background: color-mix(in srgb, var(--fm-warn) 14%, transparent); border: 1px solid color-mix(in srgb, var(--fm-warn) 35%, transparent); color: var(--fm-text); }
.fm-tag-data { background: color-mix(in srgb, var(--fm-success) 12%, transparent); border: 1px solid color-mix(in srgb, var(--fm-success) 30%, transparent); color: var(--fm-text); }
.fm-tag-ok { background: color-mix(in srgb, var(--fm-success) 12%, transparent); border: 1px solid color-mix(in srgb, var(--fm-success) 35%, transparent); color: var(--fm-text); }
.fm-shot-detail { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 10px; display: flex; flex-direction: column; gap: 8px; max-height: calc(100vh - 220px); overflow: auto; }
.fm-shot-detail-head { display: flex; flex-direction: column; gap: 6px; }
.fm-shot-detail-title, .fm-shot-detail-times, .fm-shot-detail-selects { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-shot-detail-times .fm-shot-time { width: 86px; }
.fm-shot-detail-times .fm-shot-status { width: 100px; }
.fm-shot-detail-selects .fm-select { flex: 1; min-width: 110px; }
.fm-shot-warnings { display: flex; flex-direction: column; gap: 4px; max-height: 140px; overflow: auto; }
.fm-shot-warning { display: flex; align-items: flex-start; gap: 5px; color: var(--fm-muted); font-size: 11.5px; line-height: 1.5; }
.fm-shot-warning.is-high { color: var(--fm-warn); }
.fm-shot-tabs { display: flex; gap: 4px; border-top: 1px solid var(--fm-border); border-bottom: 1px solid var(--fm-border); padding: 6px 0; }
.fm-shot-tab-body { display: flex; flex-direction: column; gap: 8px; }
.fm-shot-copy-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-num-editor, .fm-chart-editor { display: flex; flex-direction: column; gap: 6px; }
.fm-num-row { display: grid; grid-template-columns: 1.2fr 0.6fr 0.6fr 0.8fr 1.1fr 0.6fr auto; gap: 4px; align-items: center; }
.fm-chart-data-row { display: grid; grid-template-columns: 1.2fr 0.6fr 1.1fr 0.7fr auto; gap: 4px; align-items: center; }
.fm-chart-fields { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.fm-chart-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-chart-preview { border: 1px solid var(--fm-border); border-radius: 8px; padding: 8px; background: var(--fm-surface-2); display: flex; flex-direction: column; gap: 5px; }
.fm-chart-preview.is-empty { color: var(--fm-muted); font-size: 12px; border-style: dashed; }
.fm-chart-title { color: var(--fm-muted); font-size: 11.5px; }
.fm-chart-stat-label { color: var(--fm-muted); font-size: 11.5px; }
.fm-chart-stat-value { font-size: 22px; letter-spacing: -0.01em; }
.fm-chart-stat-meta { color: var(--fm-muted); font-size: 11px; }
.fm-chart-bar-row { display: grid; grid-template-columns: 1fr 2fr auto; gap: 6px; align-items: center; font-size: 11.5px; }
.fm-chart-bar-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-chart-bar-track { height: 8px; border-radius: 999px; background: var(--fm-border); overflow: hidden; }
.fm-chart-bar { display: block; height: 100%; background: var(--fm-brand); }
.fm-chart-bar.is-increase { background: var(--fm-success); }
.fm-chart-bar.is-decrease { background: var(--fm-error); }
.fm-chart-bar.is-total { background: var(--fm-brand); }
.fm-chart-bar-value { color: var(--fm-muted); white-space: nowrap; }
.fm-chart-line { width: 100%; height: 100px; }
.fm-chart-line polyline { stroke: var(--fm-brand); stroke-width: 2; }
.fm-chart-axis { display: flex; justify-content: space-between; color: var(--fm-muted); font-size: 10.5px; }
.fm-chart-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.fm-chart-table td { border-top: 1px solid var(--fm-border); padding: 3px 4px; }
.fm-board-orphans { border-style: dashed; }
.fm-board-help { border: 1px solid var(--fm-brand-line); border-radius: 10px; background: var(--fm-surface); padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.fm-board-help-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.fm-board-help-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.fm-board-help-grid ul { margin: 6px 0 0; padding-left: 16px; color: var(--fm-muted); font-size: 12px; line-height: 1.6; }

@media (max-width: 1180px) {
  .fm-voice-layout { grid-template-columns: minmax(0, 1fr); }
  .fm-storyboard-layout { grid-template-columns: minmax(0, 1fr); }
  .fm-storyboard-detail-pane { position: static; }
  .fm-shot-detail { max-height: none; }
}
@media (max-width: 900px) {
  .fm-num-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fm-chart-data-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fm-chart-fields { grid-template-columns: 1fr; }
}

/* 工作区视觉层：不改变节点顺序或交互。 */
.fm-root {
  --fm-gutter: clamp(14px, 1.6vw, 24px);
  --fm-shadow: 0 2px 8px color-mix(in srgb, var(--fm-text) 5%, transparent);
  --fm-canvas: color-mix(in srgb, var(--fm-brand) 3%, var(--fm-bg));
}
.fm-header { flex-wrap: wrap; padding: 12px var(--fm-gutter); background: linear-gradient(105deg, var(--fm-canvas), var(--fm-surface) 50%); }
.fm-brand-title { font-size: 16px; }
.fm-header-right, .fm-stage-actions { flex-wrap: wrap; }
.fm-list { width: clamp(254px, 21%, 318px); }
.fm-list-head { padding: 12px; gap: 10px; }
.fm-search { height: 34px; }
.fm-search:focus-within { border-color: var(--fm-brand); box-shadow: 0 0 0 2px var(--fm-brand-weak); }
.fm-row { padding: 11px 10px; margin-bottom: 4px; color: var(--fm-text); }
.fm-detail-head, .fm-rail, .fm-stage-bar { padding-inline: var(--fm-gutter); }
.fm-detail-head { background: var(--fm-surface); }
.fm-episode-no { padding: 2px 7px; border-radius: 5px; background: var(--fm-brand-weak); color: var(--fm-brand); }
.fm-stage-scroll, .fm-board, .fm-schedule { padding-inline: var(--fm-gutter); background: var(--fm-canvas); }
.fm-stage { margin-inline: auto; gap: 18px; }
.fm-section-title, .fm-board-col-name { font-size: 14px; }
.fm-card, .fm-plan, .fm-ai, .fm-board-col, .fm-calendar { border-radius: 12px; box-shadow: var(--fm-shadow); }
.fm-card { padding: 13px; }
.fm-card-title { color: var(--fm-text); }
.fm-board-card { padding: 11px 12px; color: var(--fm-text); }
.fm-board-col-head { padding-block: 12px; }
.fm-calendar { flex: none; }
.fm-cal-item { color: var(--fm-text); }
.fm-cal-cell.is-today .fm-cal-date span { background: var(--fm-brand-weak); border-radius: 4px; padding-inline: 5px; }
.fm-root :is(button, a):focus-visible { outline: 2px solid var(--fm-brand); outline-offset: 1px; }

@media (max-width: 1180px) {
  .fm-detail { flex-direction: column; overflow-y: auto; }
  .fm-detail > .fm-detail-main { flex: none; min-height: 75%; }
  .fm-aside { width: auto; overflow: visible; border-left: none; border-top: 1px solid var(--fm-border); display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 12px; align-items: start; }
  .fm-aside .fm-card { margin: 0; }
  .fm-list { width: 286px; }
  .fm-brand-sub { white-space: normal; }
}
@media (max-width: 900px) {
  .fm-header { flex-wrap: wrap; row-gap: 8px; }
  .fm-header-right { margin-left: 0; }
  .fm-split { flex-direction: column; min-height: 0; }
  .fm-list { width: auto; border-right: none; border-bottom: 1px solid var(--fm-border); max-height: 38vh; }
  .fm-detail { flex-direction: column; min-height: 0; }
  .fm-detail-main { min-height: 0; }
  .fm-board { grid-template-columns: repeat(2, minmax(180px, 1fr)); }
  .fm-metrics { grid-template-columns: repeat(3, minmax(90px, 1fr)); }
  .fm-shot-body, .fm-shot-meta, .fm-form-grid { grid-template-columns: 1fr; }
  .fm-table-wrap { overflow-x: auto; }
}
@media (max-width: 480px) {
  .fm-board { grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; }
  .fm-board-col-body { max-height: 48vh; }
}
`
