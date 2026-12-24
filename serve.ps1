# Tiny static file server for Mat Chess (no Node or Python needed).
# Usage: powershell -ExecutionPolicy Bypass -File serve.ps1 [-Port 8377] [-Open]
param([int]$Port = 8377, [switch]$Open)
$root = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\') + '\'
$mime = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'
  '.txt'='text/plain; charset=utf-8'; '.json'='application/json'; '.svg'='image/svg+xml'; '.png'='image/png'; '.bin'='application/octet-stream' }
$listener = New-Object Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
try { $listener.Start() } catch {
  Write-Host "Port $Port is busy. If the game is already running, open http://localhost:$Port/"
  if ($Open) { Start-Process "http://localhost:$Port/" }
  exit 1
}
Write-Host "Mat Chess is running at http://localhost:$Port/  (Ctrl+C to stop)"
if ($Open) { Start-Process "http://localhost:$Port/" }
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext(); $res = $ctx.Response
    try {
      $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
      if ($rel -eq '' -or $rel.EndsWith('/')) { $rel += 'index.html' }
      $path = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $rel))
      $type = $mime[[IO.Path]::GetExtension($path).ToLower()]
      # Only known file types, and only from inside this folder.
      if ($type -and $path.StartsWith($root, 'OrdinalIgnoreCase') -and [IO.File]::Exists($path)) {
        $bytes = [IO.File]::ReadAllBytes($path)
        $res.ContentType = $type; $res.Headers['Cache-Control'] = 'no-cache'
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
      } else { $res.StatusCode = 404 }
    } catch { } finally { try { $res.Close() } catch { } }
  }
} finally { $listener.Stop() }
