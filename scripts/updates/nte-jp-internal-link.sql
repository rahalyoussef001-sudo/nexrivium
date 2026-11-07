UPDATE articles
SET body_html = body_html || '<aside aria-label="Japanese NTE Steam guide"><h2>NTE Steam installation guide in Japanese</h2><p><a href="/ja/guides/nte-steam-windows" hreflang="ja" lang="ja">NTE Steam版の始め方：Windowsでインストール・ログイン</a></p></aside>'
WHERE slug = 'nte-tier-list'
AND instr(body_html, '/ja/guides/nte-steam-windows') = 0;
