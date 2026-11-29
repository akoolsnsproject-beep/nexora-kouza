# NEXORA講座：インストーラー画面の自動撮影（タスクスケジューラから毎日・ログオン時に呼ばれる）
# 新しい版が出ていないときは、数秒で何もせずに終わる。
$ErrorActionPreference = 'Continue'
$repo = Join-Path $env:USERPROFILE 'nexora-kouza'
$logf = Join-Path $repo 'tools\win\run.log'
$env:PYTHONIOENCODING = 'utf-8'
Set-Location $repo
"=== $(Get-Date -Format 'yyyy-MM-dd HH:mm') ===" | Out-File $logf -Append -Encoding utf8
git checkout -q -- tools/watch 2>&1 | Out-File $logf -Append -Encoding utf8
git pull --rebase -q origin main 2>&1 | Out-File $logf -Append -Encoding utf8
py -3 tools\win\capture_installers.py @args 2>&1 | Out-File $logf -Append -Encoding utf8
$st = git status --porcelain -- docs/img/shots tools/watch
if ($st) {
  git add docs/img/shots tools/watch 2>&1 | Out-File $logf -Append -Encoding utf8
  git commit -q -m "auto: Windows installer screenshots (new version)" 2>&1 | Out-File $logf -Append -Encoding utf8
  git push -q origin HEAD:main 2>&1 | Out-File $logf -Append -Encoding utf8
}
