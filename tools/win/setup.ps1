# NEXORA講座：インストーラー画面の自動撮影を、このWindowsに1回だけセットアップする。
# PowerShell に次の1行を貼って Enter：
#   irm https://raw.githubusercontent.com/akoolsnsproject-beep/nexora-kouza/main/tools/win/setup.ps1 | iex
$ErrorActionPreference = 'Stop'
Write-Host "NEXORA講座：インストーラー画面の自動撮影をセットアップします" -ForegroundColor Cyan
function Has($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
if (-not (Has git)) {
  Write-Host "Git を入れます（確認が出たら「はい」）"
  winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
  $env:Path += ";C:\Program Files\Git\cmd"
}
if (-not (Has py)) {
  Write-Host "Python を入れます"
  winget install --id Python.Python.3.13 -e --source winget --accept-package-agreements --accept-source-agreements
  $env:Path += ";$env:LOCALAPPDATA\Programs\Python\Launcher"
}
$repo = Join-Path $env:USERPROFILE 'nexora-kouza'
if (-not (Test-Path $repo)) { git clone https://github.com/akoolsnsproject-beep/nexora-kouza.git $repo }
Set-Location $repo
git pull -q origin main
py -3 -m pip install --user -q --upgrade pywinauto pillow
if (-not (git config user.email)) {
  git config user.name  "nexora-kouza-bot (Windows)"
  git config user.email "akoolsnsproject-beep@users.noreply.github.com"
}
Write-Host "GitHub に写真を上げるためのログインを確認します（ブラウザが開いたらログイン）"
git push --dry-run origin HEAD:main
$act = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$repo\tools\win\run.ps1`""
$trg = @((New-ScheduledTaskTrigger -Daily -At 12:47), (New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME))
$set = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 1)
$prn = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName 'NEXORA-kouza-installer-shots' -Action $act -Trigger $trg -Settings $set -Principal $prn -Force | Out-Null
Write-Host "登録しました。今からテストで1回撮ります（インストーラーが開いて、自動で閉じます。触らずに待ってください）" -ForegroundColor Green
powershell -NoProfile -ExecutionPolicy Bypass -File "$repo\tools\win\run.ps1" --force
Write-Host "終わりました。結果: $repo\tools\watch\last_windows_run.json" -ForegroundColor Green
