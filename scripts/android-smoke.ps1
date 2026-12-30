[CmdletBinding()]
param(
    [ValidateSet('doctor', 'smoke')][string]$Command = 'doctor',
    [Parameter(Mandatory = $true)][ValidatePattern('^emulator-[0-9]+$')][string]$Serial,
    [string]$Apk = (Join-Path (Split-Path -Parent $PSScriptRoot) 'android/app/build/outputs/apk/debug/app-debug.apk'),
    [string]$Adb = 'adb',
    [switch]$Install,
    [string]$Screenshot
)

$ErrorActionPreference = 'Stop'
$package = 'com.ricohgrcompanion.xm5.debug'
$activity = "$package/com.ricohgrcompanion.MainActivity"
if ($Command -eq 'doctor' -and ($Install -or $Screenshot)) {
    throw 'Install and Screenshot are available only with smoke.'
}

# Quote arguments for the Windows native process command line.
function ConvertTo-SmokeArgument([string]$Value) {
    return '"' + ([regex]::Replace(([regex]::Replace($Value, '(\\*)"', '$1$1\"')), '(\\+)$', '$1$1')) + '"'
}

function Invoke-SmokeAdb {
    param([string[]]$Arguments, [int]$TimeoutSeconds = 20, [switch]$Binary)
    $start = [System.Diagnostics.ProcessStartInfo]::new()
    $start.FileName = $script:adbPath
    $start.Arguments = (@('-s', $Serial) + $Arguments | ForEach-Object {
        ConvertTo-SmokeArgument $_
    }) -join ' '
    $start.UseShellExecute = $false
    $start.CreateNoWindow = $true
    $start.RedirectStandardOutput = $true
    $start.RedirectStandardError = $true
    $process = [System.Diagnostics.Process]::new()
    $process.StartInfo = $start
    $buffer = [System.IO.MemoryStream]::new()
    try {
        if (-not $process.Start()) { throw 'Could not start adb.' }
        $copy = $process.StandardOutput.BaseStream.CopyToAsync($buffer)
        $stderr = $process.StandardError.ReadToEndAsync()
        if (-not $process.WaitForExit($TimeoutSeconds * 1000)) {
            $process.Kill()
            throw "adb timed out after $TimeoutSeconds seconds."
        }
        if (-not $copy.Wait(5000) -or -not $stderr.Wait(5000)) {
            throw 'adb output did not close.'
        }
        if ($process.ExitCode -ne 0) {
            throw "adb failed ($($process.ExitCode)): $($stderr.Result.Trim())"
        }
        $bytes = $buffer.ToArray()
        if ($Binary) { return ,$bytes }
        return [System.Text.Encoding]::UTF8.GetString($bytes).Trim()
    }
    finally {
        $buffer.Dispose()
        $process.Dispose()
    }
}

function Assert-SmokeEmulator {
    $state = Invoke-SmokeAdb -Arguments @('get-state')
    if ($state -ne 'device') { throw 'Target is not online.' }
    $qemu = Invoke-SmokeAdb -Arguments @('shell', 'getprop', 'ro.kernel.qemu')
    if ($qemu -ne '1') { throw 'Target does not report ro.kernel.qemu=1. Refusing device operations.' }
}

function Get-SmokeHierarchy {
    # Some emulator shells cannot write to /dev/tty. Use a unique file and
    # remove only that file, including when the dump or read fails.
    $lastFailure = $null
    foreach ($directory in @('/data/local/tmp', '/sdcard')) {
        $dumpPath = "$directory/ricoh-smoke-$([Guid]::NewGuid().ToString('N')).xml"
        try {
            $result = Invoke-SmokeAdb -Arguments @('shell', 'uiautomator', 'dump', $dumpPath) -TimeoutSeconds 20
            if ($result -notmatch 'UI hier(?:archy|chary) dumped to:') {
                throw 'UI hierarchy dump did not complete.'
            }
            $output = Invoke-SmokeAdb -Arguments @('exec-out', 'cat', $dumpPath) -TimeoutSeconds 20
            $begin = $output.IndexOf('<?xml')
            $end = $output.LastIndexOf('</hierarchy>')
            if ($begin -lt 0 -or $end -lt $begin) { throw 'UI hierarchy was unavailable.' }
            $xml = [System.Xml.XmlDocument]::new()
            $xml.XmlResolver = $null
            $xml.LoadXml($output.Substring($begin, $end + 12 - $begin))
            return ,$xml
        }
        catch {
            $lastFailure = $_.Exception.Message
        }
        finally {
            Invoke-SmokeAdb -Arguments @('shell', 'rm', '-f', $dumpPath) -TimeoutSeconds 20 | Out-Null
        }
    }
    throw "UI hierarchy was unavailable: $lastFailure"
}

function Find-SmokeBounds {
    param([System.Xml.XmlDocument]$Hierarchy, [string]$Label, [bool]$ForTap, [bool]$Heading)
    $nodes = @($Hierarchy.SelectNodes('//node') | Where-Object {
        $_.GetAttribute('package') -eq $package -and
        $_.GetAttribute('enabled') -eq 'true' -and
        ($_.GetAttribute('content-desc') -ceq $Label -or $_.GetAttribute('text') -ceq $Label) -and
        (-not $Heading -or ($_.GetAttribute('text') -ceq $Label -and -not $_.GetAttribute('content-desc')))
    })
    if (-not $ForTap) {
        if ($nodes.Count -gt 0) { return 'present' }
        return $null
    }
    $described = @($nodes | Where-Object { $_.GetAttribute('content-desc') -ceq $Label })
    if ($described.Count -gt 0) { $nodes = $described }
    if ($nodes.Count -gt 1) { throw "Ambiguous UI label: $Label" }
    if ($nodes.Count -eq 0) { return $null }
    $target = $nodes[0]
    while ($target -and $target.Name -eq 'node' -and $target.GetAttribute('clickable') -ne 'true') {
        $target = $target.ParentNode
    }
    if (-not $target -or $target.Name -ne 'node' -or $target.GetAttribute('package') -ne $package) { return $null }
    $bounds = $target.GetAttribute('bounds')
    if ($bounds -notmatch '^\[(\d+),(\d+)\]\[(\d+),(\d+)\]$') { return $null }
    $left, $top, $right, $bottom = [int]$Matches[1], [int]$Matches[2], [int]$Matches[3], [int]$Matches[4]
    if ($right -le $left -or $bottom -le $top) { return $null }
    return "$left,$top,$right,$bottom"
}

function Wait-SmokeLabel {
    param([string]$Label, [switch]$Tap, [switch]$Heading)
    $deadline = [DateTime]::UtcNow.AddSeconds(35)
    $previous = $null
    do {
        $hierarchy = Get-SmokeHierarchy
        $bounds = Find-SmokeBounds -Hierarchy $hierarchy -Label $Label -ForTap ([bool]$Tap) -Heading ([bool]$Heading)
        if ($bounds -and (-not $Tap -or $bounds -eq $previous)) {
            if ($Tap) {
                $coordinates = @($bounds.Split(',') | ForEach-Object { [int]$_ })
                $x = [int][Math]::Floor(($coordinates[0] + $coordinates[2]) / 2)
                $y = [int][Math]::Floor(($coordinates[1] + $coordinates[3]) / 2)
                Invoke-SmokeAdb -Arguments @('shell', 'input', 'tap', "$x", "$y") | Out-Null
            }
            return
        }
        $previous = $bounds
        Start-Sleep -Milliseconds 400
    } while ([DateTime]::UtcNow -lt $deadline)
    throw "Timed out waiting for UI label: $Label"
}

$script:adbPath = (Get-Command -Name $Adb -CommandType Application -ErrorAction Stop).Source
if (-not (Test-Path -LiteralPath $Apk -PathType Leaf)) { throw "Missing debug APK: $Apk" }
$apkPath = (Resolve-Path -LiteralPath $Apk).Path
$hash = (Get-FileHash -LiteralPath $apkPath -Algorithm SHA256).Hash.ToLowerInvariant()
Assert-SmokeEmulator
Write-Output "Emulator $Serial, APK SHA256 $hash"
if ($Command -eq 'doctor') { return }

# Installation is opt-in and preserves app data. Recheck identity before mutation.
if ($Install) {
    Assert-SmokeEmulator
    $result = Invoke-SmokeAdb -Arguments @('install', '-r', $apkPath) -TimeoutSeconds 90
    if ($result -notmatch '(?m)^Success\s*$') { throw "APK install failed: $result" }
}
$paths = Invoke-SmokeAdb -Arguments @('shell', 'pm', 'path', $package)
if ($paths -notmatch '^package:(/[^\s]+)$') { throw 'Expected one installed debug APK. Use -Install if appropriate.' }
$deviceApk = $Matches[1]
if ($deviceApk -notmatch '^/[a-zA-Z0-9_./=+~-]+$') { throw 'Unexpected installed APK path.' }
$installedHash = Invoke-SmokeAdb -Arguments @('shell', 'sha256sum', $deviceApk)
if ($installedHash -notmatch '^([a-fA-F0-9]{64})\s' -or $Matches[1].ToLowerInvariant() -ne $hash) {
    throw 'Installed APK differs from the selected APK. Use -Install to replace it.'
}
Assert-SmokeEmulator
$launch = Invoke-SmokeAdb -Arguments @('shell', 'am', 'start', '-W', '-n', $activity)
if ($launch -notmatch 'Status:\s*ok') { throw "App launch failed: $launch" }
Wait-SmokeLabel 'Create recipe' -Tap
Wait-SmokeLabel 'New recipe' -Heading
Invoke-SmokeAdb -Arguments @('shell', 'input', 'keyevent', 'KEYCODE_BACK') | Out-Null
Wait-SmokeLabel 'Create recipe'
Wait-SmokeLabel 'Field notes' -Tap
Wait-SmokeLabel 'Field notes' -Heading
Wait-SmokeLabel 'Recipes' -Tap
Wait-SmokeLabel 'Recipes' -Heading
Wait-SmokeLabel 'Create recipe'
if ($Screenshot) {
    $png = Invoke-SmokeAdb -Arguments @('exec-out', 'screencap', '-p') -Binary
    if ($png.Length -lt 8 -or [BitConverter]::ToString($png, 0, 8) -ne '89-50-4E-47-0D-0A-1A-0A') {
        throw 'Screenshot is not a PNG.'
    }
    $stream = [System.IO.File]::Open($Screenshot, [System.IO.FileMode]::CreateNew)
    try { $stream.Write($png, 0, $png.Length) } finally { $stream.Dispose() }
    Write-Output "Screenshot saved to $Screenshot"
}
Write-Output 'Smoke PASS: Recipes, New recipe, Back, Field notes, Recipes.'
