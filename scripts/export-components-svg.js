#!/usr/bin/env node
// Universal layered SVG component exporter (42+ components) for Canva, Figma, Adobe (Illustrator/XD), Penpot, Sketch, and Affinity.
// Usage: node scripts/export-components-svg.js --brand "#014D40" --font "Inter" --out plans/<project>/components-svg
'use strict';
const fs = require('fs');
const path = require('path');
const { buildTokens } = require('./export-tokens.js');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function buildUniversalSvgComponents(themeCfg = {}, mode = 'light') {
  const tokens = buildTokens(themeCfg);
  const T = mode === 'dark' ? tokens.dark : tokens.light;
  const f = esc(themeCfg.font || 'Inter');
  const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n  ${body}\n</svg>\n`;
  const txt = (x, y, s, sz = 14, col = T['text/primary'], wt = 400, extra = '') =>
    `<text x="${x}" y="${y}" font-family="${f}, sans-serif" font-size="${sz}" font-weight="${wt}" fill="${col}" ${extra}>${esc(s)}</text>`;
  const box = (x, y, w, h, r, fill, stroke) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}/>`;
  const btn = (bg, fg, label, stroke) => wrap(342, 48, box(0.5, 0.5, 341, 47, 12, bg, stroke) + txt(171, 29, label, 15, fg, 600, 'text-anchor="middle"'));

  return {
    // Buttons & Auth
    'button-primary.svg': btn(T['accent/primary'], T['text/on-accent'], 'Continue'),
    'button-secondary.svg': btn(T['accent/soft'], T['accent/text'], 'Secondary'),
    'button-outline.svg': btn(T['bg/card'], T['text/primary'], 'Cancel', T['border/default']),
    'button-destructive.svg': btn(T['status/error-soft'], T['status/error'], 'Delete'),
    'social-button.svg': wrap(164, 48, box(0.5, 0.5, 163, 47, 12, T['bg/card'], T['border/default']) + `<circle cx="48" cy="24" r="9" fill="${T['accent/primary']}"/>` + txt(94, 29, 'Google', 15, T['text/primary'], 600, 'text-anchor="middle"')),

    // Forms & Selection Controls
    'textfield.svg': wrap(342, 74, txt(0, 14, 'Email', 13, T['text/primary'], 600) + box(0.5, 24.5, 341, 48, 12, T['bg/card'], T['border/default']) + txt(16, 53, 'you@example.com', 15, T['text/secondary'])),
    'select-field.svg': wrap(342, 74, txt(0, 14, 'Category', 13, T['text/primary'], 600) + box(0.5, 24.5, 341, 48, 12, T['bg/card'], T['border/default']) + txt(16, 53, 'Select an option', 15, T['text/primary']) + `<path d="M312 45l6 6 6-6" fill="none" stroke="${T['text/secondary']}" stroke-width="1.8" stroke-linecap="round"/>`),
    'text-area.svg': wrap(342, 138, txt(0, 14, 'Notes', 13, T['text/primary'], 600) + box(0.5, 24.5, 341, 112, 12, T['bg/card'], T['border/default']) + txt(16, 48, 'Add details here...', 14, T['text/secondary'])),
    'search-bar.svg': wrap(342, 48, box(0.5, 0.5, 341, 47, 12, T['bg/card'], T['border/default']) + `<circle cx="24" cy="24" r="6" fill="none" stroke="${T['text/secondary']}" stroke-width="1.8"/><path d="M28.5 28.5L33 33" stroke="${T['text/secondary']}" stroke-width="1.8" stroke-linecap="round"/>` + txt(44, 29, 'Search...', 15, T['text/secondary'])),
    'checkbox-checked.svg': wrap(150, 32, box(2, 6, 20, 20, 6, T['accent/primary']) + `<path d="M7 16l3.5 3.5L17 12" fill="none" stroke="${T['text/on-accent']}" stroke-width="2" stroke-linecap="round"/>` + txt(32, 21, 'Selected', 15)),
    'toggle-on.svg': wrap(150, 36, box(0, 4, 48, 28, 14, T['accent/primary']) + `<circle cx="34" cy="18" r="11" fill="${T['text/on-accent']}"/>` + txt(60, 23, 'Enabled', 15)),
    'radio-selected.svg': wrap(150, 32, `<circle cx="12" cy="16" r="9" fill="${T['bg/card']}" stroke="${T['accent/primary']}" stroke-width="2"/><circle cx="12" cy="16" r="5" fill="${T['accent/primary']}"/>` + txt(32, 21, 'Choice', 15)),
    'chip-selected.svg': wrap(104, 36, box(0, 0, 104, 36, 18, T['accent/soft']) + txt(52, 23, 'Selected', 13, T['accent/text'], 600, 'text-anchor="middle"')),
    'segmented-control.svg': wrap(342, 44, box(0, 0, 342, 44, 12, T['bg/subtle']) + box(4, 4, 110, 36, 8, T['bg/card']) + txt(59, 27, 'Day', 13, T['text/primary'], 600, 'text-anchor="middle"') + txt(171, 27, 'Week', 13, T['text/secondary'], 600, 'text-anchor="middle"') + txt(283, 27, 'Month', 13, T['text/secondary'], 600, 'text-anchor="middle"')),
    'tabs.svg': wrap(342, 48, box(0.5, 0.5, 341, 47, 0, T['bg/card'], T['border/default']) + txt(57, 29, 'Overview', 14, T['accent/text'], 600, 'text-anchor="middle"') + box(0, 45, 114, 3, 0, T['accent/primary']) + txt(171, 29, 'Details', 14, T['text/secondary'], 600, 'text-anchor="middle"') + txt(285, 29, 'History', 14, T['text/secondary'], 600, 'text-anchor="middle"')),
    'accordion.svg': wrap(342, 92, box(0.5, 0.5, 341, 91, 12, T['bg/card'], T['border/default']) + txt(16, 30, 'How does this work?', 15, T['text/primary'], 600) + txt(16, 60, 'Clear answer with helpful details.', 13, T['text/secondary'])),
    'stepper.svg': wrap(136, 48, box(0.5, 0.5, 135, 47, 12, T['bg/card'], T['border/default']) + box(4, 4, 40, 40, 8, T['bg/subtle']) + txt(24, 30, '−', 18, T['text/primary'], 600, 'text-anchor="middle"') + txt(68, 30, '1', 16, T['text/primary'], 600, 'text-anchor="middle"') + box(92, 4, 40, 40, 8, T['accent/primary']) + txt(112, 30, '+', 18, T['text/on-accent'], 600, 'text-anchor="middle"')),
    'otp-input.svg': wrap(342, 56, [0, 1, 2, 3, 4, 5].map(i => box(i * 58 + 0.5, 0.5, 48, 55, 12, T['bg/card'], T['border/default']) + txt(i * 58 + 24, 35, i < 3 ? String(i + 4) : '•', 20, i < 3 ? T['text/primary'] : T['text/tertiary'], 700, 'text-anchor="middle"')).join('')),
    'file-upload-dropzone.svg': wrap(342, 120, `<rect x="1" y="1" width="340" height="118" rx="16" fill="${T['bg/card']}" stroke="${T['border/default']}" stroke-dasharray="6 4"/>` + `<circle cx="171" cy="40" r="20" fill="${T['accent/soft']}"/>` + txt(171, 80, 'Tap to upload file', 15, T['text/primary'], 600, 'text-anchor="middle"') + txt(171, 100, 'PNG, JPG or PDF up to 10 MB', 12, T['text/secondary'], 400, 'text-anchor="middle"')),
    'filter-bar.svg': wrap(342, 40, `<circle cx="18" cy="20" r="17.5" fill="${T['bg/card']}" stroke="${T['border/default']}"/>` + box(44, 2, 68, 36, 18, T['accent/soft']) + txt(78, 25, 'All', 13, T['accent/text'], 600, 'text-anchor="middle"') + box(120, 2, 82, 36, 18, T['bg/card'], T['border/default']) + txt(161, 25, 'Active', 13, T['text/primary'], 600, 'text-anchor="middle"')),

    // Navigation & Feedback
    'top-bar.svg': wrap(390, 64, box(0.5, 0.5, 389, 63, 0, T['bg/app'], T['border/default']) + box(16, 10, 44, 44, 12, T['bg/card'], T['border/default']) + `<path d="M41 26l-6 6 6 6" fill="none" stroke="${T['text/primary']}" stroke-width="1.8" stroke-linecap="round"/>` + txt(74, 38, 'Screen title', 18, T['text/primary'], 700)),
    'tab-bar.svg': wrap(390, 80, box(0.5, 0.5, 389, 79, 0, T['bg/card'], T['border/default']) + ['Home', 'Search', 'Saved', 'Profile'].map((l, i) => (i === 0 ? box(8 + i * 94, 10, 90, 56, 12, T['accent/soft']) : '') + txt(53 + i * 94, 48, l, 12, i === 0 ? T['accent/text'] : T['text/secondary'], 600, 'text-anchor="middle"')).join('')),
    'breadcrumb-bar.svg': wrap(220, 28, txt(0, 19, '←  Orders  ›  ', 13, T['text/secondary'], 600) + txt(96, 19, 'Order #1042', 13, T['text/primary'], 600)),
    'pagination.svg': wrap(420, 48, txt(0, 29, 'Showing 1–20 of 120', 13, T['text/secondary']) + box(300, 6, 36, 36, 8, T['bg/card'], T['border/default']) + txt(318, 29, '‹', 16, T['text/primary'], 600, 'text-anchor="middle"') + txt(358, 29, '1 / 6', 13, T['text/primary'], 600, 'text-anchor="middle"') + box(384, 6, 36, 36, 8, T['bg/card'], T['border/default']) + txt(402, 29, '›', 16, T['text/primary'], 600, 'text-anchor="middle"')),
    'status-pill.svg': wrap(96, 28, box(0, 0, 96, 28, 14, T['accent/soft']) + txt(48, 18, 'Active', 12, T['accent/text'], 600, 'text-anchor="middle"')),
    'notification-badge.svg': wrap(32, 24, box(0, 0, 32, 24, 12, T['accent/primary']) + txt(16, 16, '3', 12, T['text/on-accent'], 600, 'text-anchor="middle"')),
    'dialog.svg': wrap(342, 176, box(0.5, 0.5, 341, 175, 24, T['bg/elevated'], T['border/default']) + txt(24, 42, 'Delete this item?', 18, T['text/primary'], 700) + txt(24, 72, 'This cannot be undone.', 14, T['text/secondary']) + box(24, 108, 140, 44, 12, T['bg/card'], T['border/default']) + txt(94, 135, 'Cancel', 14, T['text/primary'], 600, 'text-anchor="middle"') + box(178, 108, 140, 44, 12, T['status/error-soft']) + txt(248, 135, 'Delete', 14, T['status/error'], 600, 'text-anchor="middle"')),
    'sheet.svg': wrap(390, 190, box(0, 0, 390, 190, 28, T['bg/elevated'], T['border/default']) + box(175, 12, 40, 4, 2, T['border/default']) + txt(24, 52, 'Sheet title', 18, T['text/primary'], 700) + txt(24, 80, 'Short supporting line.', 14, T['text/secondary']) + box(24, 118, 342, 48, 12, T['accent/primary']) + txt(195, 147, 'Done', 15, T['text/on-accent'], 600, 'text-anchor="middle"')),
    'toast.svg': wrap(358, 56, box(0.5, 0.5, 357, 55, 12, T['bg/elevated'], T['border/default']) + `<circle cx="28" cy="28" r="10" fill="${T['status/success-soft']}"/>` + txt(48, 33, 'Saved successfully', 14, T['text/primary'], 600)),
    'banner.svg': wrap(358, 60, box(0.5, 0.5, 357, 59, 12, T['status/warning-soft'], T['border/default']) + txt(16, 35, 'You are offline. Changes are not saved yet.', 13, T['status/warning'], 600)),
    'empty-state.svg': wrap(342, 220, `<circle cx="171" cy="52" r="36" fill="${T['accent/soft']}"/>` + txt(171, 116, 'Nothing here yet', 18, T['text/primary'], 700, 'text-anchor="middle"') + txt(171, 142, 'Say what to do next.', 14, T['text/secondary'], 400, 'text-anchor="middle"') + box(24, 162, 294, 46, 12, T['accent/primary']) + txt(171, 190, 'Add first item', 14, T['text/on-accent'], 600, 'text-anchor="middle"')),
    'empty-card.svg': wrap(342, 110, box(0.5, 0.5, 341, 109, 16, T['bg/card'], T['border/default']) + txt(171, 46, 'No items yet', 15, T['text/primary'], 600, 'text-anchor="middle"') + txt(171, 70, 'Items you add will show up here.', 13, T['text/secondary'], 400, 'text-anchor="middle"')),
    'confirmation-bar.svg': wrap(390, 80, box(0.5, 0.5, 389, 79, 0, T['bg/card'], T['border/default']) + box(24, 16, 165, 48, 12, T['bg/card'], T['border/default']) + txt(106, 45, 'Cancel', 14, T['text/primary'], 600, 'text-anchor="middle"') + box(201, 16, 165, 48, 12, T['accent/primary']) + txt(283, 45, 'Confirm', 14, T['text/on-accent'], 600, 'text-anchor="middle"')),

    // Domain, Data & Social
    'avatar.svg': wrap(48, 48, `<circle cx="24" cy="24" r="24" fill="${T['accent/soft']}"/>` + txt(24, 29, 'AL', 16, T['accent/text'], 600, 'text-anchor="middle"')),
    'stat-card.svg': wrap(280, 108, box(0.5, 0.5, 279, 107, 16, T['bg/card'], T['border/default']) + txt(16, 28, 'Total Active', 12, T['text/secondary']) + txt(16, 64, '1,240', 28, T['text/primary'], 700) + txt(16, 90, '+8% this month', 12, T['accent/text'], 600)),
    'metric-tile.svg': wrap(165, 92, box(0.5, 0.5, 164, 91, 16, T['bg/card'], T['border/default']) + txt(14, 26, 'Streak', 12, T['text/secondary']) + txt(14, 54, '14 days', 20, T['text/primary'], 700) + txt(14, 76, '+3 vs last wk', 12, T['status/success'], 600)),
    'progress-tracker.svg': wrap(342, 74, box(0.5, 0.5, 341, 73, 16, T['bg/card'], T['border/default']) + txt(16, 28, 'Profile setup', 15, T['text/primary'], 600) + txt(326, 28, '75%', 13, T['accent/text'], 600, 'text-anchor="end"') + box(16, 46, 310, 8, 4, T['bg/subtle']) + box(16, 46, 232, 8, 4, T['accent/primary'])),
    'list-row.svg': wrap(342, 72, box(0.5, 0.5, 341, 71, 16, T['bg/card'], T['border/default']) + box(12, 12, 48, 48, 12, T['accent/soft']) + txt(72, 32, 'Item title', 15, T['text/primary'], 600) + txt(72, 52, 'One line of detail', 13, T['text/secondary'])),
    'product-card.svg': wrap(165, 210, box(0.5, 0.5, 164, 209, 16, T['bg/card'], T['border/default']) + box(12, 12, 141, 112, 12, T['accent/soft']) + txt(12, 146, 'Product name', 14, T['text/primary'], 600) + txt(12, 184, '$24.00', 16, T['text/primary'], 700) + box(117, 162, 36, 36, 8, T['accent/primary']) + txt(135, 185, '+', 18, T['text/on-accent'], 600, 'text-anchor="middle"')),
    'cart-item.svg': wrap(342, 84, box(0.5, 0.5, 341, 83, 16, T['bg/card'], T['border/default']) + box(12, 14, 56, 56, 12, T['accent/soft']) + txt(80, 32, 'Artisan Matcha', 15, T['text/primary'], 600) + txt(80, 50, '250g · Tin', 12, T['text/secondary']) + txt(80, 68, '$24.00', 13, T['text/primary'], 600) + box(256, 24, 74, 36, 8, T['bg/subtle']) + txt(293, 47, '−  1  +', 13, T['text/primary'], 600, 'text-anchor="middle"')),
    'order-summary.svg': wrap(342, 132, box(0.5, 0.5, 341, 131, 16, T['bg/card'], T['border/default']) + txt(16, 32, 'Subtotal', 13, T['text/secondary']) + txt(326, 32, '$48.00', 13, T['text/primary'], 600, 'text-anchor="end"') + txt(16, 58, 'Delivery', 13, T['text/secondary']) + txt(326, 58, '$4.00', 13, T['text/primary'], 600, 'text-anchor="end"') + box(16, 74, 310, 1, 0, T['border/default']) + txt(16, 108, 'Total', 15, T['text/primary'], 600) + txt(326, 108, '$52.00', 18, T['text/primary'], 700, 'text-anchor="end"')),
    'payment-method-card.svg': wrap(342, 72, box(1, 1, 340, 70, 16, T['accent/soft'], T['accent/primary']) + txt(18, 32, 'Visa ending in 4242', 14, T['text/primary'], 600) + txt(18, 52, 'Expires 08/28', 12, T['text/secondary']) + `<circle cx="314" cy="36" r="9" fill="${T['accent/primary']}"/>`),
    'promo-code-bar.svg': wrap(342, 52, box(0.5, 0.5, 341, 51, 12, T['bg/card'], T['border/default']) + txt(16, 31, 'Enter promo code', 13, T['text/secondary']) + box(256, 6, 80, 40, 10, T['accent/soft']) + txt(296, 31, 'Apply', 13, T['accent/text'], 600, 'text-anchor="middle"')),
    'chat-bubble.svg': wrap(260, 68, box(0, 0, 260, 68, 16, T['accent/primary']) + txt(14, 28, 'Your order is ready for pickup.', 14, T['text/on-accent']) + txt(14, 52, '10:24 AM', 11, T['text/on-accent'], 400, 'opacity="0.8"')),
    'chat-composer.svg': wrap(390, 58, box(0.5, 0.5, 389, 57, 0, T['bg/card'], T['border/default']) + `<circle cx="32" cy="29" r="18" fill="${T['bg/subtle']}"/>` + box(60, 9, 272, 40, 20, T['bg/app'], T['border/default']) + txt(76, 34, 'Write a message...', 13, T['text/secondary']) + `<circle cx="358" cy="29" r="18" fill="${T['accent/primary']}"/>`),
    'conversation-row.svg': wrap(342, 72, box(0.5, 0.5, 341, 71, 16, T['bg/card'], T['border/default']) + `<circle cx="34" cy="36" r="20" fill="${T['accent/soft']}"/>` + txt(66, 30, 'Maya Lin', 15, T['text/primary'], 600) + txt(66, 50, 'Sounds good, see you at 5!', 13, T['text/secondary']) + box(300, 36, 26, 20, 10, T['accent/primary']) + txt(313, 50, '2', 11, T['text/on-accent'], 600, 'text-anchor="middle"')),
    'rating-row.svg': wrap(180, 28, [0, 1, 2, 3, 4].map(i => `<circle cx="${10 + i * 20}" cy="14" r="6" fill="${i < 4 ? T['status/warning'] : T['border/default']}"/>`).join('') + txt(112, 19, '4.8 (128)', 13, T['text/primary'], 600)),
    'notification-row.svg': wrap(342, 72, box(0.5, 0.5, 341, 71, 16, T['bg/card'], T['border/default']) + `<circle cx="34" cy="36" r="20" fill="${T['accent/soft']}"/>` + txt(66, 30, 'Order shipped', 14, T['text/primary'], 600) + txt(66, 50, 'Arriving tomorrow by 6 PM', 13, T['text/secondary']) + `<circle cx="324" cy="36" r="4" fill="${T['accent/primary']}"/>`),
    'booking-slot.svg': wrap(108, 60, box(1, 1, 106, 58, 12, T['accent/soft'], T['accent/primary']) + txt(54, 27, '10:30 AM', 13, T['accent/text'], 600, 'text-anchor="middle"') + txt(54, 45, '30 min', 11, T['accent/text'], 400, 'text-anchor="middle"')),
    'social-post-card.svg': wrap(342, 260, box(0.5, 0.5, 341, 259, 16, T['bg/card'], T['border/default']) + `<circle cx="32" cy="32" r="16" fill="${T['accent/soft']}"/>` + txt(58, 30, 'Alex Lee', 13, T['text/primary'], 600) + txt(58, 45, '15m ago', 11, T['text/tertiary']) + box(16, 60, 310, 140, 12, T['accent/soft']) + txt(16, 224, 'Morning routine complete.', 13, T['text/primary']) + txt(16, 246, '♥ 42   Share', 12, T['text/secondary'])),
    'comment-row.svg': wrap(342, 68, box(0.5, 0.5, 341, 67, 12, T['bg/card'], T['border/default']) + `<circle cx="28" cy="28" r="16" fill="${T['accent/soft']}"/>` + txt(54, 26, 'Maya Lin · 5m', 13, T['text/primary'], 600) + txt(54, 46, 'Looks super clean and easy to follow.', 12, T['text/secondary'])),
    'media-player-bar.svg': wrap(342, 78, box(0.5, 0.5, 341, 77, 16, T['bg/card'], T['border/default']) + box(12, 12, 44, 44, 8, T['accent/soft']) + txt(68, 30, 'Focus Session', 14, T['text/primary'], 600) + txt(68, 48, 'Daily Mix · 12:40', 12, T['text/secondary']) + `<circle cx="310" cy="34" r="18" fill="${T['accent/primary']}"/>` + box(12, 64, 318, 4, 2, T['bg/subtle']) + box(12, 64, 145, 4, 2, T['accent/primary'])),
    'timeline-step.svg': wrap(342, 52, `<circle cx="24" cy="26" r="12" fill="${T['status/success']}"/>` + txt(48, 24, 'Order confirmed', 14, T['text/primary'], 600) + txt(48, 42, '10:15 AM', 12, T['text/tertiary'])),
    'date-strip.svg': wrap(342, 72, box(0.5, 0.5, 341, 71, 16, T['bg/card'], T['border/default']) + ['M 14', 'T 15', 'W 16', 'T 17', 'F 18', 'S 19', 'S 20'].map((d, i) => (i === 2 ? box(10 + i * 46, 8, 40, 56, 12, T['accent/primary']) : '') + txt(30 + i * 46, 41, d, 12, i === 2 ? T['text/on-accent'] : T['text/primary'], 600, 'text-anchor="middle"')).join('')),
    'wallet-balance-card.svg': wrap(342, 132, box(0, 0, 342, 132, 24, T['accent/primary']) + txt(20, 34, 'Available balance', 13, T['text/on-accent']) + txt(20, 78, '$4,820.50', 32, T['text/on-accent'], 800) + txt(20, 108, '+$320.00 this week', 12, T['text/on-accent'])),
    'transaction-row.svg': wrap(342, 68, box(0.5, 0.5, 341, 67, 16, T['bg/card'], T['border/default']) + box(12, 14, 40, 40, 10, T['accent/soft']) + txt(64, 30, 'Coffee Roasters', 14, T['text/primary'], 600) + txt(64, 48, 'Dining · Today', 12, T['text/secondary']) + txt(328, 40, '-$6.50', 15, T['text/primary'], 700, 'text-anchor="end"')),
    'map-location-card.svg': wrap(342, 72, box(0.5, 0.5, 341, 71, 16, T['bg/card'], T['border/default']) + box(12, 14, 44, 44, 12, T['accent/soft']) + txt(68, 32, 'Central Station', 15, T['text/primary'], 600) + txt(68, 52, '240 Market St · 0.4 km', 13, T['text/secondary'])),
    'kanban-task-card.svg': wrap(280, 120, box(0.5, 0.5, 279, 119, 16, T['bg/card'], T['border/default']) + box(14, 14, 84, 24, 12, T['accent/soft']) + txt(56, 30, 'In Progress', 11, T['accent/text'], 600, 'text-anchor="middle"') + txt(14, 62, 'Finalize checkout flow', 15, T['text/primary'], 600) + txt(14, 96, 'Due Fri', 12, T['text/secondary']) + `<circle cx="250" cy="92" r="14" fill="${T['accent/soft']}"/>`),
    'pricing-card.svg': wrap(300, 196, box(1, 1, 298, 194, 24, T['accent/soft'], T['accent/primary']) + txt(20, 38, 'Pro Plan', 20, T['text/primary'], 700) + txt(20, 76, '$29 / month', 28, T['accent/text'], 700) + txt(20, 106, 'Everything for growing teams.', 13, T['text/secondary']) + box(20, 128, 260, 46, 12, T['accent/primary']) + txt(150, 156, 'Upgrade to Pro', 14, T['text/on-accent'], 600, 'text-anchor="middle"')),
    'quick-action-grid.svg': wrap(342, 76, ['Send', 'Add', 'Scan', 'More'].map((l, i) => box(i * 88 + 0.5, 0.5, 78, 75, 12, T['bg/card'], T['border/default']) + `<circle cx="${i * 88 + 39}" cy="28" r="12" fill="${T['accent/soft']}"/>` + txt(i * 88 + 39, 60, l, 12, T['text/primary'], 600, 'text-anchor="middle"')).join(''))
  };
}

function exportSvgComponents(themeCfg = {}, outDir = 'components-svg', options = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const map = buildUniversalSvgComponents(themeCfg, options.mode || 'light');
  const files = [];
  for (const [name, svg] of Object.entries(map)) {
    const p = path.join(outDir, name);
    fs.writeFileSync(p, svg);
    files.push(p);
  }
  if (options.bothModes) {
    const darkDir = path.join(outDir, 'dark');
    fs.mkdirSync(darkDir, { recursive: true });
    for (const [name, svg] of Object.entries(buildUniversalSvgComponents(themeCfg, 'dark'))) {
      const p = path.join(darkDir, name);
      fs.writeFileSync(p, svg);
      files.push(p);
    }
  }
  return files;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const get = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
  try {
    const brand = get('--brand') || '#014D40';
    const font = get('--font') || 'Inter';
    const outDir = get('--out') || 'components-svg';
    const files = exportSvgComponents({ brand, font }, outDir);
    console.log(`Wrote ${files.length} universal SVG components to ${outDir}`);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { buildUniversalSvgComponents, exportSvgComponents };
