# Electronic Workbench

A self-contained, single-file browser-based electronic circuit simulator built with the same snap-to-grid wiring logic, toolbar workflow, collapsible component palette, and floating Properties Inspector as the Motor Control Simulator.

Open `electronic-workbench.html` in any modern desktop or mobile browser—no build step, server, or installation required.

## Highlights

- **61 Electronic Components** across 8 searchable categories, including the **NE555 timer**, **CD4026**, **74LS47**, **CD4017**, logic gates, flip-flops, transistors, relays, passives, meters, a live **mini oscilloscope**, and Common Cathode, Common Anode, and 4-bit Hex **7-segment displays**.
- **6 Built-in Circuit Templates** verified for clean pin routing, polarity, and live simulation without short circuits.
- **Real-time Mixed-Signal Simulation** with union-find equipotential net tracing, short-circuit detection, live voltage probe HUD, and Tone.js / Web Audio sound effects (clicks and piezo buzzer).
- **Color-Coded Orthogonal Wiring** on a 20 px snap-to-grid canvas with 8 wire potentials (`VCC`, `GND`, `SIG`, `CLK`, `DATA`, `OUT`, `AC`, `BUS`), junction dots, undo/redo, marquee multi-select, zoom/pan, and right-click context menus.
- **Responsive & Portable**: Works on desktop and touch devices with safe-area support, dark/light theme toggle, automatic `localStorage` saving, JSON import/export (with `showSaveFilePicker` and download fallback), and PNG schematic export.

## Component Library (61 Total)

| Category | Count | Components |
| :--- | :---: | :--- |
| **Power & Clock** | 8 | 5V DC Supply, 9V Battery, 12V DC Supply, Variable DC Supply, VCC (+V) Rail, Ground (GND), AC Sine Generator, Clock Pulse Gen |
| **Passives** | 6 | Resistor, Potentiometer (RV), Capacitor, Electrolytic Cap, Inductor / Coil, Glass Fuse |
| **Switches & Sensors** | 7 | Push Button NO, Push Button NC, Toggle Switch SPST, Slide Switch SPDT, DPDT Switch, 4-Bit BCD DIP Switch, Photoresistor (LDR) |
| **Diodes & LEDs** | 7 | Diode (1N4007), Schottky Diode, Zener Diode, Bridge Rectifier, LED Indicator, RGB LED (CC), 8-LED Bar Graph |
| **Transistors & Relays** | 6 | NPN Transistor (2N2222), PNP Transistor (2N3906), N-MOSFET (IRF540), P-MOSFET, SPDT Relay (5V), Op-Amp (LM741) |
| **555 & Logic ICs** | 16 | NE555 Timer IC, CD4026 Counter+7Seg, 74LS47 BCD→7Seg, CD4017 Decade Ctr, 74LS90 BCD Counter, 74HC595 Shift Reg, AND Gate, OR Gate, NOT Gate (Inverter), NAND Gate, NOR Gate, XOR Gate, XNOR Gate, D Flip-Flop, JK Flip-Flop, 2:1 Multiplexer |
| **7-Seg & Outputs** | 7 | 7-Segment Display (CC), 7-Segment Display (CA), Hex 7-Seg (Decoded), Piezo Buzzer, DC Hobby Motor, Incandescent Lamp, Mini Speaker |
| **Meters & Labels** | 4 | Voltmeter (DC/AC), Logic Probe, Mini Oscilloscope, Text Annotation |

## Built-in Circuit Templates

Open any template from the **File / Templates** menu in the top toolbar:

1. **555 Timer + CD4026 → 7-Segment Counter** (`counter_7seg`) — NE555 astable oscillator clocking a CD4026 decade counter driving a Common Cathode 7-segment display (`0–9`), complete with reset push button and live oscilloscope.
2. **NE555 Astable LED Blinker + Scope** (`astable_555`) — 9V-powered NE555 timer flashing an LED through a 330 Ω resistor with live voltmeter and oscilloscope traces.
3. **4-Bit DIP Switch → 74LS47 → 7-Segment** (`bcd_7447`) — Interactive 4-bit BCD DIP switch (`1/2/4/8`, initialized to `5`) wired to both a 74LS47 decoder → 7-segment display and a decoded Hex 7-segment display.
4. **555 + CD4017 8-LED Sequential Chaser** (`chaser_4017`) — NE555 clock feeding a CD4017 decade counter driving an 8-LED bar graph in sequence.
5. **Digital Logic Gates Lab** (`logic_lab`) — Parallel test bench for `AND`, `OR`, `XOR`, and `NOT` gates with SPST input switches (`A`, `B`) and logic probes (`P1–P4`).
6. **NPN Transistor LED Driver** (`npn_driver`) — 2N2222 NPN low-side LED switch with base resistor (`RB = 10 kΩ`), collector resistor (`RC = 330 Ω`), and input toggle switch.

## Quick Start

1. Download or open `electronic-workbench.html` in Chrome, Edge, Firefox, or Safari.
2. Open the **File / Templates** menu and pick a starter circuit—for example, **555 Timer + CD4026 → 7-Segment Counter**.
3. Click **Simulate** to run live voltage propagation, waveforms, counters, and audio.
4. Click switches or DIP bits while simulating to interact with the circuit, or stop the simulation to drag components from the left palette, draw wires between terminals, and edit values in the floating **Properties Inspector** (click **Apply** to commit changes).

## Project Data & Storage

- **Auto-Save**: Circuits are automatically saved in your browser's `localStorage` under `ewb_autosave_v1` (theme preference under `ewb_theme_pref`).
- **Import / Export**: Save schematics as `.json` (uses `window.showSaveFilePicker` when supported, with standard file download fallback) or export the canvas as a `.png` image.
- **Note on External CDNs**: Styling (Tailwind CSS 3.4.17) and audio synthesis (Tone.js 14.8.49) load from public CDNs.

## License & Attribution

Electronic Workbench © 2026 Jeffry Lacanglacang.
