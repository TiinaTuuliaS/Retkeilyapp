@echo off
echo Stop the frontend dev server before starting offline preview.
call "%~dp0retki.cmd" frontend build
if errorlevel 1 exit /b %ERRORLEVEL%
echo Konkari offline preview: http://localhost:5173/
call "%~dp0retki.cmd" frontend preview
exit /b %ERRORLEVEL%
