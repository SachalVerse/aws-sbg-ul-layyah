$serverJob = Start-Job -Name nextdev -ScriptBlock {
  param($dir)
  Set-Location -LiteralPath $dir
  npm run dev
} -ArgumentList 'C:\Users\Maher Sachal\Desktop\awsbuilderlayyah'

Write-Host 'Waiting for dev server...'
Start-Sleep -Seconds 20

try {
  $r = Invoke-RestMethod -Uri 'http://localhost:3000/api/admin/hero' -Method Get -TimeoutSec 10
  Write-Host "GET /api/admin/hero: $($r | ConvertTo-Json -Depth 5 -Compress)"
} catch {
  Write-Host "Server test failed: $_"
  $output = Receive-Job -Name nextdev
  Write-Host "Server logs: $output"
}
