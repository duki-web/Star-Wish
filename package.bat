@echo off
chcp 65001 >nul
cd /d "%~dp0"
call npm.cmd run package
if errorlevel 1 (
  echo 打包失败。请检查 Node.js 是否已安装，并查看上方提示。
  pause
  exit /b 1
)
echo 请将 christmas-tree-pages.zip 上传到 Cloudflare Pages。
pause
