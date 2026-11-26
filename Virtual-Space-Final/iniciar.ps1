$ErrorActionPreference = 'Stop'
$required = @('index.html','vr.html','ar.html','libs/aframe.min.js','assets/milky-way.jpg','assets/2k_mercury.jpg','assets/2k_venus_atmosphere.jpg','assets/2k_earth_daymap.jpg','assets/2k_mars.jpg','assets/2k_jupiter.jpg','assets/2k_saturn.jpg','assets/2k_uranus.jpg','assets/2k_neptune.jpg')
foreach ($file in $required) { if (!(Test-Path -LiteralPath (Join-Path $PSScriptRoot $file))) { Write-Host "Arquivo ausente: $file" -ForegroundColor Red; exit 1 } }
# Usa os recursos locais incluidos; nao baixa arquivos ao iniciar a apresentacao.
$root = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
$listener.Start()
$port = $listener.LocalEndpoint.Port
$url = "http://localhost:$port/"
# Inicia um servidor HTTP apenas no proprio computador, em uma porta livre.
$types = @{'.html'='text/html; charset=utf-8';'.css'='text/css; charset=utf-8';'.js'='application/javascript';'.jpg'='image/jpeg';'.png'='image/png';'.dat'='application/octet-stream';'.hiro'='text/plain';'.svg'='image/svg+xml';'.json'='application/json';'.jpeg'='image/jpeg';'.patt'='text/plain';'.wasm'='application/wasm'}
Write-Host "Virtual Space: $url"
Write-Host 'Mantenha esta janela aberta. Ctrl+C encerra o servidor.'
Start-Process $url
# Abre o navegador padrao. O localhost permite solicitar a camera sem certificado HTTPS.
try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 3000; $client.SendTimeout = 15000
      $stream = $client.GetStream()
      $reader = [IO.StreamReader]::new($stream,[Text.Encoding]::ASCII,$false,1024,$true)
      $request = $reader.ReadLine()
      if (!$request -or $request -notmatch '^GET ([^ ]+) HTTP/') { continue }
      $raw = $Matches[1].Split('?')[0]
      do { $line = $reader.ReadLine() } while ($line)
      $relative = [Uri]::UnescapeDataString($raw).TrimStart('/')
      if (!$relative) {$relative='index.html'}
      $path = [IO.Path]::GetFullPath((Join-Path $root $relative))
      $ext = [IO.Path]::GetExtension($path).ToLowerInvariant()
      if ($path.StartsWith($root,[StringComparison]::OrdinalIgnoreCase) -and $types.ContainsKey($ext) -and (Test-Path -LiteralPath $path -PathType Leaf)) {
        $body = [IO.File]::ReadAllBytes($path); $status = '200 OK'; $mime = $types[$ext]
      } else { $body=[Text.Encoding]::UTF8.GetBytes('Arquivo nao encontrado'); $status='404 Not Found'; $mime='text/plain' }
      $header = [Text.Encoding]::ASCII.GetBytes("HTTP/1.1 $status`r`nContent-Type: $mime`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n")
      $stream.Write($header,0,$header.Length); $stream.Write($body,0,$body.Length); $stream.Flush()
    } catch { Write-Host 'Solicitacao encerrada ou invalida.' } finally { $client.Close() }
  }
} finally { $listener.Stop() }
# Responde aos pedidos GET com os arquivos do projeto e encerra cada conexao.
