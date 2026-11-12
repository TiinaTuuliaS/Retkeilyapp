@echo off
echo Konkari frontend: http://localhost:5173/?dev=1
call "%~dp0retki.cmd" frontend dev
exit /b %ERRORLEVEL%
