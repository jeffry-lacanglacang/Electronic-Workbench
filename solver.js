/* =========================================================================
 * Electronic Workbench — Modified Nodal Analysis (MNA) Circuit Solver
 * =========================================================================
 * Classic script (no ES module CORS issues) — works seamlessly on GitHub
 * Pages, local HTTP servers, and file://.
 *
 * Solves:
 *   • Linear DC/AC networks (resistors, pots, switches, relays, fuses,
 *     voltmeters, ammeters, voltage sources, current sources)
 *   • Reactive transient elements (capacitors & inductors via Backward Euler)
 *   • Nonlinear semiconductors (diodes, Schottky, LEDs, Zeners, bridge
 *     rectifiers, NPN/PNP BJTs, N/P-MOSFETs, JFETs, SCR/TRIAC, optocouplers)
 *   • Active & digital ICs (Op-Amps, 7805/linear regulators, AND/OR/NOT/NAND/
 *     NOR/XOR logic gates, D flip-flop)
 *   • Loads (DC motor with polarity/speed, piezo buzzer)
 * ========================================================================= */

(function (global) {
    'use strict';

    const G_MIN = 1e-9;
    const R_SWITCH_ON = 0.05;
    const R_SWITCH_OFF = 1e8;
    const R_DIODE_ON = 4.0;
    const R_DIODE_OFF = 1e7;

    function solveLinearSystem(A, b) {
        const n = b.length;
        if (n === 0) return [];
        const M = new Array(n);
        for (let i = 0; i < n; i++) {
            M[i] = new Float64Array(n + 1);
            for (let j = 0; j < n; j++) M[i][j] = A[i][j];
            M[i][n] = b[i];
        }

        for (let col = 0; col < n; col++) {
            let pivotRow = col;
            let maxVal = Math.abs(M[col][col]);
            for (let row = col + 1; row < n; row++) {
                const v = Math.abs(M[row][col]);
                if (v > maxVal) {
                    maxVal = v;
                    pivotRow = row;
                }
            }
            if (maxVal < 1e-14) {
                M[col][col] = 1e-12;
                continue;
            }
            if (pivotRow !== col) {
                const tmp = M[col];
                M[col] = M[pivotRow];
                M[pivotRow] = tmp;
            }
            const pivot = M[col][col];
            for (let row = col + 1; row < n; row++) {
                const factor = M[row][col] / pivot;
                if (factor === 0) continue;
                for (let j = col; j <= n; j++) {
                    M[row][j] -= factor * M[col][j];
                }
            }
        }

        const x = new Float64Array(n);
        for (let i = n - 1; i >= 0; i--) {
            let sum = M[i][n];
            for (let j = i + 1; j < n; j++) {
                sum -= M[i][j] * x[j];
            }
            const diag = M[i][i];
            x[i] = Math.abs(diag) > 1e-14 ? (sum / diag) : 0;
            if (!Number.isFinite(x[i])) x[i] = 0;
        }
        return x;
    }

    function distToSeg(px, py, x1, y1, x2, y2) {
        const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
        if (l2 === 0) return Math.hypot(px - x1, py - y1);
        let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
    }

    function buildNodeTopology(components, wires, getTerminalsFn) {
        const parent = new Map();
        const regPt = (x, y) => {
            const k = `${Math.round(x)},${Math.round(y)}`;
            if (!parent.has(k)) parent.set(k, k);
            return k;
        };
        const find = (k) => {
            if (!k || !parent.has(k)) return k;
            let root = k;
            while (parent.get(root) !== root) root = parent.get(root);
            let cur = k;
            while (parent.get(cur) !== root) {
                const nxt = parent.get(cur);
                parent.set(cur, root);
                cur = nxt;
            }
            return root;
        };
        const union = (a, b) => {
            if (!a || !b) return;
            const ra = find(a), rb = find(b);
            if (ra !== rb) parent.set(ra, rb);
        };

        const compTermKeys = new Map();
        const tapNodes = [];

        for (const comp of components) {
            const terms = getTerminalsFn(comp);
            const map = {};
            for (const t of terms) {
                const k = regPt(t.x, t.y);
                map[t.termId] = k;
                tapNodes.push({ x: Math.round(t.x), y: Math.round(t.y), key: k, wireId: null });
            }
            compTermKeys.set(comp.id, map);
        }

        for (const w of wires) {
            const pts = w.points || [];
            if (pts.length === 0) continue;
            const startKey = regPt(pts[0].x, pts[0].y);
            tapNodes.push({ x: Math.round(pts[0].x), y: Math.round(pts[0].y), key: startKey, wireId: w.id });
            for (let i = 1; i < pts.length; i++) {
                const vk = regPt(pts[i].x, pts[i].y);
                union(startKey, vk);
                if (i === pts.length - 1) {
                    tapNodes.push({ x: Math.round(pts[i].x), y: Math.round(pts[i].y), key: vk, wireId: w.id });
                }
            }
        }

        for (const w of wires) {
            const pts = w.points || [];
            if (pts.length < 2) continue;
            const baseKey = regPt(pts[0].x, pts[0].y);
            for (let s = 0; s < pts.length - 1; s++) {
                const p1 = pts[s], p2 = pts[s + 1];
                for (const nd of tapNodes) {
                    if (nd.wireId === w.id) continue;
                    if (distToSeg(nd.x, nd.y, p1.x, p1.y, p2.x, p2.y) <= 4) {
                        union(baseKey, nd.key);
                    }
                }
            }
        }

        for (let i = 0; i < tapNodes.length; i++) {
            for (let j = i + 1; j < tapNodes.length; j++) {
                if (Math.hypot(tapNodes[i].x - tapNodes[j].x, tapNodes[i].y - tapNodes[j].y) <= 4) {
                    union(tapNodes[i].key, tapNodes[j].key);
                }
            }
        }

        // Collect unique roots
        const rootToIdx = new Map();
        const groundRoots = new Set();

        for (const comp of components) {
            const def = CATALOG[comp.type];
            const tMap = compTermKeys.get(comp.id);
            if (!def || !tMap) continue;
            if (def.simType === 'ground' && tMap['G']) {
                groundRoots.add(find(tMap['G']));
            }
        }

        // Fallback ground: negative terminal of first battery/AC source
        if (groundRoots.size === 0) {
            for (const comp of components) {
                const def = CATALOG[comp.type];
                const tMap = compTermKeys.get(comp.id);
                if (!def || !tMap) continue;
                if ((def.simType === 'vsource_dc' || def.simType === 'vsource_ac' || def.simType === 'isource') && tMap['N']) {
                    groundRoots.add(find(tMap['N']));
                    break;
                }
            }
        }

        let nextIdx = 0;
        for (const k of parent.keys()) {
            const r = find(k);
            if (groundRoots.has(r)) {
                rootToIdx.set(r, -1);
            } else if (!rootToIdx.has(r)) {
                rootToIdx.set(r, nextIdx++);
            }
        }

        const getNodeIdx = (key) => {
            if (!key) return -1;
            const r = find(key);
            return rootToIdx.has(r) ? rootToIdx.get(r) : -1;
        };

        return {
            find,
            getNodeIdx,
            compTermKeys,
            nodeCount: nextIdx,
            groundRoots
        };
    }

    function createEmptySimState() {
        return {
            time: 0,
            nodeVoltagesByRoot: {},
            compStates: {},
            compCurrents: {},
            capPrevV: {},
            indPrevI: {},
            scrLatched: {},
            ffState: {},
            ic555State: {},
            fuseBlown: {},
            relayActive: {},
            motorAngle: 0,
            buzzerActive: false,
            _findRoot: null
        };
    }

    function stepElectronicSimulation(components, wires, getTerminalsFn, simState, dt) {
        const safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.05);
        simState.time += safeDt;

        const topo = buildNodeTopology(components, wires, getTerminalsFn);
        const N = topo.nodeCount;
        simState._findRoot = topo.find;

        // Gather independent voltage sources (each adds 1 extra MNA row/col)
        const vSources = [];
        for (const comp of components) {
            const def = CATALOG[comp.type];
            const tMap = topo.compTermKeys.get(comp.id);
            if (!def || !tMap) continue;
            const st = def.simType;

            if (st === 'vsource_dc') {
                const v = Number(comp.voltage ?? def.defaultVoltage ?? 9);
                vSources.push({ comp, nP: topo.getNodeIdx(tMap['P']), nN: topo.getNodeIdx(tMap['N']), v });
            } else if (st === 'vrail') {
                const v = Number(comp.voltage ?? def.defaultVoltage ?? 5);
                vSources.push({ comp, nP: topo.getNodeIdx(tMap['OUT']), nN: -1, v });
            } else if (st === 'vsource_ac') {
                const vAmp = Number(comp.voltage ?? def.defaultVoltage ?? 12);
                const freq = Math.max(0.1, Number(comp.freq ?? def.defaultFreq ?? 2));
                const v = vAmp * Math.sin(2 * Math.PI * freq * simState.time);
                vSources.push({ comp, nP: topo.getNodeIdx(tMap['P']), nN: topo.getNodeIdx(tMap['N']), v });
            } else if (st === 'clock') {
                const vAmp = Number(comp.voltage ?? def.defaultVoltage ?? 5);
                const freq = Math.max(0.1, Number(comp.freq ?? def.defaultFreq ?? 1));
                const high = Math.floor(simState.time * freq * 2) % 2 === 0;
                const v = high ? vAmp : 0;
                vSources.push({ comp, nP: topo.getNodeIdx(tMap['OUT']), nN: -1, v, clockHigh: high });
            } else if (st === 'opamp' || st === 'vreg' || st.startsWith('logic_') || st === 'ff_d' || st === 'timer_555') {
                // Treated as controlled voltage sources updated per NR iteration
                vSources.push({ comp, isControlled: true, def, tMap });
            }
        }

        const M = vSources.length;
        const size = N + M;
        if (size === 0) {
            simState.nodeVoltagesByRoot = {};
            simState.buzzerActive = false;
            return;
        }

        // Previous node voltage vector for NR linearization
        let V = new Float64Array(N);
        for (const [root, val] of Object.entries(simState.nodeVoltagesByRoot)) {
            const idx = topo.getNodeIdx(root);
            if (idx >= 0 && idx < N && Number.isFinite(val)) V[idx] = val;
        }

        const vAt = (idx) => (idx >= 0 && idx < N ? V[idx] : 0);

        const maxIter = 14;
        let lastSolution = new Float64Array(size);

        for (let iter = 0; iter < maxIter; iter++) {
            const A = new Array(size);
            for (let i = 0; i < size; i++) A[i] = new Float64Array(size);
            const b = new Float64Array(size);

            const stampG = (n1, n2, g) => {
                if (!Number.isFinite(g) || g <= 0) return;
                if (n1 >= 0) A[n1][n1] += g;
                if (n2 >= 0) A[n2][n2] += g;
                if (n1 >= 0 && n2 >= 0) {
                    A[n1][n2] -= g;
                    A[n2][n1] -= g;
                }
            };

            const stampI = (nFrom, nTo, cur) => {
                if (!Number.isFinite(cur) || cur === 0) return;
                if (nFrom >= 0) b[nFrom] -= cur;
                if (nTo >= 0) b[nTo] += cur;
            };

            const stampDiode = (nA, nK, vf, ron, roff = R_DIODE_OFF) => {
                const vd = vAt(nA) - vAt(nK);
                if (vd > vf * 0.92) {
                    const g = 1 / ron;
                    stampG(nA, nK, g);
                    stampI(nA, nK, -vf * g);
                } else {
                    stampG(nA, nK, 1 / roff);
                }
            };

            // Tiny stabilizing conductance to ground on every node
            for (let i = 0; i < N; i++) A[i][i] += G_MIN;

            // Stamp passive & nonlinear components
            for (const comp of components) {
                const def = CATALOG[comp.type];
                const tMap = topo.compTermKeys.get(comp.id);
                if (!def || !tMap) continue;
                const st = def.simType;

                if (st === 'resistor') {
                    const r = Math.max(0.1, Number(comp.resistance ?? def.defaultResistance ?? 1000));
                    stampG(topo.getNodeIdx(tMap['1']), topo.getNodeIdx(tMap['2']), 1 / r);
                } else if (st === 'potentiometer') {
                    const rTot = Math.max(1, Number(comp.resistance ?? def.defaultResistance ?? 10000));
                    const w = Math.max(0.02, Math.min(0.98, Number(comp.wiper ?? def.defaultWiper ?? 0.5)));
                    const n1 = topo.getNodeIdx(tMap['1']);
                    const nW = topo.getNodeIdx(tMap['W']);
                    const n2 = topo.getNodeIdx(tMap['2']);
                    stampG(n1, nW, 1 / (rTot * w));
                    stampG(nW, n2, 1 / (rTot * (1 - w)));
                } else if (st === 'capacitor') {
                    const c = Math.max(1e-12, Number(comp.capacitance ?? def.defaultCapacitance ?? 1e-6));
                    const n1 = topo.getNodeIdx(tMap['1']);
                    const n2 = topo.getNodeIdx(tMap['2']);
                    const geq = c / safeDt;
                    const vPrev = simState.capPrevV[comp.id] || 0;
                    stampG(n1, n2, geq);
                    stampI(n2, n1, geq * vPrev);
                } else if (st === 'inductor') {
                    const l = Math.max(1e-9, Number(comp.inductance ?? def.defaultInductance ?? 0.01));
                    const n1 = topo.getNodeIdx(tMap['1']);
                    const n2 = topo.getNodeIdx(tMap['2']);
                    const geq = safeDt / l;
                    const iPrev = simState.indPrevI[comp.id] || 0;
                    stampG(n1, n2, geq);
                    stampI(n1, n2, iPrev);
                } else if (st === 'isource') {
                    const cur = Number(comp.current ?? def.defaultCurrent ?? 0.02);
                    stampI(topo.getNodeIdx(tMap['N']), topo.getNodeIdx(tMap['P']), cur);
                } else if (st === 'fuse') {
                    const blown = !!simState.fuseBlown[comp.id];
                    const r = blown ? R_SWITCH_OFF : R_SWITCH_ON;
                    stampG(topo.getNodeIdx(tMap['1']), topo.getNodeIdx(tMap['2']), 1 / r);
                } else if (st === 'switch_spst') {
                    const r = comp.closed ? R_SWITCH_ON : R_SWITCH_OFF;
                    stampG(topo.getNodeIdx(tMap['1']), topo.getNodeIdx(tMap['2']), 1 / r);
                } else if (st === 'switch_spdt') {
                    const nC = topo.getNodeIdx(tMap['C']);
                    const nNC = topo.getNodeIdx(tMap['NC']);
                    const nNO = topo.getNodeIdx(tMap['NO']);
                    stampG(nC, nNC, 1 / (comp.closed ? R_SWITCH_OFF : R_SWITCH_ON));
                    stampG(nC, nNO, 1 / (comp.closed ? R_SWITCH_ON : R_SWITCH_OFF));
                } else if (st === 'relay') {
                    const nA1 = topo.getNodeIdx(tMap['A1']);
                    const nA2 = topo.getNodeIdx(tMap['A2']);
                    const nC = topo.getNodeIdx(tMap['C']);
                    const nNC = topo.getNodeIdx(tMap['NC']);
                    const nNO = topo.getNodeIdx(tMap['NO']);
                    stampG(nA1, nA2, 1 / 200);
                    const active = !!simState.relayActive[comp.id];
                    stampG(nC, nNC, 1 / (active ? R_SWITCH_OFF : R_SWITCH_ON));
                    stampG(nC, nNO, 1 / (active ? R_SWITCH_ON : R_SWITCH_OFF));
                } else if (st === 'voltmeter') {
                    stampG(topo.getNodeIdx(tMap['P']), topo.getNodeIdx(tMap['N']), 1 / 1e7);
                } else if (st === 'ammeter') {
                    stampG(topo.getNodeIdx(tMap['P']), topo.getNodeIdx(tMap['N']), 1 / 0.01);
                } else if (st === 'dc_motor') {
                    stampG(topo.getNodeIdx(tMap['P']), topo.getNodeIdx(tMap['N']), 1 / 12);
                } else if (st === 'buzzer') {
                    stampG(topo.getNodeIdx(tMap['P']), topo.getNodeIdx(tMap['N']), 1 / 100);
                } else if (st === 'diode') {
                    const vf = Number(comp.vf ?? def.defaultVf ?? 0.7);
                    stampDiode(topo.getNodeIdx(tMap['A']), topo.getNodeIdx(tMap['K']), vf, R_DIODE_ON);
                } else if (st === 'led') {
                    const vf = Number(comp.vf ?? def.defaultVf ?? 2.0);
                    stampDiode(topo.getNodeIdx(tMap['A']), topo.getNodeIdx(tMap['K']), vf, 15.0);
                } else if (st === 'zener') {
                    const vf = Number(comp.vf ?? def.defaultVf ?? 0.7);
                    const vz = Math.max(1.0, Number(comp.vz ?? def.defaultVz ?? 5.1));
                    const nA = topo.getNodeIdx(tMap['A']);
                    const nK = topo.getNodeIdx(tMap['K']);
                    const vd = vAt(nA) - vAt(nK);
                    if (vd > vf * 0.92) {
                        const g = 1 / R_DIODE_ON;
                        stampG(nA, nK, g); stampI(nA, nK, -vf * g);
                    } else if (vd < -vz * 0.95) {
                        const g = 1 / 5.0;
                        stampG(nA, nK, g); stampI(nA, nK, vz * g);
                    } else {
                        stampG(nA, nK, 1 / R_DIODE_OFF);
                    }
                } else if (st === 'bridge') {
                    const nAC1 = topo.getNodeIdx(tMap['AC1']);
                    const nAC2 = topo.getNodeIdx(tMap['AC2']);
                    const nDCP = topo.getNodeIdx(tMap['DCP']);
                    const nDCN = topo.getNodeIdx(tMap['DCN']);
                    stampDiode(nAC1, nDCP, 0.7, R_DIODE_ON);
                    stampDiode(nAC2, nDCP, 0.7, R_DIODE_ON);
                    stampDiode(nDCN, nAC1, 0.7, R_DIODE_ON);
                    stampDiode(nDCN, nAC2, 0.7, R_DIODE_ON);
                } else if (st === 'optocoupler') {
                    const nA = topo.getNodeIdx(tMap['A']);
                    const nK = topo.getNodeIdx(tMap['K']);
                    const nC = topo.getNodeIdx(tMap['C']);
                    const nE = topo.getNodeIdx(tMap['E']);
                    stampDiode(nA, nK, 1.2, 20.0);
                    const iLed = Math.max(0, (vAt(nA) - vAt(nK) - 1.1) / 20.0);
                    const rCE = iLed > 0.0005 ? 10.0 : R_SWITCH_OFF;
                    stampG(nC, nE, 1 / rCE);
                } else if (st === 'npn') {
                    const nB = topo.getNodeIdx(tMap['B']);
                    const nC = topo.getNodeIdx(tMap['C']);
                    const nE = topo.getNodeIdx(tMap['E']);
                    const vbe = vAt(nB) - vAt(nE);
                    stampDiode(nB, nE, 0.65, 25.0);
                    const rCE = vbe > 0.62 ? Math.max(1.5, 120 / (1 + (vbe - 0.62) * 80)) : R_SWITCH_OFF;
                    stampG(nC, nE, 1 / rCE);
                } else if (st === 'pnp') {
                    const nB = topo.getNodeIdx(tMap['B']);
                    const nE = topo.getNodeIdx(tMap['E']);
                    const nC = topo.getNodeIdx(tMap['C']);
                    const veb = vAt(nE) - vAt(nB);
                    stampDiode(nE, nB, 0.65, 25.0);
                    const rEC = veb > 0.62 ? Math.max(1.5, 120 / (1 + (veb - 0.62) * 80)) : R_SWITCH_OFF;
                    stampG(nE, nC, 1 / rEC);
                } else if (st === 'nmos') {
                    const nG = topo.getNodeIdx(tMap['G']);
                    const nD = topo.getNodeIdx(tMap['D']);
                    const nS = topo.getNodeIdx(tMap['S']);
                    const vth = Number(comp.vth ?? def.defaultVth ?? 2.0);
                    const vgs = vAt(nG) - vAt(nS);
                    const rDS = vgs > vth ? 0.5 : R_SWITCH_OFF;
                    stampG(nD, nS, 1 / rDS);
                    stampG(nG, nS, 1e-10);
                } else if (st === 'pmos') {
                    const nG = topo.getNodeIdx(tMap['G']);
                    const nS = topo.getNodeIdx(tMap['S']);
                    const nD = topo.getNodeIdx(tMap['D']);
                    const vth = Number(comp.vth ?? def.defaultVth ?? 2.0);
                    const vsg = vAt(nS) - vAt(nG);
                    const rSD = vsg > vth ? 0.5 : R_SWITCH_OFF;
                    stampG(nS, nD, 1 / rSD);
                    stampG(nG, nS, 1e-10);
                } else if (st === 'scr') {
                    const nA = topo.getNodeIdx(tMap['A']);
                    const nK = topo.getNodeIdx(tMap['K']);
                    const nG = topo.getNodeIdx(tMap['G']);
                    const vgk = vAt(nG) - vAt(nK);
                    const vak = vAt(nA) - vAt(nK);
                    if (vgk > 0.7 && vak > 0.6) simState.scrLatched[comp.id] = true;
                    if (vak <= 0.1) simState.scrLatched[comp.id] = false;
                    stampG(nA, nK, 1 / (simState.scrLatched[comp.id] ? 1.0 : R_SWITCH_OFF));
                    stampG(nG, nK, 1 / 100);
                } else if (st === 'timer_555') {
                    const nVcc = topo.getNodeIdx(tMap['VCC']);
                    const nGnd = topo.getNodeIdx(tMap['GND']);
                    const nCv  = topo.getNodeIdx(tMap['CV']);
                    const nRst = topo.getNodeIdx(tMap['RST']);
                    const nDis = topo.getNodeIdx(tMap['DIS']);
                    // Internal 3x5k resistor divider (5k VCC->CV, 10k CV->GND)
                    stampG(nVcc, nCv, 1 / 5000);
                    stampG(nCv, nGnd, 1 / 10000);
                    // Weak internal pull-up on active-low RST so floating pin stays enabled
                    stampG(nVcc, nRst, 1 / 100000);
                    // Discharge open-collector transistor to GND when output is LOW
                    const st555 = simState.ic555State[comp.id] || { q: false };
                    const vSup = vAt(nVcc) - vAt(nGnd);
                    const powered = vSup >= 2.0;
                    const disOn = !powered || !st555.q;
                    stampG(nDis, nGnd, 1 / (disOn ? 10.0 : R_SWITCH_OFF));
                } else if (st === 'seg7_cc' || st === 'seg7_ca') {
                    const vf = Number(comp.vf ?? def.defaultVf ?? 2.0);
                    const nCom = topo.getNodeIdx(tMap['COM']);
                    const segIds = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP'];
                    for (const sid of segIds) {
                        const nSeg = topo.getNodeIdx(tMap[sid]);
                        if (st === 'seg7_cc') stampDiode(nSeg, nCom, vf, 15.0);
                        else stampDiode(nCom, nSeg, vf, 15.0);
                    }
                }
            }

            // Stamp voltage sources (independent + controlled)
            for (let k = 0; k < M; k++) {
                const vs = vSources[k];
                const row = N + k;
                let nP = -1, nN = -1, val = 0;

                if (!vs.isControlled) {
                    nP = vs.nP;
                    nN = vs.nN;
                    val = vs.v;
                } else {
                    const { comp, def, tMap } = vs;
                    const st = def.simType;
                    if (st === 'opamp') {
                        const rail = Math.max(3, Number(comp.voltage ?? def.defaultVoltage ?? 12));
                        const vp = vAt(topo.getNodeIdx(tMap['INP']));
                        const vn = vAt(topo.getNodeIdx(tMap['INN']));
                        const raw = (vp - vn) * 200;
                        val = Math.max(-rail, Math.min(rail, raw));
                        nP = topo.getNodeIdx(tMap['OUT']);
                        nN = -1;
                    } else if (st === 'vreg') {
                        const vReg = Number(comp.voltage ?? def.defaultVoltage ?? 5);
                        const vIn = vAt(topo.getNodeIdx(tMap['IN']));
                        const vGnd = vAt(topo.getNodeIdx(tMap['GND']));
                        const head = vIn - vGnd;
                        val = vGnd + (head > 1.5 ? Math.min(vReg, head - 1.2) : Math.max(0, head * 0.5));
                        nP = topo.getNodeIdx(tMap['OUT']);
                        nN = -1;
                    } else if (st.startsWith('logic_')) {
                        const aHi = vAt(topo.getNodeIdx(tMap['A'])) >= 2.2;
                        const bHi = tMap['B'] ? (vAt(topo.getNodeIdx(tMap['B'])) >= 2.2) : false;
                        let outHi = false;
                        if (st === 'logic_and') outHi = aHi && bHi;
                        else if (st === 'logic_or') outHi = aHi || bHi;
                        else if (st === 'logic_not') outHi = !aHi;
                        else if (st === 'logic_nand') outHi = !(aHi && bHi);
                        else if (st === 'logic_nor') outHi = !(aHi || bHi);
                        else if (st === 'logic_xor') outHi = (aHi !== bHi);
                        val = outHi ? 5.0 : 0.0;
                        nP = topo.getNodeIdx(tMap['Y']);
                        nN = -1;
                    } else if (st === 'ff_d') {
                        const dHi = vAt(topo.getNodeIdx(tMap['D'])) >= 2.2;
                        const clkHi = vAt(topo.getNodeIdx(tMap['CLK'])) >= 2.2;
                        const stFF = simState.ffState[comp.id] || { q: false, prevClk: false };
                        if (clkHi && !stFF.prevClk) stFF.q = dHi;
                        stFF.prevClk = clkHi;
                        simState.ffState[comp.id] = stFF;
                        val = stFF.q ? 5.0 : 0.0;
                        nP = topo.getNodeIdx(tMap['Q']);
                        nN = -1;
                    } else if (st === 'timer_555') {
                        const vVcc = vAt(topo.getNodeIdx(tMap['VCC']));
                        const vGnd = vAt(topo.getNodeIdx(tMap['GND']));
                        const vSup = vVcc - vGnd;
                        const st555 = simState.ic555State[comp.id] || { q: false };
                        const powered = vSup >= 2.0;
                        val = powered ? (st555.q ? (vGnd + Math.max(0, vSup - 0.5)) : vGnd) : vGnd;
                        nP = topo.getNodeIdx(tMap['OUT']);
                        nN = -1;
                    }
                }

                if (nP >= 0) { A[nP][row] += 1; A[row][nP] += 1; }
                if (nN >= 0) { A[nN][row] -= 1; A[row][nN] -= 1; }
                A[row][row] += 1e-6; // tiny series stability resistance
                b[row] = val;
            }

            const sol = solveLinearSystem(A, b);
            lastSolution = sol;

            let maxDiff = 0;
            const damp = iter < 4 ? 0.55 : 0.7;
            for (let i = 0; i < N; i++) {
                const nextV = Math.max(-500, Math.min(500, sol[i]));
                const diff = Math.abs(nextV - V[i]);
                if (diff > maxDiff) maxDiff = diff;
                V[i] = V[i] + damp * (nextV - V[i]);
            }
            if (maxDiff < 1e-3 && iter >= 2) break;
        }

        // Save node voltages keyed by Union-Find root
        const nextRootV = {};
        for (const comp of components) {
            const tMap = topo.compTermKeys.get(comp.id);
            if (!tMap) continue;
            for (const k of Object.values(tMap)) {
                const r = topo.find(k);
                const idx = topo.getNodeIdx(k);
                nextRootV[r] = idx >= 0 ? V[idx] : 0;
            }
        }
        simState.nodeVoltagesByRoot = nextRootV;

        // Update reactive histories & derived component display states
        let anyBuzzer = false;
        let anyMotorSpinning = false;
        let maxMotorSpeed = 0;

        for (const comp of components) {
            const def = CATALOG[comp.type];
            const tMap = topo.compTermKeys.get(comp.id);
            if (!def || !tMap) continue;
            const st = def.simType;

            const vOf = (tid) => {
                const idx = topo.getNodeIdx(tMap[tid]);
                return idx >= 0 ? V[idx] : 0;
            };

            if (st === 'capacitor') {
                simState.capPrevV[comp.id] = vOf('1') - vOf('2');
            } else if (st === 'inductor') {
                const l = Math.max(1e-9, Number(comp.inductance ?? def.defaultInductance ?? 0.01));
                const dv = vOf('1') - vOf('2');
                simState.indPrevI[comp.id] = (simState.indPrevI[comp.id] || 0) + (safeDt / l) * dv;
            } else if (st === 'led') {
                const vf = Number(comp.vf ?? def.defaultVf ?? 2.0);
                const vd = vOf('A') - vOf('K');
                const cur = vd > vf * 0.9 ? (vd - vf) / 15.0 : 0;
                const bright = Math.min(1, cur / 0.015);
                simState.compStates[comp.id] = { brightness: bright, current: cur, voltage: vd };
                simState.compCurrents[comp.id] = cur;
            } else if (st === 'clock') {
                const freq = Math.max(0.1, Number(comp.freq ?? def.defaultFreq ?? 1));
                const high = Math.floor(simState.time * freq * 2) % 2 === 0;
                simState.compStates[comp.id] = { high };
            } else if (st.startsWith('logic_')) {
                const outV = vOf('Y');
                simState.compStates[comp.id] = { high: outV >= 2.2, voltage: outV };
            } else if (st === 'voltmeter') {
                const dv = vOf('P') - vOf('N');
                simState.compStates[comp.id] = { voltage: dv };
            } else if (st === 'ammeter') {
                const cur = (vOf('P') - vOf('N')) / 0.01;
                simState.compStates[comp.id] = { current: cur };
                simState.compCurrents[comp.id] = cur;
            } else if (st === 'fuse') {
                const maxI = Math.max(0.05, Number(comp.maxCurrent ?? def.defaultMaxCurrent ?? 1.0));
                if (!simState.fuseBlown[comp.id]) {
                    const cur = Math.abs((vOf('1') - vOf('2')) / R_SWITCH_ON);
                    simState.compCurrents[comp.id] = cur;
                    if (cur > maxI) simState.fuseBlown[comp.id] = true;
                }
                simState.compStates[comp.id] = { blown: !!simState.fuseBlown[comp.id] };
            } else if (st === 'relay') {
                const vRated = Number(comp.voltage ?? def.defaultVoltage ?? 5);
                const dv = Math.abs(vOf('A1') - vOf('A2'));
                const active = dv >= vRated * 0.6;
                simState.relayActive[comp.id] = active;
                simState.compStates[comp.id] = { active, voltage: dv };
            } else if (st === 'nmos') {
                const vth = Number(comp.vth ?? def.defaultVth ?? 2.0);
                simState.compStates[comp.id] = { active: (vOf('G') - vOf('S')) > vth };
            } else if (st === 'pmos') {
                const vth = Number(comp.vth ?? def.defaultVth ?? 2.0);
                simState.compStates[comp.id] = { active: (vOf('S') - vOf('G')) > vth };
            } else if (st === 'optocoupler') {
                const iLed = Math.max(0, (vOf('A') - vOf('K') - 1.1) / 20.0);
                simState.compStates[comp.id] = { active: iLed > 0.0005 };
            } else if (st === 'scr') {
                simState.compStates[comp.id] = { active: !!simState.scrLatched[comp.id] };
            } else if (st === 'dc_motor') {
                const dv = vOf('P') - vOf('N');
                const running = Math.abs(dv) > 1.2;
                if (running) {
                    anyMotorSpinning = true;
                    maxMotorSpeed = Math.max(maxMotorSpeed, Math.min(2.5, Math.abs(dv) / 6));
                }
                simState.compStates[comp.id] = { running, dir: dv >= 0 ? 'CW' : 'CCW', voltage: dv };
                simState.compCurrents[comp.id] = dv / 12;
            } else if (st === 'buzzer') {
                const dv = Math.abs(vOf('P') - vOf('N'));
                const active = dv > 2.0;
                if (active) anyBuzzer = true;
                simState.compStates[comp.id] = { active, voltage: dv };
            } else if (st === 'resistor') {
                const r = Math.max(0.1, Number(comp.resistance ?? def.defaultResistance ?? 1000));
                simState.compCurrents[comp.id] = (vOf('1') - vOf('2')) / r;
            } else if (st === 'timer_555') {
                const vVcc = vOf('VCC');
                const vGnd = vOf('GND');
                const vSup = vVcc - vGnd;
                const powered = vSup >= 2.0;
                const st555 = simState.ic555State[comp.id] || { q: false };
                if (!powered) {
                    st555.q = false;
                } else {
                    const vRst = vOf('RST');
                    const vTrg = vOf('TRG');
                    const vThr = vOf('THR');
                    const vCv  = vOf('CV');
                    const vUpper = vCv > vGnd + 0.2 ? vCv : (vGnd + (2 / 3) * vSup);
                    const vLower = vGnd + 0.5 * (vUpper - vGnd);
                    if (vRst < vGnd + 0.7) {
                        st555.q = false;
                    } else if (vTrg < vLower) {
                        st555.q = true;
                    } else if (vThr > vUpper) {
                        st555.q = false;
                    }
                }
                simState.ic555State[comp.id] = st555;
                simState.compStates[comp.id] = {
                    outHigh: powered && st555.q,
                    powered,
                    voltage: vOf('OUT')
                };
            } else if (st === 'seg7_cc' || st === 'seg7_ca') {
                const vf = Number(comp.vf ?? def.defaultVf ?? 2.0);
                const vCom = vOf('COM');
                const segIds = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP'];
                const segments = {};
                let totalCur = 0;
                for (const sid of segIds) {
                    const vd = st === 'seg7_cc' ? (vOf(sid) - vCom) : (vCom - vOf(sid));
                    const cur = vd > vf * 0.9 ? (vd - vf) / 15.0 : 0;
                    segments[sid] = Math.min(1, cur / 0.012);
                    totalCur += cur;
                }
                simState.compStates[comp.id] = { segments, current: totalCur };
                simState.compCurrents[comp.id] = totalCur;
            }
        }

        simState.buzzerActive = anyBuzzer;
        if (anyMotorSpinning) {
            simState.motorAngle = (simState.motorAngle + safeDt * 6.0 * maxMotorSpeed) % (Math.PI * 2);
        }
    }

    global.ElectronicSolver = {
        createEmptySimState,
        stepElectronicSimulation,
        buildNodeTopology
    };
})(window);
