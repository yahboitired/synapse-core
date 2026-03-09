# SYNAPSE CORE - Design System

## Brand Identity

### Name
**SYNAPSE CORE**

### Tagline
"Where Intelligence Meets Automation"

### Positioning
The intersection of human intelligence and AI/neural networks for laboratory automation. SYNAPSE CORE represents the neural connection point between scientific research and autonomous systems—where data flows like electrical impulses through a network of interconnected research nodes.

### Brand Essence
- **Precision**: Scientific accuracy in every pixel
- **Innovation**: Cutting-edge technology at the forefront
- **Intelligence**: AI-driven insights and automation
- **Connection**: Seamless integration of systems and teams

---

## Visual Design System

### Color Palette

#### Background Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Background Primary | `#0A0A0F` | Main application background |
| Background Secondary | `#12121A` | Cards, panels, elevated surfaces |
| Background Tertiary | `#1A1A24` | Hover states, subtle differentiation |

#### Accent Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Primary Accent (Electric Cyan) | `#00F0FF` | Primary actions, highlights, active states |
| Secondary Accent (Violet) | `#8B5CF6` | Secondary actions, gradients, ML/AI elements |
| Tertiary Accent (Magenta) | `#FF006E` | Alerts, critical data, autonomous workflows |

#### Semantic Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Success | `#10B981` | Success states, completed tasks, positive metrics |
| Warning | `#F59E0B` | Warnings, pending states, attention needed |
| Error | `#EF4444` | Errors, failures, critical alerts |

#### Text Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Text Primary | `#FFFFFF` | Headings, primary content |
| Text Secondary | `#A1A1AA` | Body text, descriptions |
| Text Tertiary | `#71717A` | Placeholders, disabled text, metadata |

#### Border & Divider
| Token | Value | Usage |
|-------|-------|-------|
| Border | `rgba(255,255,255,0.1)` | Card borders, dividers, separators |
| Border Hover | `rgba(0,240,255,0.3)` | Interactive element borders on hover |
| Glow Primary | `rgba(0,240,255,0.5)` | Cyan glow effects |
| Glow Secondary | `rgba(139,92,246,0.5)` | Violet glow effects |

#### Gradient Definitions
```css
/* Primary Gradient - Cyan to Violet */
--gradient-primary: linear-gradient(135deg, #00F0FF 0%, #8B5CF6 100%);

/* Secondary Gradient - Violet to Magenta */
--gradient-secondary: linear-gradient(135deg, #8B5CF6 0%, #FF006E 100%);

/* Background Gradient - Subtle depth */
--gradient-bg: radial-gradient(ellipse at top, rgba(0,240,255,0.05) 0%, transparent 50%);

/* Card Gradient - Glass effect */
--gradient-card: linear-gradient(180deg, rgba(18,18,26,0.9) 0%, rgba(18,18,26,0.7) 100%);
```

---

### Typography System

#### Font Families
| Token | Font | Usage |
|-------|------|-------|
| Font Primary | `Inter, -apple-system, BlinkMacSystemFont, sans-serif` | All UI text, headings, body |
| Font Mono | `JetBrains Mono, 'Fira Code', monospace` | Code, data values, timestamps |

#### Type Scale
| Token | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| Display | 48px | 1.1 | 700 | Hero titles, panel headers |
| 3xl | 32px | 1.2 | 700 | Section headings |
| 2xl | 24px | 1.3 | 600 | Card titles, subsections |
| xl | 20px | 1.4 | 600 | Widget headers |
| lg | 18px | 1.5 | 500 | Emphasized text |
| base | 16px | 1.6 | 400 | Body text |
| sm | 14px | 1.5 | 400 | Secondary text, labels |
| xs | 12px | 1.4 | 400 | Captions, metadata |
| micro | 11px | 1.3 | 500 | Timestamps, badges |

#### Typography Patterns
```css
/* Heading Pattern */
.heading {
  font-family: 'Inter', sans-serif;
  color: #FFFFFF;
  letter-spacing: -0.02em;
}

/* Monospace Data Pattern */
.data-mono {
  font-family: 'JetBrains Mono', monospace;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

/* Label Pattern */
.label {
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #A1A1AA;
}
```

---

### Spacing System

#### Base Unit: 4px

| Token | Value | Usage |
|-------|-------|-------|
| space-1 | 4px | Tight spacing, icon padding |
| space-2 | 8px | Compact element gaps |
| space-3 | 12px | Small component padding |
| space-4 | 16px | Standard padding, card gaps |
| space-5 | 20px | Medium component spacing |
| space-6 | 24px | Section padding |
| space-8 | 32px | Large gaps, section margins |
| space-10 | 40px | Major section spacing |
| space-12 | 48px | Page-level spacing |
| space-16 | 64px | Hero spacing |
| space-24 | 96px | Major layout divisions |

#### Layout Grid
- **Columns**: 12-column grid
- **Gutter**: 24px
- **Container Max Width**: 1440px
- **Container Padding**: 24px (desktop), 16px (tablet), 12px (mobile)

---

### Shadow System

| Token | Value | Usage |
|-------|-------|-------|
| shadow-sm | `0 1px 2px rgba(0,0,0,0.3)` | Subtle elevation |
| shadow-md | `0 4px 6px rgba(0,0,0,0.4)` | Card elevation |
| shadow-lg | `0 10px 15px rgba(0,0,0,0.5)` | Modal elevation |
| shadow-glow-cyan | `0 0 20px rgba(0,240,255,0.3)` | Cyan glow effect |
| shadow-glow-violet | `0 0 20px rgba(139,92,246,0.3)` | Violet glow effect |

---

## Animation System

### Duration Standards
| Token | Value | Usage |
|-------|-------|-------|
| duration-fast | 150ms | Micro-interactions, hover states |
| duration-normal | 300ms | Standard transitions |
| duration-slow | 500ms | Complex animations |
| duration-slower | 800ms | Page transitions |

### Easing Functions
| Token | Value | Usage |
|-------|-------|-------|
| ease-default | `cubic-bezier(0.4, 0, 0.2, 1)` | Standard transitions |
| ease-in | `cubic-bezier(0.4, 0, 1, 1)` | Exit animations |
| ease-out | `cubic-bezier(0, 0, 0.2, 1)` | Enter animations |
| ease-bounce | `cubic-bezier(0.68, -0.55, 0.265, 1.55)` | Playful interactions |
| ease-spring | `cubic-bezier(0.175, 0.885, 0.32, 1.275)` | Elastic effects |

### Animation Definitions

#### Card Hover
```css
.card-hover {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
              box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 30px rgba(0, 240, 255, 0.15),
              0 0 20px rgba(0, 240, 255, 0.1);
}
```

#### Status Pulse
```css
@keyframes pulse-status {
  0%, 100% {
    opacity: 1;
    box-shadow: 0 0 0 0 rgba(0, 240, 255, 0.7);
  }
  50% {
    opacity: 0.8;
    box-shadow: 0 0 0 8px rgba(0, 240, 255, 0);
  }
}
.status-pulse {
  animation: pulse-status 2s infinite;
}
```

#### Glow Pulse
```css
@keyframes glow-pulse {
  0%, 100% {
    filter: drop-shadow(0 0 5px rgba(0, 240, 255, 0.5));
  }
  50% {
    filter: drop-shadow(0 0 15px rgba(0, 240, 255, 0.8));
  }
}
.glow-pulse {
  animation: glow-pulse 3s ease-in-out infinite;
}
```

#### Fade In Up
```css
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.fade-in-up {
  animation: fade-in-up 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
```

#### Data Stream
```css
@keyframes data-stream {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 200% 50%;
  }
}
.data-stream {
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(0, 240, 255, 0.3) 50%, 
    transparent 100%
  );
  background-size: 200% 100%;
  animation: data-stream 2s linear infinite;
}
```

#### Stagger Children
```css
.stagger-children > * {
  opacity: 0;
  animation: fade-in-up 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
.stagger-children > *:nth-child(1) { animation-delay: 0ms; }
.stagger-children > *:nth-child(2) { animation-delay: 50ms; }
.stagger-children > *:nth-child(3) { animation-delay: 100ms; }
.stagger-children > *:nth-child(4) { animation-delay: 150ms; }
.stagger-children > *:nth-child(5) { animation-delay: 200ms; }
.stagger-children > *:nth-child(6) { animation-delay: 250ms; }
```

---

## Component Library

### Glass Card
```css
.glass-card {
  background: rgba(18, 18, 26, 0.8);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 24px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.glass-card:hover {
  border-color: rgba(0, 240, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 240, 255, 0.1);
}
```

### Primary Button
```css
.btn-primary {
  background: linear-gradient(135deg, #00F0FF 0%, #8B5CF6 100%);
  color: #0A0A0F;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 14px;
  padding: 12px 24px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.btn-primary:hover {
  filter: brightness(1.2);
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.4);
  transform: translateY(-2px);
}
.btn-primary:active {
  transform: translateY(0);
}
```

### Secondary Button
```css
.btn-secondary {
  background: transparent;
  color: #FFFFFF;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  font-size: 14px;
  padding: 12px 24px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.btn-secondary:hover {
  border-color: #00F0FF;
  color: #00F0FF;
  background: rgba(0, 240, 255, 0.1);
}
```

### Input Field
```css
.input-field {
  background: rgba(10, 10, 15, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px 16px;
  color: #FFFFFF;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.input-field::placeholder {
  color: #71717A;
}
.input-field:focus {
  outline: none;
  border-color: #00F0FF;
  box-shadow: 0 0 0 3px rgba(0, 240, 255, 0.2);
}
```

### Status Badge
```css
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.badge-success {
  background: rgba(16, 185, 129, 0.15);
  color: #10B981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}
.badge-warning {
  background: rgba(245, 158, 11, 0.15);
  color: #F59E0B;
  border: 1px solid rgba(245, 158, 11, 0.3);
}
.badge-error {
  background: rgba(239, 68, 68, 0.15);
  color: #EF4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
}
.badge-active {
  background: rgba(0, 240, 255, 0.15);
  color: #00F0FF;
  border: 1px solid rgba(0, 240, 255, 0.3);
}
```

### Status Indicator Dot
```css
.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.status-dot.active {
  background: #00F0FF;
  box-shadow: 0 0 8px rgba(0, 240, 255, 0.8);
  animation: pulse-status 2s infinite;
}
.status-dot.success {
  background: #10B981;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
}
.status-dot.warning {
  background: #F59E0B;
  box-shadow: 0 0 8px rgba(245, 158, 11, 0.6);
}
.status-dot.error {
  background: #EF4444;
  box-shadow: 0 0 8px rgba(239, 68, 68, 0.6);
}
```

### Navigation Item
```css
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  color: #A1A1AA;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
}
.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #FFFFFF;
}
.nav-item.active {
  background: rgba(0, 240, 255, 0.1);
  color: #00F0FF;
  border-left: 3px solid #00F0FF;
}
```

### Data Table
```css
.data-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}
.data-table th {
  padding: 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #A1A1AA;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.data-table td {
  padding: 16px;
  font-size: 14px;
  color: #FFFFFF;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.data-table tr:hover td {
  background: rgba(255, 255, 255, 0.02);
}
```

### Chart Components

#### Line Chart
```css
.chart-line {
  stroke: url(#gradient-cyan-violet);
  stroke-width: 2;
  fill: none;
  filter: drop-shadow(0 0 4px rgba(0, 240, 255, 0.5));
}
.chart-area {
  fill: url(#gradient-area);
  opacity: 0.3;
}
```

#### Bar Chart
```css
.chart-bar {
  fill: url(#gradient-cyan-violet);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.chart-bar:hover {
  filter: brightness(1.2);
}
```

### Progress Bar
```css
.progress-bar {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}
.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #00F0FF 0%, #8B5CF6 100%);
  border-radius: 4px;
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}
```

### Toggle Switch
```css
.toggle-switch {
  width: 48px;
  height: 24px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  position: relative;
  cursor: pointer;
  transition: background 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.toggle-switch.active {
  background: linear-gradient(135deg, #00F0FF 0%, #8B5CF6 100%);
}
.toggle-switch::after {
  content: '';
  position: absolute;
  width: 20px;
  height: 20px;
  background: #FFFFFF;
  border-radius: 50%;
  top: 2px;
  left: 2px;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.toggle-switch.active::after {
  transform: translateX(24px);
}
```

---

## Layout Specifications

### Dashboard Layout Structure

```
+-------------------------------------------------------------+
|  HEADER (64px)                                              |
|  Logo | Search | Notifications | User Profile               |
+----------+--------------------------------------------------+
|          |                                                  |
|  SIDEBAR |  MAIN CONTENT AREA                               |
|  (240px) |  (flex: 1)                                       |
|          |                                                  |
|  Navigation|  +------------------------------------------+  |
|  Menu    |  |  PANEL HEADER                            |  |
|          |  |  Title | Breadcrumbs | Actions           |  |
|          |  +------------------------------------------+  |
|          |  +--------------+  +--------------+            |
|          |  |   WIDGET 1   |  |   WIDGET 2   |            |
|          |  |              |  |              |            |
|          |  +--------------+  +--------------+            |
|          |  +------------------------------------------+  |
|          |  |            WIDGET 3 (FULL WIDTH)         |  |
|          |  |                                          |  |
|          |  +------------------------------------------+  |
|          |                                                  |
+----------+--------------------------------------------------+
```

### Panel Layout Patterns

#### 2-Column Grid
```css
.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}
```

#### 3-Column Grid
```css
.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
```

#### 4-Column Grid
```css
.grid-4 {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}
```

#### Responsive Breakpoints
| Breakpoint | Width | Grid Columns |
|------------|-------|--------------|
| Mobile | < 640px | 1 column |
| Tablet | 640px - 1024px | 2 columns |
| Desktop | 1024px - 1440px | 3-4 columns |
| Large | > 1440px | 4 columns |

---

## Panel Specifications

### 1. ADMINISTRATION NEXUS

**Purpose**: User management, permissions, system monitoring

**Layout**:
```
+-------------------------------------------------------------+
|  ADMINISTRATION NEXUS                    [Settings] [Help]  |
|  System Configuration & User Management                       |
+-------------------------------------------------------------+
|  +---------------------+  +-----------------------------+   |
|  |   USER OVERVIEW     |  |   SYSTEM HEALTH             |   |
|  |   +-----+-----+     |  |   +-----+-----+-----+       |   |
|  |   |Total|Active|     |  |   | CPU | RAM |Disk |       |   |
|  |   | 248 | 186 |     |  |   | 42% | 68% | 54% |       |   |
|  |   +-----+-----+     |  |   +-----+-----+-----+       |   |
|  +---------------------+  +-----------------------------+   |
|  +-----------------------------------------------------+    |
|  |   USER MANAGEMENT TABLE                             |    |
|  |   [Search] [Filter v] [+ Add User]                  |    |
|  |   +----------+----------+----------+----------+     |    |
|  |   | Name     | Role     | Status   | Actions  |     |    |
|  |   +----------+----------+----------+----------+     |    |
|  |   | ...      | ...      | ...      | ...      |     |    |
|  |   +----------+----------+----------+----------+     |    |
|  +-----------------------------------------------------+    |
|  +---------------------+  +-----------------------------+   |
|  |   ROLE PERMISSIONS  |  |   ACTIVITY LOG              |   |
|  |                     |  |   Recent system events...   |   |
|  +---------------------+  +-----------------------------+   |
+-------------------------------------------------------------+
```

**Key Components**:
- User stats cards (Total, Active, Pending, Suspended)
- System health monitors (CPU, RAM, Disk usage)
- User management table with search/filter
- Role permissions matrix
- Activity log with timestamps

---

### 2. RESEARCH NEXUS

**Purpose**: Lab connections, collaborations, research flows

**Layout**:
```
+-------------------------------------------------------------+
|  RESEARCH NEXUS                          [New Project] [+]  |
|  Laboratory Connections & Collaboration Hub                   |
+-------------------------------------------------------------+
|  +-----------------------------------------------------+    |
|  |   ACTIVE RESEARCH NETWORK (Graph Visualization)     |    |
|  |   [Nodes: Labs | Edges: Collaborations]             |    |
|  |                                                     |    |
|  |         o---------o                                 |    |
|  |        /|\       /|\                                |    |
|  |       o-o-o-----o-o-o                               |    |
|  |        \|/       \|/                                |    |
|  |         o---------o                                 |    |
|  |                                                     |    |
|  +-----------------------------------------------------+    |
|  +---------------------+  +-----------------------------+   |
|  |   ACTIVE PROJECTS   |  |   COLLABORATION REQUESTS    |   |
|  |   +-------------+   |  |   +---------------------+   |   |
|  |   | Project A   |   |  |   | o Lab X requests... |   |   |
|  |   | ##########  |   |  |   | o Lab Y invites...  |   |   |
|  |   | 8/10 tasks  |   |  |   +---------------------+   |   |
|  |   +-------------+   |  |                             |   |
|  +---------------------+  +-----------------------------+   |
|  +-----------------------------------------------------+    |
|  |   RESEARCH FLOW PIPELINE                            |    |
|  |   [Stage 1] -> [Stage 2] -> [Stage 3] -> [Complete] |    |
|  |   Planning    Design     Execution    Analysis      |    |
|  +-----------------------------------------------------+    |
+-------------------------------------------------------------+
```

**Key Components**:
- Network graph visualization (D3.js or similar)
- Active projects list with progress
- Collaboration request inbox
- Research pipeline stages
- Lab connection status indicators

---

### 3. SIMULATION CORE

**Purpose**: Simulations, data sources, ML models

**Layout**:
```
+-------------------------------------------------------------+
|  SIMULATION CORE                         [New Sim] [Import] |
|  Simulation Engine & Machine Learning Models                  |
+-------------------------------------------------------------+
|  +---------------------+  +-----------------------------+   |
|  |   ACTIVE SIMULATIONS|  |   MODEL PERFORMANCE         |   |
|  |   +-------------+   |  |   +---------------------+   |   |
|  |   | Running: 12 |   |  |   | Accuracy: 94.2% ^   |   |   |
|  |   | Queued:  5  |   |  |   | Loss: 0.023 v       |   |   |
|  |   | Complete: 89|   |  |   | Epoch: 156/200      |   |   |
|  |   +-------------+   |  |   +---------------------+   |   |
|  +---------------------+  +-----------------------------+   |
|  +-----------------------------------------------------+    |
|  |   SIMULATION QUEUE                                  |    |
|  |   +----------+----------+----------+----------+     |    |
|  |   | Name     | Status   | Progress | ETA      |     |    |
|  |   +----------+----------+----------+----------+     |    |
|  |   | Sim-001  | Running  | ######   | 4m 32s   |     |    |
|  |   | Sim-002  | Queued   | -------- | --:--    |     |    |
|  |   +----------+----------+----------+----------+     |    |
|  +-----------------------------------------------------+    |
|  +---------------------+  +-----------------------------+   |
|  |   DATA SOURCES      |  |   ML MODELS                 |   |
|  |   [Connected: 8]    |  |   [Deployed: 5]             |   |
|  |   o Database A      |  |   o Neural Net v2.3         |   |
|  |   o API Stream B    |  |   o Classifier v1.8         |   |
|  |   o File System C   |  |   o Regressor v3.1          |   |
|  +---------------------+  +-----------------------------+   |
+-------------------------------------------------------------+
```

**Key Components**:
- Simulation status cards
- Real-time performance metrics
- Queue management table
- Data source connections
- ML model registry
- Training progress visualization

---

### 4. CLOUD LAB ORCHESTRATOR

**Purpose**: Experiment scheduling, protocol translation

**Layout**:
```
+-------------------------------------------------------------+
|  CLOUD LAB ORCHESTRATOR                  [Schedule] [Run]   |
|  Experiment Scheduling & Protocol Management                  |
+-------------------------------------------------------------+
|  +-----------------------------------------------------+    |
|  |   SCHEDULE CALENDAR / TIMELINE                      |    |
|  |   Mon    Tue    Wed    Thu    Fri    Sat    Sun     |    |
|  |   +---+  +---+  +---+  +---+  +---+  +---+  +---+   |    |
|  |   |###|  |   |  |###|  |###|  |   |  |   |  |   |   |    |
|  |   |EXP|  |   |  |EXP|  |EXP|  |   |  |   |  |   |   |    |
|  |   +---+  +---+  +---+  +---+  +---+  +---+  +---+   |    |
|  +-----------------------------------------------------+    |
|  +---------------------+  +-----------------------------+   |
|  |   UPCOMING EXPERIMENTS                              |   |
|  |   +---------------------------------------------+   |   |
|  |   | 09:00 - Protocol Translation Test           |   |   |
|  |   | 14:00 - Sample Analysis Batch #2847         |   |   |
|  |   | 16:30 - Calibration Sequence                |   |   |
|  |   +---------------------------------------------+   |   |
|  +---------------------+  +-----------------------------+   |
|  +---------------------+  +-----------------------------+   |
|  |   PROTOCOL LIBRARY  |  |   TRANSLATION STATUS        |   |
|  |   [Search protocols]|  |   +---------------------+   |   |
|  |   o PCR Protocol    |  |   | EN -> ML: [x] Ready |   |   |
|  |   o Sequencing      |  |   | ML -> HW: [o] Pend  |   |   |
|  |   o Analysis        |  |   | HW -> EX: [-] Wait  |   |   |
|  +---------------------+  +-----------------------------+   |
+-------------------------------------------------------------+
```

**Key Components**:
- Weekly schedule calendar
- Upcoming experiments list
- Protocol library with search
- Translation pipeline status
- Resource allocation view
- Conflict detection alerts

---

### 5. HARDWARE SYNAPSE

**Purpose**: Hardware components, workstations, control software

**Layout**:
```
+-------------------------------------------------------------+
|  HARDWARE SYNAPSE                        [Add Device] [G]   |
|  Laboratory Hardware & Control Systems                        |
+-------------------------------------------------------------+
|  +---------------------+  +-----------------------------+   |
|  |   HARDWARE OVERVIEW |  |   SYSTEM STATUS             |   |
|  |   +-----+-----+-----+|  |   +---------------------+   |   |
|  |   |Total|Online|Off ||  |   | All Systems: [x] OK |   |   |
|  |   | 47  |  45  | 2  ||  |   | Uptime: 99.97%      |   |   |
|  |   +-----+-----+-----+|  |   | Last Issue: 3d ago  |   |   |
|  +---------------------+  +-----------------------------+   |
|  +-----------------------------------------------------+    |
|  |   HARDWARE INVENTORY                                |    |
|  |   [Filter: All v] [Search]                          |    |
|  |   +----------+----------+----------+----------+     |    |
|  |   | Device   | Type     | Status   | Control  |     |    |
|  |   +----------+----------+----------+----------+     |    |
|  |   | Workst-1 | Robot    | [o] Online | [Start]|     |    |
|  |   | Analyz-3 | Sensor   | [o] Online | [Config]|    |    |
|  |   | Pipet-7  | Liquid   | [o] Offline| [Diagnose]|   |    |
|  |   +----------+----------+----------+----------+     |    |
|  +-----------------------------------------------------+    |
|  +---------------------+  +-----------------------------+   |
|  |   CONTROL SOFTWARE  |  |   WORKSTATION MAP           |   |
|  |   Versions:         |  |   [Visual floor plan        |   |
|  |   o Firmware: v2.4.1|  |    with device positions]   |   |
|  |   o Driver: v1.8.0  |  |                             |   |
|  |   o API: v3.2.0     |  |                             |   |
|  +---------------------+  +-----------------------------+   |
+-------------------------------------------------------------+
```

**Key Components**:
- Hardware statistics (total, online, offline)
- System status dashboard
- Hardware inventory table
- Device control buttons
- Software version tracking
- Visual workstation map/floor plan
- Diagnostic tools

---

### 6. AUTONOMOUS ORCHESTRATOR

**Purpose**: Autonomous workflows, pricing, roadmaps

**Layout**:
```
+-------------------------------------------------------------+
|  AUTONOMOUS ORCHESTRATOR                 [New Workflow] [+] |
|  AI-Driven Workflow Automation & Strategic Planning           |
+-------------------------------------------------------------+
|  +---------------------+  +-----------------------------+   |
|  |   WORKFLOW STATUS   |  |   COST ANALYTICS            |   |
|  |   +-----+-----+-----+|  |   +---------------------+   |   |
|  |   |Active|Idle|Error||  |   | Monthly: $12,450    |   |   |
|  |   |  8   |  3 |  0  ||  |   | Savings: 23% ^      |   |   |
|  |   +-----+-----+-----+|  |   | vs. Manual          |   |   |
|  +---------------------+  +-----------------------------+   |
|  +-----------------------------------------------------+    |
|  |   ACTIVE AUTONOMOUS WORKFLOWS                       |    |
|  |   +----------+----------+----------+----------+     |    |
|  |   | Workflow | Status   | Progress | Actions  |     |    |
|  |   +----------+----------+----------+----------+     |    |
|  |   | Auto-Samp| Running  | ######## | [Pause]  |     |    |
|  |   | QC-Check | Running  | ######   | [Pause]  |     |    |
|  |   | ReportGen| Idle     | -------- | [Start]  |     |    |
|  |   +----------+----------+----------+----------+     |    |
|  +-----------------------------------------------------+    |
|  +---------------------+  +-----------------------------+   |
|  |   PRICING TIERS     |  |   ROADMAP                   |   |
|  |   +-------------+   |  |   +---------------------+   |   |
|  |   | Basic       |   |  |   | Q1 2025: ML v3.0    |   |   |
|  |   | Pro    #### |   |  |   | Q2 2025: Auto-Scale |   |   |
|  |   | Enterprise  |   |  |   | Q3 2025: Neural Opt |   |   |
|  |   +-------------+   |  |   | Q4 2025: Full Auto  |   |   |
|  +---------------------+  +-----------------------------+   |
+-------------------------------------------------------------+
```

**Key Components**:
- Workflow status counters
- Cost analytics dashboard
- Active workflows table with controls
- Pricing tier comparison
- Quarterly roadmap timeline
- Efficiency metrics
- Automation ROI calculator

---

## Iconography

### Icon Set
- **Library**: Lucide React or Phosphor Icons
- **Size Scale**: 16px, 20px, 24px, 32px
- **Stroke Width**: 1.5px (default), 2px (emphasis)

### Panel Icons
| Panel | Icon | Color |
|-------|------|-------|
| Administration Nexus | Shield | #00F0FF |
| Research Nexus | Network | #8B5CF6 |
| Simulation Core | Cpu | #00F0FF |
| Cloud Lab Orchestrator | Cloud | #8B5CF6 |
| Hardware Synapse | Microchip | #00F0FF |
| Autonomous Orchestrator | Bot | #FF006E |

---

## Accessibility

### Contrast Requirements
- Text Primary on Background Primary: 21:1
- Text Secondary on Background Primary: 7.5:1
- Primary Accent on Background Primary: 11:1

### Focus States
```css
:focus-visible {
  outline: 2px solid #00F0FF;
  outline-offset: 2px;
}
```

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Implementation Notes

### CSS Custom Properties
```css
:root {
  /* Colors */
  --bg-primary: #0A0A0F;
  --bg-secondary: #12121A;
  --bg-tertiary: #1A1A24;
  --accent-primary: #00F0FF;
  --accent-secondary: #8B5CF6;
  --accent-tertiary: #FF006E;
  --success: #10B981;
  --warning: #F59E0B;
  --error: #EF4444;
  --text-primary: #FFFFFF;
  --text-secondary: #A1A1AA;
  --text-tertiary: #71717A;
  --border: rgba(255, 255, 255, 0.1);

  /* Typography */
  --font-primary: 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-24: 96px;

  /* Animation */
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
}
```

### Tech Stack Recommendations
- **Framework**: React + TypeScript
- **Styling**: Tailwind CSS + Custom CSS Variables
- **UI Components**: shadcn/ui or Radix UI
- **Charts**: Recharts or D3.js
- **Icons**: Lucide React
- **Animations**: Framer Motion

---

*Document Version: 1.0*
*Last Updated: 2024*
*SYNAPSE CORE - Where Intelligence Meets Automation*
