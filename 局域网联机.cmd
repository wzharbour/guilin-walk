@echo off
setlocal
chcp 65001 >nul
where.exe node.exe >nul 2>&1
if errorlevel 1 (
    echo 未找到 Node.js，请先安装 Node.js 18 或更新版本。
    pause
    exit /b 1
)
node.exe "%~dp0server.cjs" --open --lan
if errorlevel 1 pause
