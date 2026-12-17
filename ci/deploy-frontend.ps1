# Copia el resultado de "ng build" a la carpeta desde donde se sirve la página
$origen  = Join-Path $PSScriptRoot "..\dist\frontend-mantenimiento\browser"
$destino = "C:\deploy\frontend"

if (-not (Test-Path $origen)) {
    Write-Error "No existe $origen. Revisa que ng build haya terminado bien."
    exit 1
}

New-Item -ItemType Directory -Force -Path $destino | Out-Null

# /MIR deja el destino idéntico al origen (copia lo nuevo y borra lo viejo)
robocopy $origen $destino /MIR /NFL /NDL /NJH /NJS

# robocopy devuelve de 0 a 7 cuando todo salió bien
if ($LASTEXITCODE -ge 8) {
    Write-Error "Falló la copia (código $LASTEXITCODE)"
    exit 1
}

Write-Host "Despliegue completado en $destino"
exit 0