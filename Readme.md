# Electronic Workbench Simulator

A browser-based mixed-signal electronic schematic editor and live circuit simulator built as a self-contained single-file HTML5 app by **Jeffry Lacanglacang**.

**Live Demo:** https://jeffry-lacanglacang.github.io/Electronic-Workbench/

## Features

- **Interactive Schematic Canvas:** Snap-to-grid orthogonal auto-wiring, junction dots, multi-select marquee, drag/rotate/duplicate, undo/redo history, pan & zoom (mouse wheel + touch pinch), and dark/light theme support.
- **Mixed-Signal Live Simulation:** Real-time node voltage calculation, short-circuit protection alerts, live hover **Voltage Probe HUD**, synthesized audio effects (buzzer, horn, switch clicks via Tone.js / Web Audio API), and animated indicators.
- **Properties Inspector:** Edit designator tags, resistance/capacitance/inductance/voltage values, potentiometer/LDR sliders, NE555 operating mode (`astable`, `monostable`, `bistable`), Arduino sketch modes, customizable **Traffic Buzzer Warning (s)** timer, LED/display colors, wire signal color codes, and orientation.
- **Import & Export:**
  - Auto-save and restore sessions from `localStorage`.
  - Export / import schematics as `.json` (supports `showSaveFilePicker` with download fallback).
  - Export schematics as `.png`.
- **Responsive Design:** Tuned for both desktop browsers and mobile/Android viewports with safe-area insets and touch-sized controls.

## Component Library

- **Power & Clock:** 5V/9V/12V/Variable DC supplies, 9V 1A Wall PSU, 5V 20A Switching PSU, VCC Rail, Ground (GND), AC Sine Generator, Clock Pulse Generator.
- **Passives:** Resistor, Potentiometer, Capacitor, Electrolytic Capacitor, Inductor/Coil, Glass Fuse.
- **Switches & Sensors:** Push Buttons (NO/NC), Toggle SPST, Rocker Switch, Tactile Switch, Slide SPDT, DPDT, 4-Bit BCD DIP Switch, Photoresistor (LDR), **IR Obstacle Sensor (`ir_sensor`)**, **Beam-Break Sensor (`beam_sensor`)**, **E-STOP Mushroom (`estop_button`)**.
- **Diodes & LEDs:** 1N4007 Diode, Schottky Diode, Zener Diode, Bridge Rectifier, LED Indicator, RGB LED, 8-LED Bar Graph, **Traffic Light (R/Y/G) (`traffic_light`)**.
- **Transistors & Relays:** NPN (2N2222), PNP (2N3906), N-MOSFET (IRF540), P-MOSFET, SPDT Relay (5V), Op-Amp (LM741).
- **555 & Logic ICs:** NE555 Timer, CD4026 Counter+7Seg, 74LS47 BCD→7Seg, CD4017 Decade Counter, 74LS90 BCD Counter, 74HC595 Shift Register, Logic Gates (AND, OR, NOT, NAND, NOR, XOR, XNOR), D/JK Flip-Flops, 2:1 Multiplexer.
- **Arduino & RF:** Arduino UNO R3, Arduino Mega 2560, nRF24L01+ RF Breakout, Custom PCB.
  - **Arduino Sketch Modes:** `Blink (D13 Onboard LED)`, `LED Chaser (Digital Pins)`, `RF / SPI + WS2812B Signal`, **`Single-Lane Traffic Control (5s Buzzer)`**, and `Power Rails Only (Idle)`.
- **7-Seg & Outputs:** 7-Segment Display (CC/CA/Hex), 16×2 Character LCD, WS2812B LED Strip, Vibratone 350 Horn, Piezo Buzzer, DC Hobby Motor, Incandescent Lamp, Mini Speaker.
- **Meters & Labels:** Voltmeter (DC/AC), Logic Probe, Mini Oscilloscope, Text Annotation.

## Built-In Circuit Templates

Open **File → Circuit Templates** to load any of the 8 ready-to-run circuits:

1. **555 + 4026 → 7-Seg Counter** — NE555 astable clock driving a 0–9 decimal counter and 7-segment display.
2. **NE555 Astable Blinker** — LED blinker with live mini oscilloscope and voltmeter.
3. **DIP → 7447 → 7-Segment** — Interactive 4-bit BCD switch decoding.
4. **555 + 4017 LED Chaser** — 8-LED sequential chaser.
5. **Logic Gates Lab** — AND, OR, XOR, and NOT gate truth-table playground.
6. **NPN Transistor LED Driver** — 2N2222 low-side LED switch.
7. **Basketball Scoreboard (Full)** — Dual-unit Mega 2560 controller + UNO main unit with nRF24L01+ RF link, 16×2 LCDs, WS2812B strip, relay, and Vibratone 350 horn.
8. **Single-Lane Traffic Control** — Unmanned automatic traffic light controller with IR approach sensors (`S_W_IN`, `S_E_IN`), beam-break lane occupancy sensor (`ZONE`), latching E-STOP mushroom (`ESTOP`), West/East **Traffic Light (R/Y/G)** signals, and a customizable 5-second warning buzzer (`BZ1`) with strict mutual-exclusion interlock.

## Single-Lane Traffic Control Pin Mapping (Arduino UNO)

| Signal | Pin | Role |
| --- | --- | --- |
| `S_W_IN` | `A0` | West approach sensor (click in Sim to detect vehicle) |
| `S_E_IN` | `A1` | East approach sensor (click in Sim to detect vehicle) |
| `ZONE` | `A2` | Single-lane occupancy beam-break sensor |
| `ESTOP` | `A3` | Emergency Stop (forces All-Red + fast alarm) |
| `W_RED` / `W_GREEN` | `D8` / `D9` | West Traffic Light signals |
| `E_RED` / `E_GREEN` | `D10` / `D11` | East Traffic Light signals |
| `BUZZER` | `D12` | Pulsed warning buzzer (customizable `1–15 s`, default `5.0 s`) |

### Safety Interlock Sequence
1. **IDLE:** Both West and East signals remain `RED`.
2. **WARN:** When an approach sensor triggers, the opposite direction stays locked `RED` and the warning buzzer pulses for the configured duration (`Traffic Buzzer Warning (s)` in the Inspector).
3. **PASS:** Only after the warning timer completes **and** `ZONE` is clear does the requesting direction turn `GREEN`.
4. **CLEARANCE:** After the vehicle clears the lane, both signals hold `RED` for a `1.5 s` safety buffer before serving the next waiting vehicle.

## Keyboard Shortcuts

- `V` — Select mode
- `W` — Wire mode
- `R` / `Shift+R` — Rotate selected component `+90°` / `-90°`
- `Ctrl+Z` / `Ctrl+Y` — Undo / Redo
- `Ctrl+D` — Duplicate selected
- `Ctrl+S` / `Ctrl+O` — Export / Import project (`.json`)
- `Delete` / `Backspace` — Delete selected
- `Space` (hold) — Pan canvas
- `Esc` — Cancel active wire / clear selection

## Author

Jeffry Lacanglacang &copy; 2026
