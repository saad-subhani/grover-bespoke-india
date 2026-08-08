@echo off
setlocal
set ROOT=%~dp0
start "Grover Backend (port 4000)" cmd /k "cd /d "%ROOT%server" && node src/index.js"
start "Grover Frontend (port 5173)" cmd /k "cd /d "%ROOT%" && npm run dev"
