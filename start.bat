@echo off
echo ================================
echo   篮球场分享平台 - 启动
echo ================================
echo.

set ROOT=%~dp0

echo [1/2] 启动后端...
start "篮球场-后端" cmd /k "cd /d %ROOT%server && npm run dev"

timeout /t 3 /nobreak >nul

echo [2/2] 启动前端...
start "篮球场-前端" cmd /k "cd /d %ROOT%client && npm run dev"

echo.
echo 后端: http://localhost:3001
echo 前端: http://localhost:5173
echo.
echo 关闭两个终端窗口即可停止服务。
pause
