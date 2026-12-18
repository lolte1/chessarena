@echo off
rem Public link for friends via Cloudflare Tunnel (free, no account).
rem Install once:  winget install --id Cloudflare.cloudflared
rem Keep start.bat running, then run this file and send friends the https://....trycloudflare.com link it prints.
cloudflared tunnel --url http://localhost:3000
pause
