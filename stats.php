<?php
// ugojoe.studio: your private stats page. Open it with the link in your stats-key.php file.
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
date_default_timezone_set('Africa/Lagos');

$cfg = null;
foreach ([dirname(__DIR__) . '/stats-key.php', __DIR__ . '/mailer/stats-key.php'] as $f) {
    if (is_file($f)) { $cfg = include $f; break; }
}
$key = is_array($cfg) ? (string) ($cfg['key'] ?? '') : '';
$given = (string) ($_GET['key'] ?? '');
if ($key === '' || strlen($key) < 16 || !hash_equals($key, $given)) {
    http_response_code(404);
    echo '<!doctype html><meta name="robots" content="noindex"><title>Not found</title><p style="font:16px system-ui;padding:40px">Not found.</p>';
    exit;
}

$days = (int) ($_GET['days'] ?? 30);
if (!in_array($days, [1, 7, 30, 90], true)) $days = 30;
$since = date('Y-m-d H:i', strtotime('-' . $days . ' days'));

$rows = [];
foreach ([dirname(__DIR__) . '/ugojoe-stats', __DIR__ . '/mailer/stats'] as $d) {
    if (!is_dir($d)) continue;
    foreach (glob($d . '/*.jsonl') ?: [] as $f) {
        if (substr(basename($f), 0, 7) < substr($since, 0, 7)) continue;
        foreach (file($f, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
            $r = json_decode($line, true);
            if (is_array($r) && ($r['t'] ?? '') >= $since) $rows[] = $r;
        }
    }
}
usort($rows, fn($a, $b) => strcmp($b['t'], $a['t']));

$h = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
$visits = array_values(array_filter($rows, fn($r) => $r['ev'] === 'visit'));
$people = count(array_unique(array_map(fn($r) => substr($r['t'], 0, 10) . $r['v'], $visits)));
$count = fn($ev) => count(array_unique(array_map(fn($r) => substr($r['t'], 0, 10) . $r['v'] . $r['x'], array_filter($rows, fn($r) => $r['ev'] === $ev))));
$reel = $count('reel'); $films = $count('film'); $briefs = count(array_filter($rows, fn($r) => $r['ev'] === 'brief'));
$phones = count(array_filter($visits, fn($r) => !empty($r['m'])));

$byDay = []; foreach ($visits as $r) { $byDay[substr($r['t'], 0, 10)][$r['v']] = 1; }
ksort($byDay); $byDay = array_map('count', $byDay); $maxDay = max(array_merge([1], array_values($byDay)));

$byRef = [];
foreach ($rows as $r) {
    if ($r['ref'] === '') continue;
    $k = $r['ref'];
    $byRef[$k] ??= ['people' => [], 'reel' => 0, 'films' => 0, 'brief' => 0, 'last' => $r['t']];
    if ($r['ev'] === 'visit') $byRef[$k]['people'][$r['v']] = 1;
    if ($r['ev'] === 'reel') $byRef[$k]['reel']++;
    if ($r['ev'] === 'film') $byRef[$k]['films']++;
    if ($r['ev'] === 'brief') $byRef[$k]['brief']++;
    if ($r['t'] > $byRef[$k]['last']) $byRef[$k]['last'] = $r['t'];
}
uasort($byRef, fn($a, $b) => strcmp($b['last'], $a['last']));

$bySite = []; foreach ($visits as $r) { $s = $r['from'] ?: 'Typed in or a link in an email'; $bySite[$s] = ($bySite[$s] ?? 0) + 1; }
arsort($bySite);
$byFilm = []; foreach ($rows as $r) { if ($r['ev'] === 'film') $byFilm[$r['x']] = ($byFilm[$r['x']] ?? 0) + 1; }
arsort($byFilm);
$label = ['visit' => 'Visited', 'reel' => 'Played the reel with sound', 'film' => 'Opened a film', 'brief' => 'Sent a brief'];
$k = $h($given);
?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>ugojoe.studio stats</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#07070b;color:#f2f2f5;font:15px/1.5 Inter,system-ui,-apple-system,sans-serif;padding:28px 18px 60px}
.wrap{max-width:980px;margin:0 auto}h1{font-size:28px;margin:0 0 4px;letter-spacing:-.02em}h2{font-size:17px;margin:34px 0 12px}
.sub{color:#9a9aa8;margin:0 0 20px}.tabs a{color:#cfcfd8;text-decoration:none;padding:6px 12px;border:1px solid #2a2a35;border-radius:99px;margin-right:6px;font-size:13px}
.tabs a.on{background:linear-gradient(90deg,#ff3b30,#ff7a1a);border-color:transparent;color:#fff}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:22px}
.card{background:#111118;border:1px solid #23232e;border-radius:18px;padding:16px}.card b{display:block;font-size:30px;letter-spacing:-.02em}.card span{color:#9a9aa8;font-size:13px}
table{width:100%;border-collapse:collapse;background:#111118;border:1px solid #23232e;border-radius:16px;overflow:hidden}
th,td{text-align:left;padding:9px 12px;border-bottom:1px solid #1d1d27;font-size:14px}th{color:#9a9aa8;font-weight:500;font-size:12px;text-transform:uppercase;letter-spacing:.06em}
.bar{display:flex;align-items:center;gap:10px;margin:4px 0;font-size:13px;color:#cfcfd8}.bar i{display:block;height:10px;border-radius:9px;background:linear-gradient(90deg,#2f7bff,#ff3b30,#ff7a1a)}
.bar em{width:88px;font-style:normal;color:#9a9aa8}.tip{background:#111118;border:1px dashed #33333f;border-radius:16px;padding:14px 16px;color:#cfcfd8}
code{background:#1b1b24;padding:2px 6px;border-radius:6px}.empty{color:#9a9aa8}
</style></head><body><div class="wrap">
<h1>ugojoe.studio stats</h1>
<p class="sub">Private to you. People are counted once a day, with no cookies and no addresses kept.</p>
<div class="tabs"><?php foreach ([1 => 'Today', 7 => '7 days', 30 => '30 days', 90 => '90 days'] as $d => $t): ?><a class="<?= $d === $days ? 'on' : '' ?>" href="?key=<?= $k ?>&days=<?= $d ?>"><?= $t ?></a><?php endforeach; ?></div>

<div class="cards">
  <div class="card"><b><?= $people ?></b><span>People who visited</span></div>
  <div class="card"><b><?= count($visits) ?></b><span>Page views</span></div>
  <div class="card"><b><?= $reel ?></b><span>Played the reel with sound</span></div>
  <div class="card"><b><?= $films ?></b><span>Films opened</span></div>
  <div class="card"><b><?= $briefs ?></b><span>Briefs sent</span></div>
  <div class="card"><b><?= count($visits) ? round(100 * $phones / count($visits)) : 0 ?>%</b><span>On a phone</span></div>
</div>

<h2>From your outreach links</h2>
<?php if ($byRef): ?>
<table><tr><th>Link tag</th><th>People</th><th>Reel with sound</th><th>Films</th><th>Brief</th><th>Last seen</th></tr>
<?php foreach ($byRef as $name => $r): ?><tr><td><?= $h($name) ?></td><td><?= count($r['people']) ?></td><td><?= $r['reel'] ?></td><td><?= $r['films'] ?></td><td><?= $r['brief'] ? 'Yes' : '' ?></td><td><?= $h($r['last']) ?></td></tr><?php endforeach; ?>
</table>
<?php else: ?><p class="empty">None yet in this period.</p><?php endif; ?>
<p class="tip">Add <code>?ref=</code> and a short name to the link in each email, like <code>https://ugojoe.studio/?ref=alloy</code>. When someone from Alloy opens it, they show up here by that name.</p>

<h2>People per day</h2>
<?php if ($byDay): foreach ($byDay as $day => $n): ?><div class="bar"><em><?= $h(date('D j M', strtotime($day))) ?></em><i style="width:<?= max(4, (int) round(560 * $n / $maxDay)) ?>px"></i><?= $n ?></div><?php endforeach; else: ?><p class="empty">No visits yet in this period.</p><?php endif; ?>

<h2>Where visitors came from</h2>
<?php if ($bySite): ?><table><tr><th>Site</th><th>Page views</th></tr><?php foreach (array_slice($bySite, 0, 12, true) as $s => $n): ?><tr><td><?= $h($s) ?></td><td><?= $n ?></td></tr><?php endforeach; ?></table><?php else: ?><p class="empty">Nothing yet.</p><?php endif; ?>

<h2>Films opened</h2>
<?php if ($byFilm): ?><table><tr><th>Film</th><th>Opens</th></tr><?php foreach ($byFilm as $s => $n): ?><tr><td><?= $h($s) ?></td><td><?= $n ?></td></tr><?php endforeach; ?></table><?php else: ?><p class="empty">None yet.</p><?php endif; ?>

<h2>Latest activity</h2>
<?php if ($rows): ?><table><tr><th>When (Lagos)</th><th>What</th><th>Link tag</th><th>Came from</th><th>Device</th></tr>
<?php foreach (array_slice($rows, 0, 60) as $r): ?><tr><td><?= $h($r['t']) ?></td><td><?= $h($label[$r['ev']] ?? $r['ev']) ?><?= $r['x'] !== '' && $r['ev'] === 'film' ? ': ' . $h($r['x']) : '' ?></td><td><?= $h($r['ref']) ?></td><td><?= $h($r['from']) ?></td><td><?= !empty($r['m']) ? 'Phone' : 'Computer' ?></td></tr><?php endforeach; ?>
</table><?php else: ?><p class="empty">Nothing yet. Visits appear here a moment after they happen.</p><?php endif; ?>
</div></body></html>
