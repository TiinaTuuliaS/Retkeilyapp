@echo off
call "%~dp0retki.cmd" backend start:dev
exit /b %ERRORLEVEL%
