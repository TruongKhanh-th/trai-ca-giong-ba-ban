@echo off
cd /d "%~dp0"
git add .
git commit -m "Cap nhat web %date%"
git push origin main
pause