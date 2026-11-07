param([ValidateSet('dev', 'check', 'test', 'build', 'preview')][string]$Task = 'check')
$ErrorActionPreference = 'Stop'
$cachedNode = 'C:\Users\HP\AppData\Local\npm-cache\_npx\5705de4b80ce9477\node_modules\node\bin\node.exe'
if (Test-Path -LiteralPath $cachedNode) {
  $taskNodePath = $cachedNode
}
else {
  $taskNodePath = (& npm.cmd exec --prefer-offline --yes --package=node@22.22.2 -- node -p process.execPath | Select-Object -Last 1).Trim()
  if ($LASTEXITCODE -ne 0) { throw 'Cannot prepare Node 22.22.2' }
}
if (!(Test-Path -LiteralPath $taskNodePath)) { throw 'Cannot prepare Node 22.22.2' }
$taskPreviousPath = $env:PATH
try {
  $env:PATH = "$(Split-Path -Parent $taskNodePath);$taskPreviousPath"
  $taskNpmRoot = Split-Path -Parent (Get-Command npm.cmd).Source
  & $taskNodePath (Join-Path $taskNpmRoot 'node_modules/npm/bin/npm-cli.js') run $Task
  exit $LASTEXITCODE
}
finally { $env:PATH = $taskPreviousPath }
