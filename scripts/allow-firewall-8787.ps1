# Allow phones on the same Wi-Fi to reach Pally's helper (TCP 8787).
# Right-click PowerShell -> Run as administrator, then:
#   Set-ExecutionPolicy -Scope Process Bypass; .\scripts\allow-firewall-8787.ps1
netsh advfirewall firewall delete rule name="Pally Helper 8787" >$null 2>&1
netsh advfirewall firewall add rule name="Pally Helper 8787" dir=in action=allow protocol=TCP localport=8787 profile=private,domain description="Allow phone on LAN to reach Pally helper"
if ($LASTEXITCODE -eq 0) { Write-Host "OK: inbound TCP 8787 allowed (Private/Domain)." } else { Write-Host "FAILED — run this script as Administrator."; exit 1 }
netsh advfirewall firewall show rule name="Pally Helper 8787"
