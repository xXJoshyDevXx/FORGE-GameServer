$ErrorActionPreference = 'Stop'
# Resolve only Visual Studio 2022, never a newer incompatible compiler.
$vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio/Installer/vswhere.exe'
if (!(Test-Path $vswhere)) { throw 'Install Visual Studio 2022 Build Tools with Desktop development with C++ (v143) and a Windows SDK.' }
$msbuild = & $vswhere -products * -version '[17.0,18.0)' -requires Microsoft.Component.MSBuild -find 'MSBuild/Current/Bin/MSBuild.exe' | Select-Object -First 1
if (!$msbuild -or !(Test-Path $msbuild)) { throw 'VS 2022 MSBuild not found. Install the v143 C++ toolset and Windows SDK on this runner.' }
# Unique output folder ensures stale binaries cannot make a failed build look successful.
$out = Join-Path $env:RUNNER_TEMP "forge-build-$env:GITHUB_RUN_ID-$env:GITHUB_RUN_ATTEMPT-$env:GITHUB_JOB"
if (Test-Path $out) { Remove-Item -LiteralPath $out -Recurse -Force }
New-Item -ItemType Directory -Path $out | Out-Null
$env:CL = "/DCORE_BUILD_NUMBER=$env:GITHUB_RUN_NUMBER /DCORE_COMMIT=0x$($env:GITHUB_SHA.Substring(0,7))"
& $msbuild Core.sln /t:Rebuild /p:Configuration=Release /p:Platform=x64 /m /v:minimal /nologo /nodeReuse:false "/p:OutDir=$out/"
if ($LASTEXITCODE -ne 0) { throw "Native compilation failed (exit $LASTEXITCODE)" }
foreach ($dll in @('Core.dll','CoreClient.dll','CoreRedirect.dll')) {
  $file = Join-Path $out $dll
  if (!(Test-Path $file) -or (Get-Item $file).Length -eq 0) { throw "Missing or empty compiled DLL: $dll" }
}
if ($env:GITHUB_ENV) { "FORGE_NATIVE_OUTPUT=$out" | Out-File -FilePath $env:GITHUB_ENV -Encoding utf8 -Append }
