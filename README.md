# Employee Hours Calculator (`daily-hours-tracker`)

A daily and monthly attendance hours calculator built with **TanStack Start**, **React 19**, **Tailwind CSS v4**, **shadcn/ui**, and **Recharts**.

---

## Features

- **Punch Log Parsing:** Paste logs or upload `.txt` / `.csv` files; automatically extracts `Staff No` from the header line.
- **Cycle & Target Hours:**
  - **23rd → 22nd** monthly billing cycles.
  - **Apr–Dec:** `8h 40m` full day (`4h 20m` half day); 1st & 3rd Saturdays off.
  - **Jan–Mar:** `8h 18m` full day (`4h 09m` half day); 1st Saturday off (from 2026).
- **Punch Rules:**
  - `LWRK → LWRK`: Lunch break (`12:00–12:30` protected, remainder deducted).
  - `OOUT`: Official out gaps counted as worked time.
  - Other gaps between punch pairs are deducted as off-floor time; odd punch counts are flagged as errors.
  - Tracks late arrivals, early-outs, `< 2h` full-day leaves, and `0.5` day leave per violation beyond 3 in a cycle.
  - Sundays, Holidays, and Off-Saturdays count all worked hours as extra.
- **Per-Staff MO Date Persistence:** Approved MO dates are saved in `localStorage` (`moDatesByStaff`) keyed by `Staff No`, auto-load for that staff number, and can be deleted in the **Insights** tab.
- **Dashboards & Exports:** Attendance Health Meter, Recharts visualizations, Daily Report table, Financial Year/Cycle/Month Insights, Light/Dark theme, optional Hinglish notes, and CSV / Excel / Print exports.

---

## Punch Input Format

```text
Staff No:00212599 FIRST MIDDLE LAST NAME
---------------------------------------------
|Att.    Date|   Time   |   Clock    |Punch |
---------------------------------------------
| 01.10.2025 | 09:43:06 | 3151       | STD  |
| 01.10.2025 | 16:05:33 | 3151       | STD  |
---------------------------------------------
```

Space-separated rows (`dd.mm.yyyy HH:mm:ss clock CODE`) are also supported.

---

## Local Development

```bash
npm install
npm run dev
```

- `npm run build` — Build production Node server bundle into `.output/` (`NITRO_PRESET=node-server`)
- `npm start` — Run the built server (`node .output/server/index.mjs`)
- `npm run lint` — Run ESLint

---

## Running as a LAN Service (RHEL / `systemd`)

`npm run build` outputs a standalone Node.js server at `.output/server/index.mjs`.

### 1. Build on the Server

```bash
cd <PROJECT_DIR>
npm install
npm run build
```

### 2. Configure `/etc/systemd/system/short_hours.service`

Replace `<USER>` and `<PROJECT_DIR>` with your RHEL user and project path:

```ini
[Unit]
Description=Short Hour Tracker
After=network.target

[Service]
Type=simple
User=<USER>
WorkingDirectory=<PROJECT_DIR>
ExecStart=/usr/bin/node <PROJECT_DIR>/.output/server/index.mjs
Restart=always
RestartSec=3
Environment=NODE_ENV=production
Environment=HOST=0.0.0.0
Environment=PORT=4173

[Install]
WantedBy=multi-user.target
```

### 3. Enable & Start

```bash
sudo systemctl daemon-reload
sudo systemctl reset-failed short_hours.service
sudo systemctl enable --now short_hours.service
sudo systemctl status short_hours.service
```

*(If RHEL SELinux returns `203/EXEC` when running from `/home/...`, move the project to `/opt/daily-hours-tracker` or run `sudo restorecon -Rv <PROJECT_DIR>`.)*

### 4. Open Port in `firewalld`

```bash
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload
```

### 5. Access & Updates

- Open `http://<SERVER_LAN_IP>:8080` from any machine on the LAN (find IP with `hostname -I`).
- To deploy updates:
  ```bash
  cd <PROJECT_DIR>
  git pull
  npm install
  npm run build
  sudo systemctl restart short_hours.service
  ```
