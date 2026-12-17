@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 Starlight Tree ...
echo 提示：将任意照片放入 photos 文件夹，或在网页右上角点击「文件夹」直接读取本地图片文件夹。
python server.py --open
pause
