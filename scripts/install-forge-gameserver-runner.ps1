# One-time Windows runner registration for the FORGE-GameServer fork.
# Requires GitHub CLI (gh) authenticated with permission to administer this repo.
# Does not remove, replace, or reconfigure the existing FORGE runners.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$repo = 'xXJoshyDevXx/FORGE-GameServer'
$runnerDir = Join-Path $env:USERPROFILE 'forge-gameserver-runner'

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw 'GitHub CLI (gh) is missing. Install it before using this script.'
}
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
  throw 'Ollama is missing. Install it and pull qwen2.5-coder:7b first.'
}
& ollama show qwen2.5-coder:7b | Out-Null
if ($LASTEXITCODE -ne 0) {
  throw 'Missing local model. Run: ollama pull qwen2.5-coder:7b'
}
if (-not (Test-Path $runnerDir)) {
  New-Item -ItemType Directory -Path $runnerDir | Out-Null
}
$runnerConfig = Join-Path $runnerDir '.runner'
if (-not (Test-Path $runnerConfig)) {
  $release = & gh api repos/actions/runner/releases/latest | ConvertFrom-Json
  if ($LASTEXITCODE -ne 0) { throw 'Could not check the GitHub runner release.' }
  $asset = $release.assets | Where-Object { $_.name -match '^actions-runner-win-x64-.*\.zip$' } | Select-Object -First 1
  if (-not $asset) { throw 'GitHub did not return a Windows x64 runner release.' }
  $zip = Join-Path $env:TEMP $asset.name
  Write-Host 'Downloading the official GitHub Actions runner...'
  Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $zip -UseBasicParsing
  Expand-Archive -Path $zip -DestinationPath $runnerDir -Force
  Remove-Item $zip -Force
  $token = & gh api --method POST "repos/$repo/actions/runners/registration-token" --jq .token
  if ($LASTEXITCODE -ne 0 -or -not $token) {
    throw 'Unable to request a runner registration token. Check gh auth status.'
  }
  Push-Location $runnerDir
  try {
    & .\config.cmd --unattended --url "https://github.com/$repo" --token $token --name 'FORGE-GAMESERVER-AI' --labels 'forge-ai' --work '_work'
    if ($LASTEXITCODE -ne 0) { throw 'Runner registration failed.' }
  }
  finally { Pop-Location }
}
Write-Host 'FORGE native game-server runner is ready.'
Write-Host 'Keep this window open while the runner is needed.'
Push-Location $runnerDir
try { & .\run.cmd }
finally { Pop-Location }
