<?php
// robots.txt チェッカー（../robots-checker/）の「サイトマップを確かめる」の調べ役
//
//   GET sitemap.php?url=https://example.com/sitemap.xml
//
// サイトマップの中身を取ってきて返す（.gz ならほどく）。中の URL のうち、頭の数個に届くかも確かめる（中身は読まない）。
// XML の読み取りとチェックは画面（JS）でする。安全に取りに行く決まりは _net.php。

declare(strict_types=1);

require __DIR__ . '/_net.php';

const SITEMAP_MAX   = 5 * 1024 * 1024;   // 読む上限（Google は 50MB まで読むが、ここでは頭だけ）
const SITEMAP_PROBE = 10;                // 届くかを確かめる URL の数
const SITEMAP_UA    = 'Mozilla/5.0 (compatible; donnma-robots-checker/1.0; +https://donnma.com/tool/robots-checker/)';

ogp_start();
ogp_rate_limit();   // 中の URL にも行くので、2 回分に数える

$url = ogp_input_url();
$chain = [];
$r = ogp_fetch($url, SITEMAP_UA, SITEMAP_MAX, $chain);
if (isset($r['error'])) ogp_fail($r['error']);

$body = $r['body'];
$gz = false;
if (str_starts_with($body, "\x1f\x8b")) {
	$un = @gzdecode($body, SITEMAP_MAX);
	if (is_string($un)) { $body = $un; $gz = true; }
}
if (str_starts_with($body, "\xEF\xBB\xBF")) $body = substr($body, 3);

// 中の URL の頭の数個に届くか（サイトマップと同じホストのものだけ）
$probes = [];
$host = strtolower((string)parse_url($r['url'], PHP_URL_HOST));
if ($r['status'] === 200 && preg_match('/<urlset\b/i', substr($body, 0, 4096)) && preg_match_all('#<loc>\s*([^<\s]+)\s*</loc>#i', $body, $m)) {
	foreach (array_slice(array_unique($m[1]), 0, SITEMAP_PROBE) as $loc) {
		$loc = html_entity_decode($loc, ENT_QUOTES | ENT_XML1, 'UTF-8');
		if (strtolower((string)parse_url($loc, PHP_URL_HOST)) !== $host) continue;
		$c = [];
		$x = ogp_fetch($loc, SITEMAP_UA, 1, $c);
		$probes[] = isset($x['error'])
			? ['url' => $loc, 'error' => $x['error']]
			: ['url' => $loc, 'status' => $c ? $c[0]['status'] : $x['status'], 'final' => $x['url'], 'finalStatus' => $x['status'], 'xRobots' => $x['headers']['x-robots-tag'] ?? null];
	}
}

ogp_out([
	'ok'       => true,
	'input'    => $url,
	'finalUrl' => $r['url'],
	'chain'    => $chain,
	'status'   => $r['status'],
	'type'     => $r['headers']['content-type'] ?? '',
	'bytes'    => strlen($r['body']),
	'over'     => $r['over'],
	'gzip'     => $gz,
	'body'     => $r['status'] === 200 ? mb_convert_encoding($body, 'UTF-8', 'UTF-8') : '',
	'probes'   => $probes,
]);
