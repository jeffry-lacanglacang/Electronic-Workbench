/* =========================================================================
 * Electronic Workbench — Components & Semiconductors Library
 * =========================================================================
 * Loaded via <script src="components.js"></script> before solver.js and
 * the main app script so it works seamlessly on GitHub Pages, local HTTP
 * servers, and file:// without CORS or a build step.
 *
 * HOW TO DELETE A COMPONENT:
 *   Remove its entry from CATALOG below. Saved JSON projects referencing
 *   a removed type are safely filtered out on import.
 *
 * HOW TO ADD A COMPONENT:
 *   1. Add a new key to CATALOG using one of COMPONENT_CATEGORIES' IDs.
 *   2. Define `terminals` on the 20px grid (multiples of 20).
 *   3. Reuse a simulation `simType` supported by solver.js, plus optional
 *      `icon` (SVG string for the palette) and `draw(ctx, comp, h)` function.
 * ========================================================================= */

function _drawSeg7(ctx, comp, h, mode) {
    const segs = (h.simState && h.simState.segments) ? h.simState.segments : {};
    const onColor = comp.color || (mode === 'CA' ? '#22c55e' : '#ef4444');
    const offColor = h.isDark ? '#1e293b' : '#cbd5e1';

    // Side & bottom leads
    _drawLead(ctx, -60, -60, -40, -60);
    _drawLead(ctx, -60, -20, -40, -20);
    _drawLead(ctx, -60, 20,  -40, 20);
    _drawLead(ctx, -60, 60,  -40, 60);
    _drawLead(ctx, 60,  -60,  40, -60);
    _drawLead(ctx, 60,  -20,  40, -20);
    _drawLead(ctx, 60,  20,   40, 20);
    _drawLead(ctx, 60,  60,   40, 60);
    _drawLead(ctx, 0,   80,   0,  70);

    // Module housing
    ctx.fillStyle = h.isDark ? '#0b0f19' : '#0f172a';
    ctx.strokeStyle = h.strokeMain;
    h.roundRectPath(ctx, -40, -70, 80, 140, 6);
    ctx.fill(); ctx.stroke();

    // Inner bevel window
    ctx.fillStyle = '#070a10';
    h.roundRectPath(ctx, -31, -56, 62, 108, 4);
    ctx.fill();

    // Helper for individual lit/unlit segment bar
    const drawH = (key, y) => {
        const b = Math.max(0, Math.min(1, segs[key] || 0));
        ctx.save();
        if (b > 0.05) { ctx.shadowColor = onColor; ctx.shadowBlur = 10 * b; }
        ctx.fillStyle = b > 0.05 ? onColor : offColor;
        ctx.globalAlpha = b > 0.05 ? (0.35 + 0.65 * b) : 0.45;
        ctx.beginPath();
        ctx.moveTo(-16, y); ctx.lineTo(-12, y - 4); ctx.lineTo(10, y - 4);
        ctx.lineTo(14, y); ctx.lineTo(10, y + 4); ctx.lineTo(-12, y + 4);
        ctx.closePath(); ctx.fill();
        ctx.restore();
    };
    const drawV = (key, x, y1, y2) => {
        const b = Math.max(0, Math.min(1, segs[key] || 0));
        ctx.save();
        if (b > 0.05) { ctx.shadowColor = onColor; ctx.shadowBlur = 10 * b; }
        ctx.fillStyle = b > 0.05 ? onColor : offColor;
        ctx.globalAlpha = b > 0.05 ? (0.35 + 0.65 * b) : 0.45;
        ctx.beginPath();
        ctx.moveTo(x, y1); ctx.lineTo(x + 4, y1 + 4); ctx.lineTo(x + 4, y2 - 4);
        ctx.lineTo(x, y2); ctx.lineTo(x - 4, y2 - 4); ctx.lineTo(x - 4, y1 + 4);
        ctx.closePath(); ctx.fill();
        ctx.restore();
    };

    // Classic 7-segment geometry (slightly offset left so DP fits on right)
    drawH('A', -40);
    drawH('G', -2);
    drawH('D', 36);
    drawV('F', -17, -39, -3);
    drawV('B', 15,  -39, -3);
    drawV('E', -17, -1,  35);
    drawV('C', 15,  -1,  35);

    // Decimal point
    const bdp = Math.max(0, Math.min(1, segs['DP'] || 0));
    ctx.save();
    if (bdp > 0.05) { ctx.shadowColor = onColor; ctx.shadowBlur = 9 * bdp; }
    ctx.fillStyle = bdp > 0.05 ? onColor : offColor;
    ctx.globalAlpha = bdp > 0.05 ? (0.35 + 0.65 * bdp) : 0.45;
    ctx.beginPath(); ctx.arc(23, 36, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // CC / CA badge
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 7.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(mode === 'CA' ? 'CA (+)' : 'CC (−)', 0, 61);
}

const COMPONENT_CATEGORIES = [
    { id: 'sources',        name: 'Power Sources & Rails' },
    { id: 'passives',       name: 'Passives (R / C / L)' },
    { id: 'diodes',         name: 'Diodes & Optoelectronics' },
    { id: 'transistors',    name: 'Transistors & Thyristors' },
    { id: 'ics',            name: 'Op-Amps, Regs & Logic ICs' },
    { id: 'switches',       name: 'Switches & Relays' },
    { id: 'sensors_meters', name: 'Sensors, Loads & Meters' }
];

function _drawLead(ctx, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
}

function _drawZigResistor(ctx, yStart, yEnd, width = 7, peaks = 6) {
    const span = yEnd - yStart;
    const step = span / (peaks * 2);
    ctx.beginPath();
    ctx.moveTo(0, yStart);
    for (let i = 0; i < peaks * 2; i++) {
        const y = yStart + step * (i + 0.5);
        const x = (i % 2 === 0 ? -1 : 1) * width;
        ctx.lineTo(x, y);
    }
    ctx.lineTo(0, yEnd);
    ctx.stroke();
}

function _drawLedRays(ctx, ox, oy, active, color) {
    ctx.save();
    ctx.strokeStyle = active ? color : '#94a3b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ox, oy); ctx.lineTo(ox + 9, oy - 7);
    ctx.moveTo(ox + 5, oy - 7); ctx.lineTo(ox + 9, oy - 7); ctx.lineTo(ox + 8, oy - 3);
    ctx.moveTo(ox + 2, oy + 7); ctx.lineTo(ox + 11, oy);
    ctx.moveTo(ox + 7, oy); ctx.lineTo(ox + 11, oy); ctx.lineTo(ox + 10, oy + 4);
    ctx.stroke();
    ctx.restore();
}

function _formatEng(val, unit = '') {
    if (!Number.isFinite(val)) return `0${unit}`;
    const abs = Math.abs(val);
    if (abs === 0) return `0${unit}`;
    if (abs >= 1e6) return `${+(val / 1e6).toFixed(2)}M${unit}`;
    if (abs >= 1e3) return `${+(val / 1e3).toFixed(2)}k${unit}`;
    if (abs >= 1)   return `${+val.toFixed(2)}${unit}`;
    if (abs >= 1e-3) return `${+(val * 1e3).toFixed(2)}m${unit}`;
    if (abs >= 1e-6) return `${+(val * 1e6).toFixed(2)}µ${unit}`;
    if (abs >= 1e-9) return `${+(val * 1e9).toFixed(2)}n${unit}`;
    return `${+(val * 1e12).toFixed(1)}p${unit}`;
}

const CATALOG = {
    // =========================================================================
    // 1. POWER SOURCES & RAILS
    // =========================================================================
    'battery_dc': {
        cat: 'sources', name: 'DC Battery', defaultTag: 'B1', width: 60, height: 80,
        simType: 'vsource_dc', hasVoltage: true, defaultVoltage: 9,
        terminals: [
            { id: 'P', label: '+', x: 0, y: -40 },
            { id: 'N', label: '-', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v6M12 16v6M6 8h12M9 12h6M6 16h12"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -10);
            _drawLead(ctx, 0, 40, 0, 10);
            ctx.lineWidth = 2.2;
            _drawLead(ctx, -16, -10, 16, -10);
            _drawLead(ctx, -16, 4, 16, 4);
            ctx.lineWidth = 3.2;
            _drawLead(ctx, -8, -3, 8, -3);
            _drawLead(ctx, -8, 10, 8, 10);
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('+', 12, -20);
            ctx.fillStyle = h.isDark ? '#fbbf24' : '#b45309';
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.fillText(`${comp.voltage ?? 9}V`, -20, 0);
        }
    },
    'vcc_rail': {
        cat: 'sources', name: 'VCC Power Rail (+V)', defaultTag: 'VCC', width: 40, height: 40,
        simType: 'vrail', hasVoltage: true, defaultVoltage: 5,
        terminals: [{ id: 'OUT', label: 'V+', x: 0, y: 20 }],
        icon: `<svg class="w-6 h-6 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20V8M7 10l5-6 5 6"/></svg>`,
        draw(ctx, comp, h) {
            ctx.strokeStyle = '#ef4444';
            _drawLead(ctx, 0, 20, 0, -2);
            ctx.beginPath();
            ctx.moveTo(-12, -2); ctx.lineTo(12, -2);
            ctx.stroke();
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`+${comp.voltage ?? 5}V`, 0, -11);
        }
    },
    'ground': {
        cat: 'sources', name: 'Ground (GND 0V)', defaultTag: 'GND', width: 40, height: 40,
        simType: 'ground',
        terminals: [{ id: 'G', label: '0V', x: 0, y: -20 }],
        icon: `<svg class="w-6 h-6 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v9M5 12h14M8 16h8M10.5 20h3"/></svg>`,
        draw(ctx, comp, h) {
            ctx.strokeStyle = h.isDark ? '#38bdf8' : '#0284c7';
            _drawLead(ctx, 0, -20, 0, 0);
            _drawLead(ctx, -14, 0, 14, 0);
            _drawLead(ctx, -9, 6, 9, 6);
            _drawLead(ctx, -4, 12, 4, 12);
        }
    },
    'ac_source': {
        cat: 'sources', name: 'AC Sine Source', defaultTag: 'V1', width: 60, height: 80,
        simType: 'vsource_ac', hasVoltage: true, hasFreq: true, defaultVoltage: 12, defaultFreq: 2,
        terminals: [
            { id: 'P', label: '~', x: 0, y: -40 },
            { id: 'N', label: '~', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M7 12c1.5-4 3.5-4 5 0s3.5 4 5 0"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -18);
            _drawLead(ctx, 0, 40, 0, 18);
            ctx.fillStyle = h.isDark ? '#1e293b' : '#f8fafc';
            ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#f59e0b';
            ctx.beginPath();
            ctx.moveTo(-10, 0);
            ctx.bezierCurveTo(-5, -10, 0, -10, 0, 0);
            ctx.bezierCurveTo(0, 10, 5, 10, 10, 0);
            ctx.stroke();
        }
    },
    'clock_gen': {
        cat: 'sources', name: 'Clock / Square Wave', defaultTag: 'CLK', width: 60, height: 60,
        simType: 'clock', hasVoltage: true, hasFreq: true, defaultVoltage: 5, defaultFreq: 1,
        terminals: [{ id: 'OUT', label: 'CLK', x: 20, y: 0 }],
        icon: `<svg class="w-6 h-6 text-purple-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 16h4V8h5v8h5V8h4"/></svg>`,
        draw(ctx, comp, h) {
            const active = h.simState && h.simState.high;
            _drawLead(ctx, 16, 0, 20, 0);
            ctx.fillStyle = active ? 'rgba(168, 85, 247, 0.25)' : (h.isDark ? '#1e293b' : '#f1f5f9');
            ctx.strokeStyle = active ? '#a855f7' : h.strokeMain;
            h.roundRectPath(ctx, -20, -15, 36, 30, 5);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-13, 6); ctx.lineTo(-8, 6); ctx.lineTo(-8, -6); ctx.lineTo(-1, -6); ctx.lineTo(-1, 6); ctx.lineTo(5, 6); ctx.lineTo(5, -6); ctx.lineTo(10, -6);
            ctx.stroke();
        }
    },
    'current_source': {
        cat: 'sources', name: 'DC Current Source', defaultTag: 'I1', width: 60, height: 80,
        simType: 'isource', hasCurrent: true, defaultCurrent: 0.02,
        terminals: [
            { id: 'P', label: '+', x: 0, y: -40 },
            { id: 'N', label: '-', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-cyan-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 16V8m-3 3l3-3 3 3"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -18);
            _drawLead(ctx, 0, 40, 0, 18);
            ctx.fillStyle = h.isDark ? '#1e293b' : '#f8fafc';
            ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#06b6d4';
            _drawLead(ctx, 0, 10, 0, -10);
            ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(0, -10); ctx.lineTo(5, -4); ctx.stroke();
        }
    },

    // =========================================================================
    // 2. PASSIVES (R / C / L)
    // =========================================================================
    'resistor': {
        cat: 'passives', name: 'Resistor', defaultTag: 'R1', width: 40, height: 80,
        simType: 'resistor', hasResistance: true, defaultResistance: 1000,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4l-4 2 8 3-8 3 8 3-4 2v3"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -20);
            _drawZigResistor(ctx, -20, 20, 8, 5);
            _drawLead(ctx, 0, 20, 0, 40);
            ctx.fillStyle = h.isDark ? '#93c5fd' : '#1d4ed8';
            ctx.font = 'bold 8px "JetBrains Mono", monospace';
            ctx.textAlign = 'right';
            ctx.fillText(_formatEng(comp.resistance ?? 1000, 'Ω'), -11, 2);
        }
    },
    'potentiometer': {
        cat: 'passives', name: 'Potentiometer (Variable R)', defaultTag: 'RV1', width: 60, height: 80,
        simType: 'potentiometer', hasResistance: true, hasWiper: true, defaultResistance: 10000, defaultWiper: 0.5,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: 'W', label: 'W', x: 20, y: 0 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 2v4l-3 2 6 3-6 3 6 3-3 2v3M21 12h-8l2.5-2.5M13 12l2.5 2.5"/></svg>`,
        draw(ctx, comp, h) {
            const w = Math.max(0.05, Math.min(0.95, Number(comp.wiper ?? 0.5)));
            const wy = -20 + w * 40;
            _drawLead(ctx, 0, -40, 0, -20);
            _drawZigResistor(ctx, -20, 20, 7, 5);
            _drawLead(ctx, 0, 20, 0, 40);
            ctx.strokeStyle = '#38bdf8';
            ctx.beginPath();
            ctx.moveTo(20, 0); ctx.lineTo(14, 0); ctx.lineTo(14, wy); ctx.lineTo(7, wy);
            ctx.moveTo(11, wy - 3); ctx.lineTo(7, wy); ctx.lineTo(11, wy + 3);
            ctx.stroke();
        }
    },
    'capacitor': {
        cat: 'passives', name: 'Ceramic Capacitor', defaultTag: 'C1', width: 40, height: 80,
        simType: 'capacitor', hasCapacitance: true, defaultCapacitance: 1e-6,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-teal-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v8M5 10h14M5 14h14M12 14v8"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -5);
            _drawLead(ctx, 0, 40, 0, 5);
            ctx.lineWidth = 2.6;
            _drawLead(ctx, -14, -5, 14, -5);
            _drawLead(ctx, -14, 5, 14, 5);
            ctx.fillStyle = h.isDark ? '#5eead4' : '#0f766e';
            ctx.font = 'bold 8px "JetBrains Mono", monospace';
            ctx.textAlign = 'right';
            ctx.fillText(_formatEng(comp.capacitance ?? 1e-6, 'F'), -16, 2);
        }
    },
    'cap_electrolytic': {
        cat: 'passives', name: 'Electrolytic Cap (+)', defaultTag: 'C2', width: 40, height: 80,
        simType: 'capacitor', hasCapacitance: true, defaultCapacitance: 470e-6,
        terminals: [
            { id: '1', label: '+', x: 0, y: -40 },
            { id: '2', label: '-', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-teal-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v8M5 10h14M5 15c4-2 10-2 14 0M12 14v8M16 6v3M14.5 7.5h3"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -5);
            _drawLead(ctx, 0, 40, 0, 5);
            ctx.lineWidth = 2.4;
            _drawLead(ctx, -14, -5, 14, -5);
            ctx.beginPath();
            ctx.arc(0, 17, 18, -Math.PI * 0.72, -Math.PI * 0.28);
            ctx.stroke();
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('+', 11, -11);
        }
    },
    'inductor': {
        cat: 'passives', name: 'Inductor / Choke', defaultTag: 'L1', width: 40, height: 80,
        simType: 'inductor', hasInductance: true, defaultInductance: 0.01,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v3a3 3 0 010 6 3 3 0 010 6 3 3 0 010 6v-1"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -24);
            ctx.beginPath();
            for (let i = 0; i < 4; i++) {
                ctx.arc(0, -18 + i * 12, 6, -Math.PI / 2, Math.PI / 2, false);
            }
            ctx.stroke();
            _drawLead(ctx, 0, 24, 0, 40);
        }
    },
    'crystal': {
        cat: 'passives', name: 'Crystal Oscillator', defaultTag: 'Y1', width: 40, height: 80,
        simType: 'resistor', hasResistance: true, defaultResistance: 50,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v6M6 8h12M6 16h12M12 16v6"/><rect x="8" y="10" width="8" height="4"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -9);
            _drawLead(ctx, 0, 40, 0, 9);
            _drawLead(ctx, -12, -9, 12, -9);
            _drawLead(ctx, -12, 9, 12, 9);
            ctx.strokeRect(-8, -4, 16, 8);
        }
    },
    'fuse': {
        cat: 'passives', name: 'Fuse (Overcurrent)', defaultTag: 'F1', width: 40, height: 80,
        simType: 'fuse', hasMaxCurrent: true, defaultMaxCurrent: 1.0,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="5" width="10" height="14" rx="1"/><path d="M12 2v20"/></svg>`,
        draw(ctx, comp, h) {
            const blown = h.simState && h.simState.blown;
            _drawLead(ctx, 0, -40, 0, 40);
            ctx.fillStyle = blown ? 'rgba(239,68,68,0.2)' : (h.isDark ? '#1e293b' : '#ffffff');
            ctx.strokeStyle = blown ? '#ef4444' : h.strokeMain;
            ctx.fillRect(-7, -16, 14, 32);
            ctx.strokeRect(-7, -16, 14, 32);
            if (!blown) {
                ctx.beginPath();
                ctx.moveTo(0, -16); ctx.bezierCurveTo(5, -6, -5, 6, 0, 16);
                ctx.stroke();
            } else {
                ctx.strokeStyle = '#ef4444';
                ctx.beginPath();
                ctx.moveTo(-4, -4); ctx.lineTo(4, 4);
                ctx.moveTo(4, -4); ctx.lineTo(-4, 4);
                ctx.stroke();
            }
        }
    },

    // =========================================================================
    // 3. DIODES & OPTOELECTRONICS
    // =========================================================================
    'diode': {
        cat: 'diodes', name: 'Silicon Diode (1N4148)', defaultTag: 'D1', width: 40, height: 80,
        simType: 'diode', hasVf: true, defaultVf: 0.7,
        terminals: [
            { id: 'A', label: 'A', x: 0, y: -40 },
            { id: 'K', label: 'K', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v7M12 15v7M7 15h10M7 9h10l-5 6-5-6z"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -10);
            _drawLead(ctx, 0, 10, 0, 40);
            _drawLead(ctx, -11, 10, 11, 10);
            ctx.beginPath();
            ctx.moveTo(-11, -10); ctx.lineTo(11, -10); ctx.lineTo(0, 10);
            ctx.closePath();
            ctx.fill();
        }
    },
    'diode_schottky': {
        cat: 'diodes', name: 'Schottky Diode (0.3V)', defaultTag: 'D2', width: 40, height: 80,
        simType: 'diode', hasVf: true, defaultVf: 0.3,
        terminals: [
            { id: 'A', label: 'A', x: 0, y: -40 },
            { id: 'K', label: 'K', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v7M12 15v7M7 9h10l-5 6-5-6zM6 17v-2h12v-2"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -10);
            _drawLead(ctx, 0, 10, 0, 40);
            ctx.beginPath();
            ctx.moveTo(-11, 14); ctx.lineTo(-11, 10); ctx.lineTo(11, 10); ctx.lineTo(11, 6);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-11, -10); ctx.lineTo(11, -10); ctx.lineTo(0, 10);
            ctx.closePath(); ctx.fill();
        }
    },
    'diode_zener': {
        cat: 'diodes', name: 'Zener Diode (5.1V)', defaultTag: 'DZ1', width: 40, height: 80,
        simType: 'zener', hasVf: true, hasVz: true, defaultVf: 0.7, defaultVz: 5.1,
        terminals: [
            { id: 'A', label: 'A', x: 0, y: -40 },
            { id: 'K', label: 'K', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-pink-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v7M12 15v7M7 9h10l-5 6-5-6zM6 13l2 2h8l2 2"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -10);
            _drawLead(ctx, 0, 10, 0, 40);
            ctx.beginPath();
            ctx.moveTo(-13, 6); ctx.lineTo(-9, 10); ctx.lineTo(9, 10); ctx.lineTo(13, 14);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-11, -10); ctx.lineTo(11, -10); ctx.lineTo(0, 10);
            ctx.closePath(); ctx.fill();
        }
    },
    'led': {
        cat: 'diodes', name: 'LED (Light-Emitting)', defaultTag: 'LED1', width: 60, height: 80,
        simType: 'led', hasColor: true, defaultColor: '#ef4444', hasVf: true, defaultVf: 2.0,
        terminals: [
            { id: 'A', label: '+', x: 0, y: -40 },
            { id: 'K', label: '-', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2v7M10 15v7M5 15h10M5 9h10l-5 6-5-6zM17 7l3-3M18 12l3-3"/></svg>`,
        draw(ctx, comp, h) {
            const col = comp.color || '#ef4444';
            const brightness = h.simState ? Math.min(1, Math.max(0, h.simState.brightness || 0)) : 0;
            _drawLead(ctx, 0, -40, 0, -10);
            _drawLead(ctx, 0, 10, 0, 40);
            if (brightness > 0.05) {
                ctx.save();
                ctx.shadowColor = col;
                ctx.shadowBlur = 10 + brightness * 24;
                ctx.fillStyle = col;
                ctx.globalAlpha = 0.35 + brightness * 0.65;
                ctx.beginPath(); ctx.arc(0, 0, 14 + brightness * 4, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            }
            ctx.strokeStyle = brightness > 0.05 ? col : h.strokeMain;
            ctx.fillStyle = brightness > 0.05 ? col : (h.isDark ? '#334155' : '#94a3b8');
            _drawLead(ctx, -11, 10, 11, 10);
            ctx.beginPath();
            ctx.moveTo(-11, -10); ctx.lineTo(11, -10); ctx.lineTo(0, 10);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            _drawLedRays(ctx, 11, -2, brightness > 0.05, col);
        }
    },
    'ir_led': {
        cat: 'diodes', name: 'IR LED (Infrared)', defaultTag: 'IR1', width: 60, height: 80,
        simType: 'led', defaultColor: '#a855f7', hasVf: true, defaultVf: 1.2,
        terminals: [
            { id: 'A', label: '+', x: 0, y: -40 },
            { id: 'K', label: '-', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2v7M10 15v7M5 15h10M5 9h10l-5 6-5-6zM16 8l4-3M16 13l4-3"/></svg>`,
        draw(ctx, comp, h) {
            CATALOG['led'].draw(ctx, { ...comp, color: '#a855f7' }, h);
        }
    },
    'photodiode': {
        cat: 'diodes', name: 'Photodiode', defaultTag: 'PD1', width: 60, height: 80,
        simType: 'diode', hasVf: true, defaultVf: 0.7,
        terminals: [
            { id: 'A', label: 'A', x: 0, y: -40 },
            { id: 'K', label: 'K', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2v7M10 15v7M5 15h10M5 9h10l-5 6-5-6zM20 4l-3 3M20 9l-3 3"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -10);
            _drawLead(ctx, 0, 10, 0, 40);
            _drawLead(ctx, -11, 10, 11, 10);
            ctx.beginPath();
            ctx.moveTo(-11, -10); ctx.lineTo(11, -10); ctx.lineTo(0, 10);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(21, -9); ctx.lineTo(13, -2);
            ctx.moveTo(22, -2); ctx.lineTo(14, 5);
            ctx.stroke();
        }
    },
    'bridge_rectifier': {
        cat: 'diodes', name: 'Bridge Rectifier', defaultTag: 'BR1', width: 80, height: 80,
        simType: 'bridge',
        terminals: [
            { id: 'AC1', label: '~', x: -20, y: -40 },
            { id: 'AC2', label: '~', x: 20,  y: -40 },
            { id: 'DCP', label: '+', x: -20, y: 40 },
            { id: 'DCN', label: '-', x: 20,  y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 9-8 9-8-9 8-9z"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, -20, -40, -20, -22);
            _drawLead(ctx, 20, -40, 20, -22);
            _drawLead(ctx, -20, 22, -20, 40);
            _drawLead(ctx, 20, 22, 20, 40);
            ctx.fillStyle = h.isDark ? '#1e293b' : '#f1f5f9';
            h.roundRectPath(ctx, -24, -22, 48, 44, 6);
            ctx.fill(); ctx.stroke();
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = '#f59e0b';
            ctx.fillText('~', -14, -12); ctx.fillText('~', 14, -12);
            ctx.fillStyle = '#ef4444'; ctx.fillText('+', -14, 12);
            ctx.fillStyle = '#38bdf8'; ctx.fillText('-', 14, 12);
            ctx.fillStyle = h.strokeMain;
            ctx.font = 'bold 8px "JetBrains Mono", monospace';
            ctx.fillText('BRIDGE', 0, 0);
        }
    },
    'optocoupler': {
        cat: 'diodes', name: 'Optocoupler (PC817)', defaultTag: 'U1', width: 80, height: 80,
        simType: 'optocoupler',
        terminals: [
            { id: 'A', label: 'A', x: -40, y: -20 },
            { id: 'K', label: 'K', x: -40, y: 20 },
            { id: 'C', label: 'C', x: 40,  y: -20 },
            { id: 'E', label: 'E', x: 40,  y: 20 }
        ],
        icon: `<svg class="w-6 h-6 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h4l-2 4-2-4zM16 8v8"/></svg>`,
        draw(ctx, comp, h) {
            const on = h.simState && h.simState.active;
            ctx.fillStyle = h.isDark ? '#0f172a' : '#f8fafc';
            h.roundRectPath(ctx, -28, -28, 56, 56, 6);
            ctx.fill(); ctx.stroke();
            _drawLead(ctx, -40, -20, -14, -20); _drawLead(ctx, -14, -20, -14, -6);
            _drawLead(ctx, -40, 20, -14, 20);   _drawLead(ctx, -14, 20, -14, 6);
            ctx.fillStyle = on ? '#ef4444' : h.strokeMain;
            ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(-8, -6); ctx.lineTo(-14, 6); ctx.closePath(); ctx.fill();
            _drawLead(ctx, -20, 6, -8, 6);
            _drawLead(ctx, 40, -20, 14, -20); _drawLead(ctx, 14, -20, 14, -8);
            _drawLead(ctx, 40, 20, 14, 20);   _drawLead(ctx, 14, 20, 14, 8);
            ctx.strokeStyle = on ? '#22c55e' : h.strokeMain;
            _drawLead(ctx, 8, -10, 8, 10);
            _drawLead(ctx, 8, -4, 14, -8);
            _drawLead(ctx, 8, 4, 14, 8);
            ctx.strokeStyle = on ? '#fbbf24' : '#64748b';
            ctx.setLineDash([2, 2]);
            _drawLead(ctx, -5, 0, 5, 0);
            ctx.setLineDash([]);
        }
    },

    // =========================================================================
    // 4. TRANSISTORS & THYRISTORS
    // =========================================================================
    'npn_bjt': {
        cat: 'transistors', name: 'NPN BJT (2N2222)', defaultTag: 'Q1', width: 60, height: 80,
        simType: 'npn', hasBeta: true, defaultBeta: 100,
        terminals: [
            { id: 'B', label: 'B', x: -20, y: 0 },
            { id: 'C', label: 'C', x: 20,  y: -40 },
            { id: 'E', label: 'E', x: 20,  y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13" cy="12" r="8"/><path d="M2 12h7M9 7v10M9 10l8-5M9 14l8 5"/></svg>`,
        draw(ctx, comp, h) {
            ctx.beginPath(); ctx.arc(4, 0, 20, 0, Math.PI * 2); ctx.stroke();
            _drawLead(ctx, -20, 0, -4, 0);
            ctx.lineWidth = 2.6; _drawLead(ctx, -4, -12, -4, 12); ctx.lineWidth = 2;
            _drawLead(ctx, -4, -6, 20, -24); _drawLead(ctx, 20, -24, 20, -40);
            _drawLead(ctx, -4, 6, 20, 24);   _drawLead(ctx, 20, 24, 20, 40);
            ctx.beginPath(); ctx.moveTo(11, 12); ctx.lineTo(14, 19); ctx.lineTo(6, 17); ctx.closePath(); ctx.fill();
        }
    },
    'pnp_bjt': {
        cat: 'transistors', name: 'PNP BJT (2N2907)', defaultTag: 'Q2', width: 60, height: 80,
        simType: 'pnp', hasBeta: true, defaultBeta: 100,
        terminals: [
            { id: 'B', label: 'B', x: -20, y: 0 },
            { id: 'E', label: 'E', x: 20,  y: -40 },
            { id: 'C', label: 'C', x: 20,  y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-cyan-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13" cy="12" r="8"/><path d="M2 12h7M9 7v10M9 10l8-5M9 14l8 5"/></svg>`,
        draw(ctx, comp, h) {
            ctx.beginPath(); ctx.arc(4, 0, 20, 0, Math.PI * 2); ctx.stroke();
            _drawLead(ctx, -20, 0, -4, 0);
            ctx.lineWidth = 2.6; _drawLead(ctx, -4, -12, -4, 12); ctx.lineWidth = 2;
            _drawLead(ctx, -4, -6, 20, -24); _drawLead(ctx, 20, -24, 20, -40);
            _drawLead(ctx, -4, 6, 20, 24);   _drawLead(ctx, 20, 24, 20, 40);
            ctx.beginPath(); ctx.moveTo(2, -11); ctx.lineTo(10, -13); ctx.lineTo(7, -6); ctx.closePath(); ctx.fill();
        }
    },
    'nmos': {
        cat: 'transistors', name: 'N-Ch MOSFET', defaultTag: 'M1', width: 60, height: 80,
        simType: 'nmos', hasVth: true, defaultVth: 2.0,
        terminals: [
            { id: 'G', label: 'G', x: -20, y: 0 },
            { id: 'D', label: 'D', x: 20,  y: -40 },
            { id: 'S', label: 'S', x: 20,  y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h5v5M7 7v10M10 6v4M10 11v2M10 14v4M10 8h8V3M10 16h8v5"/></svg>`,
        draw(ctx, comp, h) {
            const on = h.simState && h.simState.active;
            ctx.beginPath(); ctx.arc(4, 0, 20, 0, Math.PI * 2); ctx.stroke();
            _drawLead(ctx, -20, 0, -8, 0);
            _drawLead(ctx, -8, -12, -8, 12);
            ctx.strokeStyle = on ? '#10b981' : h.strokeMain;
            _drawLead(ctx, -3, -14, -3, -7);
            _drawLead(ctx, -3, -3.5, -3, 3.5);
            _drawLead(ctx, -3, 7, -3, 14);
            _drawLead(ctx, -3, -10.5, 20, -10.5); _drawLead(ctx, 20, -10.5, 20, -40);
            _drawLead(ctx, -3, 0, 20, 0);         _drawLead(ctx, 20, 0, 20, 40);
            _drawLead(ctx, -3, 10.5, 20, 10.5);
            ctx.fillStyle = on ? '#10b981' : h.strokeMain;
            ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(5, -4); ctx.lineTo(5, 4); ctx.closePath(); ctx.fill();
        }
    },
    'pmos': {
        cat: 'transistors', name: 'P-Ch MOSFET', defaultTag: 'M2', width: 60, height: 80,
        simType: 'pmos', hasVth: true, defaultVth: 2.0,
        terminals: [
            { id: 'G', label: 'G', x: -20, y: 0 },
            { id: 'S', label: 'S', x: 20,  y: -40 },
            { id: 'D', label: 'D', x: 20,  y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h5M7 7v10M10 6v4M10 11v2M10 14v4M10 8h8V3M10 16h8v5"/></svg>`,
        draw(ctx, comp, h) {
            const on = h.simState && h.simState.active;
            ctx.beginPath(); ctx.arc(4, 0, 20, 0, Math.PI * 2); ctx.stroke();
            _drawLead(ctx, -20, 0, -8, 0);
            _drawLead(ctx, -8, -12, -8, 12);
            ctx.strokeStyle = on ? '#38bdf8' : h.strokeMain;
            _drawLead(ctx, -3, -14, -3, -7);
            _drawLead(ctx, -3, -3.5, -3, 3.5);
            _drawLead(ctx, -3, 7, -3, 14);
            _drawLead(ctx, -3, -10.5, 20, -10.5); _drawLead(ctx, 20, -10.5, 20, -40);
            _drawLead(ctx, -3, 0, 20, 0);         _drawLead(ctx, 20, 0, 20, 40);
            _drawLead(ctx, -3, 10.5, 20, 10.5);
            ctx.fillStyle = on ? '#38bdf8' : h.strokeMain;
            ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-1, -4); ctx.lineTo(-1, 4); ctx.closePath(); ctx.fill();
        }
    },
    'njfet': {
        cat: 'transistors', name: 'N-Channel JFET', defaultTag: 'J1', width: 60, height: 80,
        simType: 'nmos', hasVth: true, defaultVth: 1.5,
        terminals: [
            { id: 'G', label: 'G', x: -20, y: 0 },
            { id: 'D', label: 'D', x: 20,  y: -40 },
            { id: 'S', label: 'S', x: 20,  y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-teal-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13" cy="12" r="8"/><path d="M2 12h7M9 7v10M9 8h8V3M9 16h8v5"/></svg>`,
        draw(ctx, comp, h) {
            ctx.beginPath(); ctx.arc(4, 0, 20, 0, Math.PI * 2); ctx.stroke();
            _drawLead(ctx, -20, 0, -4, 0);
            ctx.lineWidth = 2.6; _drawLead(ctx, -4, -14, -4, 14); ctx.lineWidth = 2;
            _drawLead(ctx, -4, -10, 20, -10); _drawLead(ctx, 20, -10, 20, -40);
            _drawLead(ctx, -4, 10, 20, 10);   _drawLead(ctx, 20, 10, 20, 40);
            ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-10, -4); ctx.lineTo(-10, 4); ctx.closePath(); ctx.fill();
        }
    },
    'scr': {
        cat: 'transistors', name: 'SCR / Thyristor', defaultTag: 'SCR1', width: 60, height: 80,
        simType: 'scr',
        terminals: [
            { id: 'A', label: 'A', x: 0, y: -40 },
            { id: 'K', label: 'K', x: 0, y: 40 },
            { id: 'G', label: 'G', x: -20, y: 20 }
        ],
        icon: `<svg class="w-6 h-6 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v7M12 15v7M7 15h10M7 9h10l-5 6-5-6zM4 19l4-4"/></svg>`,
        draw(ctx, comp, h) {
            const on = h.simState && h.simState.active;
            _drawLead(ctx, 0, -40, 0, -10);
            _drawLead(ctx, 0, 10, 0, 40);
            _drawLead(ctx, -11, 10, 11, 10);
            ctx.fillStyle = on ? '#f59e0b' : h.strokeMain;
            ctx.beginPath(); ctx.moveTo(-11, -10); ctx.lineTo(11, -10); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(-20, 20); ctx.lineTo(-10, 20); ctx.lineTo(-5, 10); ctx.stroke();
        }
    },
    'triac': {
        cat: 'transistors', name: 'TRIAC', defaultTag: 'TR1', width: 60, height: 80,
        simType: 'scr',
        terminals: [
            { id: 'A', label: 'MT2', x: 0, y: -40 },
            { id: 'K', label: 'MT1', x: 0, y: 40 },
            { id: 'G', label: 'G', x: -20, y: 20 }
        ],
        icon: `<svg class="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v6M12 16v6M6 8h12M6 16h12M6 8l4 8H6M18 16l-4-8h4M4 20l4-4"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -10);
            _drawLead(ctx, 0, 10, 0, 40);
            _drawLead(ctx, -14, -10, 14, -10);
            _drawLead(ctx, -14, 10, 14, 10);
            ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-2, -10); ctx.lineTo(-7, 10); ctx.closePath(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(2, 10); ctx.lineTo(12, 10); ctx.lineTo(7, -10); ctx.closePath(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-20, 20); ctx.lineTo(-10, 20); ctx.lineTo(-6, 10); ctx.stroke();
        }
    },
    'diac': {
        cat: 'transistors', name: 'DIAC', defaultTag: 'DI1', width: 60, height: 80,
        simType: 'zener', hasVz: true, defaultVz: 3.0,
        terminals: [
            { id: 'A', label: '1', x: 0, y: -40 },
            { id: 'K', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v6M12 16v6M6 8h12M6 16h12"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -10);
            _drawLead(ctx, 0, 10, 0, 40);
            _drawLead(ctx, -14, -10, 14, -10);
            _drawLead(ctx, -14, 10, 14, 10);
            ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-2, -10); ctx.lineTo(-7, 10); ctx.closePath(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(2, 10); ctx.lineTo(12, 10); ctx.lineTo(7, -10); ctx.closePath(); ctx.stroke();
        }
    },

    // =========================================================================
    // 5. OP-AMPS, VOLTAGE REGULATORS & LOGIC ICs
    // =========================================================================
    'opamp': {
        cat: 'ics', name: 'Op-Amp (LM358 / 741)', defaultTag: 'U1', width: 80, height: 80,
        simType: 'opamp', hasVoltage: true, defaultVoltage: 12,
        terminals: [
            { id: 'INP', label: '+', x: -40, y: -20 },
            { id: 'INN', label: '-', x: -40, y: 20 },
            { id: 'OUT', label: 'O', x: 40,  y: 0 }
        ],
        icon: `<svg class="w-6 h-6 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4l14 8-14 8V4zM2 9h3M2 15h3M19 12h3"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, -40, -20, -22, -20);
            _drawLead(ctx, -40, 20, -22, 20);
            _drawLead(ctx, 26, 0, 40, 0);
            ctx.fillStyle = h.isDark ? '#1e293b' : '#f1f5f9';
            ctx.beginPath();
            ctx.moveTo(-22, -32); ctx.lineTo(26, 0); ctx.lineTo(-22, 32); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = h.strokeMain;
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('+', -12, -16);
            ctx.fillText('−', -12, 16);
        }
    },
    'reg_7805': {
        cat: 'ics', name: 'Voltage Reg (7805)', defaultTag: 'VR1', width: 80, height: 60,
        simType: 'vreg', hasVoltage: true, defaultVoltage: 5,
        terminals: [
            { id: 'IN',  label: 'IN',  x: -40, y: 0 },
            { id: 'GND', label: 'GND', x: 0,   y: 20 },
            { id: 'OUT', label: 'OUT', x: 40,  y: 0 }
        ],
        icon: `<svg class="w-6 h-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="6" width="16" height="10" rx="1"/><path d="M1 11h3M20 11h3M12 16v5"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, -40, 0, -24, 0);
            _drawLead(ctx, 24, 0, 40, 0);
            _drawLead(ctx, 0, 14, 0, 20);
            ctx.fillStyle = h.isDark ? '#1e293b' : '#fef3c7';
            h.roundRectPath(ctx, -24, -14, 48, 28, 4);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = h.isDark ? '#fbbf24' : '#92400e';
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(`${comp.voltage ?? 5}V REG`, 0, 0);
        }
    },
    'gate_and': {
        cat: 'ics', name: 'AND Gate (7408)', defaultTag: 'U2', width: 80, height: 80,
        simType: 'logic_and',
        terminals: [
            { id: 'A', label: 'A', x: -40, y: -20 },
            { id: 'B', label: 'B', x: -40, y: 20 },
            { id: 'Y', label: 'Y', x: 40,  y: 0 }
        ],
        icon: `<svg class="w-6 h-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 5h6a7 7 0 010 14H6V5zM2 9h4M2 15h4M19 12h3"/></svg>`,
        draw(ctx, comp, h) {
            const hi = h.simState && h.simState.high;
            _drawLead(ctx, -40, -20, -22, -20); _drawLead(ctx, -40, 20, -22, 20); _drawLead(ctx, 24, 0, 40, 0);
            ctx.fillStyle = hi ? 'rgba(34,197,94,0.2)' : (h.isDark ? '#1e293b' : '#f1f5f9');
            ctx.beginPath();
            ctx.moveTo(-22, -26); ctx.lineTo(0, -26);
            ctx.arc(0, 0, 26, -Math.PI / 2, Math.PI / 2);
            ctx.lineTo(-22, 26); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = h.strokeMain;
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('AND', -4, 0);
        }
    },
    'gate_or': {
        cat: 'ics', name: 'OR Gate (7432)', defaultTag: 'U3', width: 80, height: 80,
        simType: 'logic_or',
        terminals: [
            { id: 'A', label: 'A', x: -40, y: -20 },
            { id: 'B', label: 'B', x: -40, y: 20 },
            { id: 'Y', label: 'Y', x: 40,  y: 0 }
        ],
        icon: `<svg class="w-6 h-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5c4 0 11 2 14 7-3 5-10 7-14 7 3-4 3-10 0-14z"/></svg>`,
        draw(ctx, comp, h) {
            const hi = h.simState && h.simState.high;
            _drawLead(ctx, -40, -20, -18, -20); _drawLead(ctx, -40, 20, -18, 20); _drawLead(ctx, 24, 0, 40, 0);
            ctx.fillStyle = hi ? 'rgba(34,197,94,0.2)' : (h.isDark ? '#1e293b' : '#f1f5f9');
            ctx.beginPath();
            ctx.moveTo(-24, -26);
            ctx.quadraticCurveTo(6, -26, 24, 0);
            ctx.quadraticCurveTo(6, 26, -24, 26);
            ctx.quadraticCurveTo(-12, 0, -24, -26);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = h.strokeMain;
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('OR', 0, 0);
        }
    },
    'gate_not': {
        cat: 'ics', name: 'NOT / Inverter (7404)', defaultTag: 'U4', width: 80, height: 60,
        simType: 'logic_not',
        terminals: [
            { id: 'A', label: 'A', x: -40, y: 0 },
            { id: 'Y', label: 'Y', x: 40,  y: 0 }
        ],
        icon: `<svg class="w-6 h-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l12 7-12 7V5z"/><circle cx="19" cy="12" r="2"/></svg>`,
        draw(ctx, comp, h) {
            const hi = h.simState && h.simState.high;
            _drawLead(ctx, -40, 0, -20, 0); _drawLead(ctx, 24, 0, 40, 0);
            ctx.fillStyle = hi ? 'rgba(34,197,94,0.2)' : (h.isDark ? '#1e293b' : '#f1f5f9');
            ctx.beginPath(); ctx.moveTo(-20, -20); ctx.lineTo(14, 0); ctx.lineTo(-20, 20); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(19, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
    },
    'gate_nand': {
        cat: 'ics', name: 'NAND Gate (7400)', defaultTag: 'U5', width: 80, height: 80,
        simType: 'logic_nand',
        terminals: [
            { id: 'A', label: 'A', x: -40, y: -20 },
            { id: 'B', label: 'B', x: -40, y: 20 },
            { id: 'Y', label: 'Y', x: 40,  y: 0 }
        ],
        icon: `<svg class="w-6 h-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5h5a7 7 0 010 14H5V5z"/><circle cx="19" cy="12" r="2"/></svg>`,
        draw(ctx, comp, h) {
            CATALOG['gate_and'].draw(ctx, comp, h);
            ctx.fillStyle = h.isDark ? '#0b0f19' : '#f8fafc';
            ctx.beginPath(); ctx.arc(28, 0, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
    },
    'gate_nor': {
        cat: 'ics', name: 'NOR Gate (7402)', defaultTag: 'U6', width: 80, height: 80,
        simType: 'logic_nor',
        terminals: [
            { id: 'A', label: 'A', x: -40, y: -20 },
            { id: 'B', label: 'B', x: -40, y: 20 },
            { id: 'Y', label: 'Y', x: 40,  y: 0 }
        ],
        icon: `<svg class="w-6 h-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5c4 0 10 2 13 7-3 5-9 7-13 7 3-4 3-10 0-14z"/><circle cx="19" cy="12" r="2"/></svg>`,
        draw(ctx, comp, h) {
            CATALOG['gate_or'].draw(ctx, comp, h);
            ctx.fillStyle = h.isDark ? '#0b0f19' : '#f8fafc';
            ctx.beginPath(); ctx.arc(28, 0, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
    },
    'gate_xor': {
        cat: 'ics', name: 'XOR Gate (7486)', defaultTag: 'U7', width: 80, height: 80,
        simType: 'logic_xor',
        terminals: [
            { id: 'A', label: 'A', x: -40, y: -20 },
            { id: 'B', label: 'B', x: -40, y: 20 },
            { id: 'Y', label: 'Y', x: 40,  y: 0 }
        ],
        icon: `<svg class="w-6 h-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 5c3 4 3 10 0 14M6 5c4 0 10 2 14 7-4 5-10 7-14 7 3-4 3-10 0-14z"/></svg>`,
        draw(ctx, comp, h) {
            CATALOG['gate_or'].draw(ctx, comp, h);
            ctx.beginPath();
            ctx.moveTo(-29, -26);
            ctx.quadraticCurveTo(-17, 0, -29, 26);
            ctx.stroke();
        }
    },
    'timer_555': {
        cat: 'ics', name: '555 Timer IC (NE555)', defaultTag: 'U555', width: 80, height: 120,
        simType: 'timer_555',
        terminals: [
            { id: 'RST', label: 'RST', x: -40, y: -40 },
            { id: 'TRG', label: 'TRG', x: -40, y: 0 },
            { id: 'THR', label: 'THR', x: -40, y: 40 },
            { id: 'VCC', label: 'VCC', x: 0,   y: -60 },
            { id: 'GND', label: 'GND', x: 0,   y: 60 },
            { id: 'DIS', label: 'DIS', x: 40,  y: -40 },
            { id: 'OUT', label: 'OUT', x: 40,  y: 0 },
            { id: 'CV',  label: 'CV',  x: 40,  y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="12" height="16" rx="1"/><path d="M2 8h4M2 12h4M2 16h4M18 8h4M18 12h4M18 16h4"/><text x="12" y="14.5" font-size="6.5" text-anchor="middle" fill="currentColor" stroke="none" font-weight="bold">555</text></svg>`,
        draw(ctx, comp, h) {
            const st = h.simState || {};
            const outHi = !!st.outHigh;
            const powered = !!st.powered;
            // Leads
            _drawLead(ctx, -40, -40, -30, -40);
            _drawLead(ctx, -40, 0,   -30, 0);
            _drawLead(ctx, -40, 40,  -30, 40);
            _drawLead(ctx, 40,  -40,  30, -40);
            _drawLead(ctx, 40,  0,    30, 0);
            _drawLead(ctx, 40,  40,   30, 40);
            _drawLead(ctx, 0,   -60,  0,  -52);
            _drawLead(ctx, 0,   60,   0,  52);
            // DIP body
            ctx.fillStyle = h.isDark ? '#1e293b' : '#eef2ff';
            ctx.strokeStyle = outHi ? '#22c55e' : h.strokeMain;
            h.roundRectPath(ctx, -30, -52, 60, 104, 5);
            ctx.fill(); ctx.stroke();
            // Notch at top
            ctx.beginPath(); ctx.arc(0, -52, 5, 0, Math.PI); ctx.stroke();
            // Label
            ctx.fillStyle = h.strokeMain;
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('555', 0, -4);
            ctx.font = 'bold 7.5px "JetBrains Mono", monospace';
            ctx.fillStyle = outHi ? '#22c55e' : (h.isDark ? '#94a3b8' : '#64748b');
            ctx.fillText(powered ? (outHi ? 'OUT HI' : 'OUT LO') : 'TIMER', 0, 11);
            // Output indicator LED dot
            ctx.fillStyle = outHi ? '#22c55e' : (h.isDark ? '#334155' : '#cbd5e1');
            ctx.beginPath(); ctx.arc(21, 0, 3.2, 0, Math.PI * 2); ctx.fill();
            // Internal pin names
            ctx.fillStyle = h.isDark ? '#cbd5e1' : '#334155';
            ctx.font = 'bold 6.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'left';
            ctx.fillText('RST', -27, -40);
            ctx.fillText('TRG', -27, 0);
            ctx.fillText('THR', -27, 40);
            ctx.textAlign = 'right';
            ctx.fillText('DIS', 27, -40);
            ctx.fillText('CV',  27, 40);
            ctx.textAlign = 'center';
            ctx.fillText('VCC', 0, -44);
            ctx.fillText('GND', 0, 44);
        }
    },
    'ff_d': {
        cat: 'ics', name: 'D Flip-Flop', defaultTag: 'FF1', width: 80, height: 80,
        simType: 'ff_d',
        terminals: [
            { id: 'D',   label: 'D',   x: -40, y: -20 },
            { id: 'CLK', label: '>',   x: -40, y: 20 },
            { id: 'Q',   label: 'Q',   x: 40,  y: -20 },
            { id: 'QN',  label: 'Q̄',  x: 40,  y: 20 }
        ],
        icon: `<svg class="w-6 h-6 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="4" width="14" height="16" rx="1"/><text x="12" y="15" font-size="8" text-anchor="middle" fill="currentColor" stroke="none">D</text></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, -40, -20, -24, -20); _drawLead(ctx, -40, 20, -24, 20);
            _drawLead(ctx, 24, -20, 40, -20);   _drawLead(ctx, 24, 20, 40, 20);
            ctx.fillStyle = h.isDark ? '#1e293b' : '#f1f5f9';
            h.roundRectPath(ctx, -24, -30, 48, 60, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = h.strokeMain;
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('D-FF', 0, 0);
        }
    },

    // =========================================================================
    // 6. SWITCHES & RELAYS
    // =========================================================================
    'sw_spst': {
        cat: 'switches', name: 'SPST Toggle Switch', defaultTag: 'SW1', width: 40, height: 80,
        simType: 'switch_spst', switchMode: 'toggle', defaultClosed: false,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v6M12 16v6M12 16l-5-8"/></svg>`,
        draw(ctx, comp, h) {
            const closed = !!comp.closed;
            _drawLead(ctx, 0, -40, 0, -16);
            _drawLead(ctx, 0, 40, 0, 16);
            ctx.beginPath(); ctx.arc(0, -16, 3, 0, Math.PI * 2); ctx.arc(0, 16, 3, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = closed ? '#10b981' : h.strokeMain;
            _drawLead(ctx, 0, 16, closed ? 0 : -14, -14);
        }
    },
    'sw_spdt': {
        cat: 'switches', name: 'SPDT Changeover', defaultTag: 'SW2', width: 60, height: 80,
        simType: 'switch_spdt', switchMode: 'toggle', defaultClosed: false,
        terminals: [
            { id: 'C',  label: 'C',  x: 0,   y: -40 },
            { id: 'NC', label: 'NC', x: -20, y: 40 },
            { id: 'NO', label: 'NO', x: 20,  y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v6M6 22v-6M18 22v-6M12 8l-5 8"/></svg>`,
        draw(ctx, comp, h) {
            const pos = !!comp.closed;
            _drawLead(ctx, 0, -40, 0, -16);
            _drawLead(ctx, -20, 40, -20, 16);
            _drawLead(ctx, 20, 40, 20, 16);
            ctx.strokeStyle = '#10b981';
            _drawLead(ctx, 0, -16, pos ? 20 : -20, 16);
        }
    },
    'pb_no': {
        cat: 'switches', name: 'Push Button NO', defaultTag: 'PB1', width: 40, height: 80,
        simType: 'switch_spst', switchMode: 'momentary_no', defaultClosed: false,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v6M12 16v6M9 10v4M15 8v8M5 12h4"/></svg>`,
        draw(ctx, comp, h) {
            const closed = !!comp.closed;
            _drawLead(ctx, 0, -40, 0, -16);
            _drawLead(ctx, 0, 40, 0, 16);
            ctx.strokeStyle = closed ? '#10b981' : h.strokeMain;
            _drawLead(ctx, 0, 16, closed ? 0 : -11, -13);
            ctx.setLineDash([2, 2]); _drawLead(ctx, -18, 0, -6, 0); ctx.setLineDash([]);
            ctx.beginPath(); ctx.moveTo(-18, -7); ctx.lineTo(-22, -7); ctx.lineTo(-22, 7); ctx.lineTo(-18, 7); ctx.stroke();
        }
    },
    'pb_nc': {
        cat: 'switches', name: 'Push Button NC', defaultTag: 'PB2', width: 40, height: 80,
        simType: 'switch_spst', switchMode: 'momentary_nc', defaultClosed: true,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v6h3M12 16v6M12 16l2-8M5 12h6"/></svg>`,
        draw(ctx, comp, h) {
            const closed = !!comp.closed;
            _drawLead(ctx, 0, -40, 0, -16); _drawLead(ctx, 0, -16, 6, -16);
            _drawLead(ctx, 0, 40, 0, 16);
            ctx.strokeStyle = closed ? '#10b981' : '#ef4444';
            _drawLead(ctx, 0, 16, closed ? 4 : -11, closed ? -18 : -12);
            ctx.setLineDash([2, 2]); _drawLead(ctx, -18, 0, -4, 0); ctx.setLineDash([]);
            ctx.beginPath(); ctx.moveTo(-18, -7); ctx.lineTo(-22, -7); ctx.lineTo(-22, 7); ctx.lineTo(-18, 7); ctx.stroke();
        }
    },
    'relay_spdt': {
        cat: 'switches', name: 'Relay SPDT (5V/12V)', defaultTag: 'K1', width: 80, height: 80,
        simType: 'relay', hasVoltage: true, defaultVoltage: 5,
        terminals: [
            { id: 'A1', label: 'A1', x: -20, y: -40 },
            { id: 'A2', label: 'A2', x: -20, y: 40 },
            { id: 'C',  label: 'C',  x: 20,  y: -40 },
            { id: 'NC', label: 'NC', x: 0,   y: 40 },
            { id: 'NO', label: 'NO', x: 40,  y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="8" height="10" rx="1"/><path d="M18 3v6M15 21v-4M21 21v-4M18 9l-3 8"/></svg>`,
        draw(ctx, comp, h) {
            const on = h.simState && h.simState.active;
            _drawLead(ctx, -20, -40, -20, -14); _drawLead(ctx, -20, 14, -20, 40);
            ctx.fillStyle = on ? 'rgba(245,158,11,0.28)' : (h.isDark ? '#1e293b' : '#f1f5f9');
            ctx.strokeStyle = on ? '#f59e0b' : h.strokeMain;
            ctx.fillRect(-32, -14, 24, 28); ctx.strokeRect(-32, -14, 24, 28);
            ctx.setLineDash([3, 3]); _drawLead(ctx, -8, 0, 14, 0); ctx.setLineDash([]);
            ctx.strokeStyle = h.strokeMain;
            _drawLead(ctx, 20, -40, 20, -14);
            _drawLead(ctx, 0, 40, 0, 14); _drawLead(ctx, 40, 40, 40, 14);
            ctx.strokeStyle = on ? '#10b981' : h.strokeMain;
            _drawLead(ctx, 20, -14, on ? 40 : 0, 14);
        }
    },

    // =========================================================================
    // 7. SENSORS, LOADS & METERS
    // =========================================================================
    'ldr': {
        cat: 'sensors_meters', name: 'LDR Photoresistor', defaultTag: 'LDR1', width: 60, height: 80,
        simType: 'resistor', hasResistance: true, hasWiper: true, defaultResistance: 10000, defaultWiper: 0.5,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 2v4M12 18v4"/></svg>`,
        draw(ctx, comp, h) {
            ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
            _drawLead(ctx, 0, -40, 0, -14);
            _drawZigResistor(ctx, -14, 14, 6, 4);
            _drawLead(ctx, 0, 14, 0, 40);
            ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.4;
            _drawLead(ctx, -24, -10, -14, -4);
            _drawLead(ctx, -24, -2, -14, 4);
        }
    },
    'thermistor': {
        cat: 'sensors_meters', name: 'Thermistor (NTC)', defaultTag: 'TH1', width: 40, height: 80,
        simType: 'resistor', hasResistance: true, defaultResistance: 10000,
        terminals: [
            { id: '1', label: '1', x: 0, y: -40 },
            { id: '2', label: '2', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4l-3 2 6 3-6 3 6 3-3 2v3M5 18L19 6"/></svg>`,
        draw(ctx, comp, h) {
            _drawLead(ctx, 0, -40, 0, -18);
            _drawZigResistor(ctx, -18, 18, 7, 5);
            _drawLead(ctx, 0, 18, 0, 40);
            ctx.strokeStyle = '#fb923c';
            ctx.beginPath(); ctx.moveTo(-12, 14); ctx.lineTo(12, -14); ctx.lineTo(12, -20); ctx.stroke();
        }
    },
    'buzzer': {
        cat: 'sensors_meters', name: 'Piezo Buzzer', defaultTag: 'BZ1', width: 60, height: 80,
        simType: 'buzzer',
        terminals: [
            { id: 'P', label: '+', x: 0, y: -40 },
            { id: 'N', label: '-', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H3v6h3l5 4V5zM16 9a4 4 0 010 6"/></svg>`,
        draw(ctx, comp, h) {
            const on = h.simState && h.simState.active;
            _drawLead(ctx, 0, -40, 0, -14); _drawLead(ctx, 0, 14, 0, 40);
            ctx.fillStyle = on ? '#f59e0b' : (h.isDark ? '#1e293b' : '#f1f5f9');
            ctx.strokeStyle = on ? '#fbbf24' : h.strokeMain;
            ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = h.strokeMain;
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('BZ', 0, 0);
        }
    },
    'dc_motor': {
        cat: 'sensors_meters', name: 'DC Motor', defaultTag: 'M1', width: 60, height: 80,
        simType: 'dc_motor',
        terminals: [
            { id: 'P', label: '+', x: 0, y: -40 },
            { id: 'N', label: '-', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-cyan-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><text x="12" y="15" font-size="9" text-anchor="middle" fill="currentColor" stroke="none" font-weight="bold">M</text></svg>`,
        draw(ctx, comp, h) {
            const running = h.simState && h.simState.running;
            _drawLead(ctx, 0, -40, 0, -22); _drawLead(ctx, 0, 22, 0, 40);
            ctx.fillStyle = running ? 'rgba(16,185,129,0.2)' : (h.isDark ? '#111827' : '#ffffff');
            ctx.strokeStyle = running ? '#10b981' : h.strokeMain;
            ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            if (running) {
                ctx.save();
                ctx.rotate((h.simState.dir === 'CCW' ? -1 : 1) * (h.motorAngle || 0));
                ctx.strokeStyle = 'rgba(16,185,129,0.6)'; ctx.lineWidth = 1.5;
                _drawLead(ctx, -16, 0, 16, 0); _drawLead(ctx, 0, -16, 0, 16);
                ctx.restore();
            }
            ctx.fillStyle = running ? '#10b981' : h.strokeMain;
            ctx.font = 'bold 13px "Inter", sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('M', 0, -1);
            ctx.font = 'bold 8px "JetBrains Mono", monospace';
            ctx.fillText('DC', 0, 10);
        }
    },
    'voltmeter': {
        cat: 'sensors_meters', name: 'Voltmeter (DC)', defaultTag: 'VM1', width: 60, height: 80,
        simType: 'voltmeter',
        terminals: [
            { id: 'P', label: '+', x: 0, y: -40 },
            { id: 'N', label: '-', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><text x="12" y="15" font-size="9" text-anchor="middle" fill="currentColor" stroke="none" font-weight="bold">V</text></svg>`,
        draw(ctx, comp, h) {
            const v = h.simState ? (h.simState.voltage || 0) : 0;
            _drawLead(ctx, 0, -40, 0, -20); _drawLead(ctx, 0, 20, 0, 40);
            ctx.fillStyle = h.isDark ? '#0f172a' : '#ffffff';
            ctx.strokeStyle = '#10b981';
            ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#10b981';
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(h.isSimulating ? `${v.toFixed(2)}V` : 'V', 0, 0);
        }
    },
    'ammeter': {
        cat: 'sensors_meters', name: 'Ammeter (Current)', defaultTag: 'AM1', width: 60, height: 80,
        simType: 'ammeter',
        terminals: [
            { id: 'P', label: '+', x: 0, y: -40 },
            { id: 'N', label: '-', x: 0, y: 40 }
        ],
        icon: `<svg class="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><text x="12" y="15" font-size="9" text-anchor="middle" fill="currentColor" stroke="none" font-weight="bold">A</text></svg>`,
        draw(ctx, comp, h) {
            const cur = h.simState ? (h.simState.current || 0) : 0;
            _drawLead(ctx, 0, -40, 0, -20); _drawLead(ctx, 0, 20, 0, 40);
            ctx.fillStyle = h.isDark ? '#0f172a' : '#ffffff';
            ctx.strokeStyle = '#f59e0b';
            ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#f59e0b';
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(h.isSimulating ? _formatEng(cur, 'A') : 'A', 0, 0);
        }
    },
    'seg7_cc': {
        cat: 'sensors_meters', name: '7-Segment Display (CC)', defaultTag: 'DSP1', width: 120, height: 160,
        simType: 'seg7_cc', hasColor: true, defaultColor: '#ef4444', hasVf: true, defaultVf: 2.0,
        terminals: [
            { id: 'A',   label: 'A',   x: -60, y: -60 },
            { id: 'B',   label: 'B',   x: -60, y: -20 },
            { id: 'C',   label: 'C',   x: -60, y: 20 },
            { id: 'D',   label: 'D',   x: -60, y: 60 },
            { id: 'E',   label: 'E',   x: 60,  y: -60 },
            { id: 'F',   label: 'F',   x: 60,  y: -20 },
            { id: 'G',   label: 'G',   x: 60,  y: 20 },
            { id: 'DP',  label: 'DP',  x: 60,  y: 60 },
            { id: 'COM', label: 'COM', x: 0,   y: 80 }
        ],
        icon: `<svg class="w-6 h-6 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 6h6M9 12h6M9 18h6M9 6v6M15 6v6M9 12v6M15 12v6" stroke-linecap="round"/></svg>`,
        draw(ctx, comp, h) {
            _drawSeg7(ctx, comp, h, 'CC');
        }
    },
    'seg7_ca': {
        cat: 'sensors_meters', name: '7-Segment Display (CA)', defaultTag: 'DSP2', width: 120, height: 160,
        simType: 'seg7_ca', hasColor: true, defaultColor: '#22c55e', hasVf: true, defaultVf: 2.0,
        terminals: [
            { id: 'A',   label: 'A',   x: -60, y: -60 },
            { id: 'B',   label: 'B',   x: -60, y: -20 },
            { id: 'C',   label: 'C',   x: -60, y: 20 },
            { id: 'D',   label: 'D',   x: -60, y: 60 },
            { id: 'E',   label: 'E',   x: 60,  y: -60 },
            { id: 'F',   label: 'F',   x: 60,  y: -20 },
            { id: 'G',   label: 'G',   x: 60,  y: 20 },
            { id: 'DP',  label: 'DP',  x: 60,  y: 60 },
            { id: 'COM', label: 'COM', x: 0,   y: 80 }
        ],
        icon: `<svg class="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 6h6M9 12h6M9 18h6M9 6v6M15 6v6M9 12v6M15 12v6" stroke-linecap="round"/></svg>`,
        draw(ctx, comp, h) {
            _drawSeg7(ctx, comp, h, 'CA');
        }
    },
    'text_label': {
        cat: 'sensors_meters', name: 'Text Annotation', defaultTag: 'NOTE', width: 120, height: 40,
        isLabel: true,
        terminals: [],
        icon: `<svg class="w-6 h-6 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg>`
    }
};
