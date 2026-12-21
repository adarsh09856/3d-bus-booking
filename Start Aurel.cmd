@echo off
cd /d "%~dp0Source" || exit /b 1
py -3 server.py
if errorlevel 1 pause
