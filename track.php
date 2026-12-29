<?php
// ugojoe.studio: records a visit or an action (reel played with sound, film opened, brief sent)
// for your private stats page (stats.php). No cookies, no IP addresses kept, nothing sent to other companies.
declare(strict_types=1);
header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit; }

// Only count requests sent from your own pages
$host = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
if ($origin !== '') {
    $oh = strtolower((string) parse_url($origin, PHP_URL_HOST));
    if ($oh !== $host && $oh !== 'www.' . $host && 'www.' . $oh !== $host) { http_response_code(204); exit; }
}

// Skip search engines and link-preview bots
$ua = substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 300);
if ($ua === '' || preg_match('/bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|linkedin|headless|lighthouse|curl|wget|python/i', $ua)) { http_response_code(204); exit; }

$raw = file_get_contents('php://input', false, null, 0, 2048);
$in = json_decode((string) $raw, true);
if (!is_array($in)) { http_response_code(204); exit; }

$ev = (string) ($in['ev'] ?? '');
if (!in_array($ev, ['visit', 'reel', 'film', 'brief'], true)) { http_response_code(204); exit; }
$clean = fn($s, $len) => substr(preg_replace('/[^\w .@+\-]/u', '', (string) $s), 0, $len);

$dir = stats_dir();
if ($dir === null) { http_response_code(204); exit; }

// A visitor code that changes every day, so the same person counts once a day without keeping their address
$saltFile = $dir . '/salt.txt';
if (!is_file($saltFile)) { @file_put_contents($saltFile, bin2hex(random_bytes(16)), LOCK_EX); }
$salt = (string) @file_get_contents($saltFile);
date_default_timezone_set('Africa/Lagos');
$ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
$visitor = substr(hash('sha256', $ip . '|' . $ua . '|' . date('Y-m-d') . '|' . $salt), 0, 12);

$row = [
    't' => date('Y-m-d H:i'),
    'ev' => $ev,
    'x' => $clean($in['extra'] ?? '', 60),
    'ref' => strtolower($clean($in['ref'] ?? '', 60)),
    'from' => strtolower($clean($in['from'] ?? '', 80)),
    'm' => !empty($in['mobile']) ? 1 : 0,
    'v' => $visitor,
];
if ($row['from'] === $host || $row['from'] === 'www.' . $host) { $row['from'] = ''; }

$file = $dir . '/' . date('Y-m') . '.jsonl';
if (!is_file($file) || filesize($file) < 20 * 1024 * 1024) {
    @file_put_contents($file, json_encode($row, JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX);
}
http_response_code(204);

function stats_dir(): ?string {
    foreach ([dirname(__DIR__) . '/ugojoe-stats', __DIR__ . '/mailer/stats'] as $d) {
        if (is_dir($d) && is_writable($d)) return $d;
        if (!is_dir($d) && @mkdir($d, 0750, true)) return $d;
    }
    return null;
}
