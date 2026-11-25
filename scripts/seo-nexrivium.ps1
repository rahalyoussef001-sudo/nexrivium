$ErrorActionPreference = 'Stop'
$profilePath = Join-Path $env:USERPROFILE '.config\claude-seo-nexrivium'
if (!(Test-Path -LiteralPath (Join-Path $profilePath 'google-api.json'))) {
  throw 'The Nexrivium Google SEO profile has not been configured. See docs/GOOGLE-SEO-ACCESS.md.'
}
$previousProfile = $env:CLAUDE_SEO_PROFILE_DIR
$runtime = Join-Path $env:USERPROFILE '.codex\skills\seo\scripts\runtime.py'
$pythonPath = Join-Path $env:USERPROFILE 'AppData\Roaming\uv\python\cpython-3.13-windows-x86_64-none\python.exe'
try {
  $env:CLAUDE_SEO_PROFILE_DIR = $profilePath
  & $pythonPath $runtime @args
  $result = $LASTEXITCODE
}
finally {
  if ($previousProfile) { $env:CLAUDE_SEO_PROFILE_DIR = $previousProfile }
  else { Remove-Item Env:CLAUDE_SEO_PROFILE_DIR -ErrorAction SilentlyContinue }
}
exit $result
