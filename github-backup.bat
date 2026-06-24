@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul

echo ===================================================
echo   PlotHolding - ระบบสำรองข้อมูลไปยัง GitHub
echo ===================================================
echo.

rem Check if git is initialized
if not exist "%~dp0.git" (
    echo [ERROR] ยังไม่ได้เริ่มระบบ Git ในโฟลเดอร์นี้!
    echo กำลังทำการสร้าง Git Repository ให้คุณ...
    call git init
    echo.
)

rem Check if remote origin is set
call git remote get-url origin >nul 2>&1
if %errorlevel% neq 0 (
    echo [คำเตือน] คุณยังไม่ได้เชื่อมโยงกับ GitHub Repository!
    echo.
    echo กรุณาทำตามขั้นตอนต่อไปนี้:
    echo 1. สร้าง Repository ใหม่ใน GitHub (ไม่ต้องติ๊กถูกเลือก Add .gitignore หรือ README)
    echo 2. คัดลอก URL ของ Repository มา
    echo 3. รันคำสั่งนี้ใน PowerShell/CMD:
    echo    git remote add origin [URL ของคุณ]
    echo.
    echo กดปุ่มใดๆ เพื่อเปิดหน้าคู่มือเพิ่ม URL หรือปิดหน้าต่างนี้...
    pause >nul
    exit /b
)

echo กำลังสแกนไฟล์เพื่อเตรียมการสำรองข้อมูล...
call git add .

rem Get current date and time for commit message
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set datetime=%%I
set commit_msg=สำรองข้อมูลพล็อตเรื่อง: !datetime:~0,4!-!datetime:~4,2!-!datetime:~6,2! !datetime:~8,2!:!datetime:~10,2!

echo.
echo กำลังทำการบันทึกข้อมูล (Commit) ด้วยข้อความ:
echo "%commit_msg%"
call git commit -m "%commit_msg%" >nul 2>&1

echo.
echo กำลังทำการอัปโหลดข้อมูลไปยัง GitHub (Push)...
rem Try pushing to main branch first
call git push origin main
if %errorlevel% neq 0 (
    rem Try master branch as fallback
    call git push origin master
)

if %errorlevel% eq 0 (
    echo.
    echo [สำเร็จ] สำรองข้อมูลไปยัง GitHub เรียบร้อยแล้ว!
) else (
    echo.
    echo [ข้อผิดพลาด] ไม่สามารถส่งข้อมูลไปยัง GitHub ได้!
    echo กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต หรือสิทธิ์การเข้าถึง repository ของคุณ
)

echo.
echo กดปุ่มใดๆ เพื่อปิดหน้าต่างนี้...
pause >nul
exit /b
