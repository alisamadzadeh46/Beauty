# scripts/seo-check.ps1 — Local SEO smoke test for the Beauty storefront.
#
# Validates the Phase-1 SEO deliverables:
#   1. robots.txt is reachable and references a sitemap
#   2. sitemap.xml is valid XML and contains the expected URLs
#   3. The home page emits Organization + WebSite JSON-LD
#   4. A product page is fully SSR-rendered (name in HTML, not just the shell)
#   5. The product page emits Product + BreadcrumbList JSON-LD
#   6. Canonical / meta description / OpenGraph tags are present
#   7. Fonts are self-hosted (no Google CDN at runtime)
#
# Run:
#   PowerShell -ExecutionPolicy Bypass -File .\scripts\seo-check.ps1

[CmdletBinding()]
param(
    [string]$BaseUrl = "http://localhost",
    [string]$ProductSlug = "repairing-night-cream"
)

$ErrorActionPreference = "Continue"
$results = [System.Collections.Generic.List[object]]::new()

function Check {
    param([string]$Name, [bool]$Ok, [string]$Detail = "")
    $icon  = if ($Ok) { "[PASS]" } else { "[FAIL]" }
    $color = if ($Ok) { "Green"  } else { "Red"    }
    Write-Host ("  {0}  {1}" -f $icon, $Name) -ForegroundColor $color
    if ($Detail) { Write-Host ("         " + $Detail) -ForegroundColor DarkGray }
    $script:results.Add([pscustomobject]@{ Test = $Name; Pass = $Ok; Detail = $Detail })
}

function Get-Body([string]$Url) {
    try { return (Invoke-WebRequest $Url -UseBasicParsing -TimeoutSec 60).Content }
    catch { return $null }
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ("  Beauty - SEO verification ({0})" -f $BaseUrl) -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# ----------------------------------------------------------------- 1
Write-Host ""
Write-Host "[1/7] robots.txt" -ForegroundColor Yellow
$robots = Get-Body ($BaseUrl + "/robots.txt")
Check "robots.txt responds 200"        ($null -ne $robots)
Check "robots.txt references sitemap"  ($robots -match "Sitemap:\s*\S+")
Check "robots.txt disallows /admin"    ($robots -match "Disallow:\s*/admin")
Check "robots.txt disallows /account"  ($robots -match "Disallow:\s*/account")

# ----------------------------------------------------------------- 2
Write-Host ""
Write-Host "[2/7] sitemap.xml" -ForegroundColor Yellow
$sitemap = Get-Body ($BaseUrl + "/sitemap.xml")
Check "sitemap.xml responds 200"   ($null -ne $sitemap)
Check "sitemap.xml is valid XML"   ($sitemap -match "^<\?xml")
$urlCount = ([regex]::Matches($sitemap, "<loc>")).Count
Check "sitemap.xml has 10+ URLs"   ($urlCount -ge 10)  ("found {0} URLs" -f $urlCount)
Check "sitemap lists products"     ($sitemap -match "/products/")
Check "sitemap lists categories"   ($sitemap -match "category=")

# ----------------------------------------------------------------- 3
Write-Host ""
Write-Host "[3/7] Home page" -ForegroundColor Yellow
$homeHtml = Get-Body ($BaseUrl + "/")
Check "home page responds 200"         ($null -ne $homeHtml)
Check "Organization JSON-LD"           ($homeHtml -match "OnlineStore|Organization")
Check "WebSite JSON-LD"                ($homeHtml -match "WebSite")
Check "SearchAction (sitelinks)"       ($homeHtml -match "SearchAction")
Check "canonical URL"                  ($homeHtml -match "rel=.canonical")
Check "products rendered in HTML"      ($homeHtml -match "/media/products")

# ----------------------------------------------------------------- 4
Write-Host ""
Write-Host "[4/7] Product page (SSR)" -ForegroundColor Yellow
$product = Get-Body ($BaseUrl + "/products/" + $ProductSlug)
Check "product page responds 200"      ($null -ne $product)
Check "product NAME is in HTML"        ($product -match "Repairing Night Cream") `
    "Googlebot sees the product, not a loader"
Check "product has H1 tag"             ($product -match "<h1")

# ----------------------------------------------------------------- 5
Write-Host ""
Write-Host "[5/7] Schema.org JSON-LD on product" -ForegroundColor Yellow
Check "Product schema"                 ($product -match "@type...Product")
Check "BreadcrumbList schema"          ($product -match "BreadcrumbList")
Check "Offer / AggregateOffer schema"  ($product -match "Offer")
Check "AggregateRating schema"         ($product -match "aggregateRating")
Check "Brand schema"                   ($product -match "@type...Brand")

# ----------------------------------------------------------------- 6
Write-Host ""
Write-Host "[6/7] Meta tags on product" -ForegroundColor Yellow
Check "unique title tag"           ($product -match "Repairing Night Cream.*Beauty")
Check "meta description"           ($product -match "name=.description.")
Check "rel=canonical"              ($product -match "rel=.canonical.")
Check "og:title"                   ($product -match "og:title")
Check "og:image"                   ($product -match "og:image")
Check "twitter:card"               ($product -match "twitter:card")

# ----------------------------------------------------------------- 7
Write-Host ""
Write-Host "[7/7] Self-hosted fonts" -ForegroundColor Yellow
$noGoogleFonts = -not ($homeHtml -match "fonts.googleapis.com" -or `
                       $homeHtml -match "fonts.gstatic.com")
Check "no fonts.googleapis.com in HTML" $noGoogleFonts
Check "preloaded woff2 fonts"           ($homeHtml -match "_next/static/media/.*woff2")

# ----------------------------------------------------------------- Summary
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
$pass  = ($results | Where-Object Pass).Count
$total = $results.Count
$grade = "Red"
if ($pass -eq $total)            { $grade = "Green"  }
elseif ($pass -ge $total * 0.85) { $grade = "Yellow" }
Write-Host ("  Result: {0} / {1} checks passed" -f $pass, $total) -ForegroundColor $grade
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

if ($pass -lt $total) {
    Write-Host "Failing tests:" -ForegroundColor Red
    $results | Where-Object { -not $_.Pass } | ForEach-Object {
        Write-Host ("  - " + $_.Test) -ForegroundColor Red
    }
    exit 1
}
