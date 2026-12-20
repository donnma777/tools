<?php
// OGP チェッカー（../ogp-checker/）の「転送の確認」の調べ役
//
//   GET redirects.php?url=https://example.com/
//
// http:// と https://、www あり・なしの 4 とおりで同じサイトを開いて、どこへ何回転送されるかを JSON で返す。
// 中身は読まない（返事の頭だけ）。安全に取りに行く決まりは _net.php。

declare(strict_types=1);

require __DIR__ . '/_net.php';

const REDIR_UA = 'Mozilla/5.0 (compatible; donnma-ogp-checker/1.0; +https://donnma.com/tool/ogp-checker/)';

ogp_start();
ogp_rate_limit();   // 4 とおり取りに行くので、2 回分に数える

$url = ogp_input_url();
if (! ogp_check_url($url, $t, $why)) ogp_fail($why);
$p = parse_url($url);
$host = strtolower($p['host']);
if (filter_var(trim($host, '[]'), FILTER_VALIDATE_IP)) ogp_fail('IP アドレスではなく、ドメインの URL を入れてください');
$bare = preg_replace('/^www\./', '', $host);
$path = ($p['path'] ?? '/') . (isset($p['query']) ? '?' . $p['query'] : '');

$out = [];
foreach (['http', 'https'] as $scheme) {
	foreach ([$bare, 'www.' . $bare] as $h) {
		$start = $scheme . '://' . $h . $path;
		$chain = [];
		$steps = [];
		$cur = $start;
		$error = null;
		for ($i = 0; $i <= OGP_MAX_REDIRECTS; $i++) {
			if (! ogp_check_url($cur, $tt, $why)) { $error = $why; break; }
			$r = ogp_fetch_once($cur, $tt, REDIR_UA, 1);
			if (isset($r['error'])) { $error = $r['error']; break; }
			$steps[] = ['url' => $cur, 'status' => $r['status']];
			if ($r['status'] >= 300 && $r['status'] < 400 && isset($r['headers']['location'])) {
				$cur = ogp_abs($r['headers']['location'], $cur);
				if ($i === OGP_MAX_REDIRECTS) $error = '転送が多すぎます（' . OGP_MAX_REDIRECTS . '回より多い）';
				continue;
			}
			break;
		}
		$out[] = ['start' => $start, 'steps' => $steps, 'error' => $error];
	}
}

ogp_out(['ok' => true, 'host' => $bare, 'path' => $path, 'variants' => $out]);
