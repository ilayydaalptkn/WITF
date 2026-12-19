@echo off
title WITF local server
cd /d "%~dp0"
echo.
echo  WITF - What's In The Fridge
echo  Sunucu: http://127.0.0.1:8080/
echo  Kapatmak icin bu pencerede Ctrl+C
echo.
start "" "http://127.0.0.1:8080/"
python guvenli_sunucu.py
if errorlevel 1 (
  echo Python bulunamadi. VS Code Live Server ile WITF klasorunu acin.
  pause
)