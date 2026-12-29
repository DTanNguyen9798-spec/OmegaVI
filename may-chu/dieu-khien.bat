@echo off
chcp 65001 >nul
title OmegaVI - Dieu khien may chu
cd /d "%~dp0.."
where node >nul 2>nul
if errorlevel 1 (
  echo Chua cai Node.js 22 tro len.
  pause
  exit /b 1
)
node "%~dp0dieu-khien.js" %*
if errorlevel 1 pause
