# pre_voo.ps1: confere a maquina antes de uma missao longa e autonoma. SO LE; nao muda nada.
#
#   powershell -NoProfile -File docs/game-studio/ferramentas/pre_voo.ps1
#
# Por que existe: na missao do Jogo da Memoria (11/12/2026), as 01h29 o Windows Update
# reiniciou a maquina sozinho (MoUsoCoreWorker, KB5143579). A sessao e o revisor morreram
# e nada andou ate a retomada pelo dono as 05h45: 4h16 das 10h41 da missao. O resto confere
# o que ja travou provas antes (porta ocupada, navegador esquecido, pouca memoria).
#
# Saida: uma linha por item, OK ou ATENCAO, e o que fazer. Sai 1 se houver ATENCAO.
# -Hora H confere o horario ativo como se a missao comecasse as H horas (controle da conta).
param([int]$Hora = -1)

$atencao = 0
function Item($ok, $texto, $acao) {
  if ($ok) { Write-Output ("OK        " + $texto) }
  else { $script:atencao++; Write-Output ("ATENCAO   " + $texto + "  ->  " + $acao) }
}

# 1. Reinicio pendente do Windows Update
$pendente = (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired') -or
            (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending')
Item (-not $pendente) "sem reinicio pendente do Windows" "reinicie ANTES de comecar, ou pause as atualizacoes (Configuracoes > Windows Update > Pausar) durante a missao"

# 2. Horario ativo cobre agora e as proximas 10 horas? (fora dele o Windows reinicia sozinho)
try {
  $ux = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\WindowsUpdate\UX\Settings' -ErrorAction Stop
  $ini = [int]$ux.ActiveHoursStart; $fim = [int]$ux.ActiveHoursEnd
  $h = if ($Hora -ge 0) { $Hora } else { (Get-Date).Hour }
  $cobre = $true
  for ($k = 0; $k -le 10; $k++) {
    $x = ($h + $k) % 24
    $dentro = if ($ini -le $fim) { $x -ge $ini -and $x -lt $fim } else { $x -ge $ini -or $x -lt $fim }
    if (-not $dentro) { $cobre = $false }
  }
  Item $cobre ("horario ativo do Windows Update de {0}h a {1}h cobre as proximas 10 horas" -f $ini, $fim) "o Windows pode reiniciar fora do horario ativo: pause as atualizacoes durante a missao"
} catch { Item $false "horario ativo do Windows Update ilegivel" "confira em Configuracoes > Windows Update > Opcoes avancadas" }

# 3. Memoria disponivel (a trava do navegador pede 700 MB para a vaga 1 e 1.800 para a 2)
$disp = [int](Get-Counter '\Memory\Available MBytes').CounterSamples[0].CookedValue
Item ($disp -ge 1800) ("memoria disponivel {0} MB (duas vagas de navegador a partir de 1.800)" -f $disp) "feche apps pesados que nao sao da missao (o dono decide quais)"

# 4. Navegadores de prova esquecidos (Chrome com perfil temporario de prova)
$orfaos = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -match 'nath_|puppeteer|--headless' })
Item ($orfaos.Count -eq 0) ("navegadores de prova esquecidos: {0}" -f $orfaos.Count) "confira a linha de comando e encerre so os de prova (perfil nath_ ou headless)"

# 5. Portas das provas livres
$portas = 8777, 9201, 9233
$ocup = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $portas -contains $_.LocalPort })
Item ($ocup.Count -eq 0) ("portas de prova livres (" + ($portas -join ', ') + ")") ("ocupadas: " + (($ocup | ForEach-Object { "$($_.LocalPort) pid $($_.OwningProcess)" }) -join '; '))

# 6. Trava do navegador
$trava = & python C:/Users/romul/bin/trava_navegador.py estado 2>$null
Item ($trava -match '^livre') ("trava do navegador: " + $trava) "espere a outra sessao, ou retome se a vaga tiver mais de 40 min"

# 7. Energia: na tomada (a bateria acaba no meio da noite)
try {
  $bat = Get-CimInstance Win32_Battery -ErrorAction Stop | Select-Object -First 1
  if ($bat) { Item ($bat.BatteryStatus -eq 2 -or $bat.BatteryStatus -ge 6) ("energia: status da bateria {0} (2 = na tomada)" -f $bat.BatteryStatus) "ligue na tomada" }
} catch {}

Write-Output ""
if ($atencao) { Write-Output ("{0} item(ns) pedem atencao antes de uma missao longa." -f $atencao); exit 1 }
Write-Output "maquina pronta para uma missao longa."
exit 0
