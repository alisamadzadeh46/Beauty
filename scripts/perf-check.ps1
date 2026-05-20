# scripts/perf-check.ps1 — Local performance smoke test.
#
# Measures three things the RFP asks for:
#   1. API p95 < 300ms (worst-case < 800ms)
#   2. Redis cache hit ratio (X-Cache: HIT)
#   3. Cache-Control headers on /media/ and /_next/static/
#
# Run:
#   PowerShell -ExecutionPolicy Bypass -File .\scripts\perf-check.ps1

[CmdletBinding()]
param(
    [string]$BaseUrl = "http://localhost",
    [int]$Samples = 20
)

$ErrorActionPreference = "Continue"

function Time-It([string]$Url) {
    # Returns [pscustomobject]@{ ms, cache, status }
    try {
        $sw  = [Diagnostics.Stopwatch]::StartNew()
        $res = Invoke-WebRequest $Url -UseBasicParsing -TimeoutSec 10
        $sw.Stop()
        return [pscustomobject]@{
            ms     = [int]$sw.Elapsed.TotalMilliseconds
            cache  = if ($res.Headers.'X-Cache') { $res.Headers.'X-Cache' } else { "-" }
            status = $res.StatusCode
        }
    } catch {
        return [pscustomobject]@{ ms = -1; cache = "ERR"; status = 0 }
    }
}

function Percentile([int[]]$values, [double]$p) {
    if ($values.Count -eq 0) { return 0 }
    $sorted = $values | Sort-Object
    $i = [Math]::Min($sorted.Count - 1, [int][Math]::Ceiling(($p / 100.0) * $sorted.Count) - 1)
    return $sorted[$i]
}

function Banner([string]$Title) {
    Write-Host ""
    Write-Host "=========================================="  -ForegroundColor Cyan
    Write-Host ("  $Title") -ForegroundColor Cyan
    Write-Host "==========================================" -ForegroundColor Cyan
}

# ----------------------------------------------------------- 1. API timings
Banner "1/4  API response times ($Samples samples)"

$endpoints = @(
    "/api/v1/catalog/products/",
    "/api/v1/catalog/products/featured/",
    "/api/v1/catalog/categories/tree/",
    "/api/v1/catalog/brands/",
    "/api/v1/content/banners/",
    "/api/v1/stories/"
)

foreach ($ep in $endpoints) {
    $url = $BaseUrl + $ep
    $times  = @()
    $hits   = 0
    $misses = 0
    for ($i = 0; $i -lt $Samples; $i++) {
        $r = Time-It $url
        if ($r.ms -ge 0) {
            $times += $r.ms
            if ($r.cache -eq "HIT")  { $hits++ }
            if ($r.cache -eq "MISS") { $misses++ }
        }
    }
    if ($times.Count -gt 0) {
        $avg = [int](($times | Measure-Object -Average).Average)
        $p95 = Percentile $times 95
        $max = ($times | Measure-Object -Maximum).Maximum
        $p95Color = if ($p95 -lt 300) { "Green" } elseif ($p95 -lt 800) { "Yellow" } else { "Red" }
        Write-Host ("  {0,-44} avg={1,4}ms  p95={2,4}ms  max={3,4}ms  HIT={4}/{5}" `
            -f $ep, $avg, $p95, $max, $hits, $Samples) -ForegroundColor $p95Color
    } else {
        Write-Host ("  {0,-44} FAILED" -f $ep) -ForegroundColor Red
    }
}

# ----------------------------------------------------------- 2. Cold vs warm
Banner "2/4  Cold vs warm cache (single request)"

$cold = Time-It ($BaseUrl + "/api/v1/catalog/products/?_=cachebust")
$warm = Time-It ($BaseUrl + "/api/v1/catalog/products/")
$warm2 = Time-It ($BaseUrl + "/api/v1/catalog/products/")
Write-Host ("  cold (uncached) : {0,4}ms  X-Cache={1}" -f $cold.ms, $cold.cache)
Write-Host ("  warm #1         : {0,4}ms  X-Cache={1}" -f $warm.ms, $warm.cache)
Write-Host ("  warm #2         : {0,4}ms  X-Cache={1}" -f $warm2.ms, $warm2.cache)
if ($warm2.cache -eq "HIT") {
    $speedup = if ($warm2.ms -gt 0) { [Math]::Round($cold.ms / $warm2.ms, 1) } else { "inf" }
    Write-Host ("  -> cache speedup: ~{0}x" -f $speedup) -ForegroundColor Green
}

# ----------------------------------------------------------- 3. Cache headers
Banner "3/4  Cache-Control headers"

$assets = @(
    "/media/products/product-repairing-night-cream-0.webp",
    "/media/products/product-repairing-night-cream-0.jpg",
    "/media/banners/Summer_Glow_Edit.jpg",
    "/_next/static/chunks/main-app.js",
    "/_next/static/css/app/layout.css"
)
foreach ($asset in $assets) {
    try {
        $res = Invoke-WebRequest ($BaseUrl + $asset) -UseBasicParsing -Method Head -TimeoutSec 10
        $cc  = if ($res.Headers.'Cache-Control') { $res.Headers.'Cache-Control' } else { "(none)" }
        Write-Host ("  {0,-60} {1}" -f $asset, $cc)
    } catch {
        # ignore — some assets are hashed and we just guessed the name
    }
}

# ----------------------------------------------------------- 4. HTML payload
Banner "4/4  HTML payload sizes"

$pages = @(
    @{ name = "Home";     path = "/" },
    @{ name = "Product";  path = "/products/repairing-night-cream" },
    @{ name = "Products"; path = "/products" },
    @{ name = "Sitemap";  path = "/sitemap.xml" }
)
foreach ($p in $pages) {
    try {
        $r = Invoke-WebRequest ($BaseUrl + $p.path) -UseBasicParsing -TimeoutSec 30
        $kb = [Math]::Round($r.RawContentLength / 1024, 1)
        Write-Host ("  {0,-12}{1,-44}{2,8} KB" -f $p.name, $p.path, $kb)
    } catch { }
}

Write-Host ""
Write-Host "Tip: open Chrome DevTools > Lighthouse > Performance for the full Core Web Vitals report." -ForegroundColor DarkGray
Write-Host ""
