UPDATE articles
SET body_html = body_html || '<aside aria-label="Japanese Endfield PC guide"><h2>Endfield PC installation guide in Japanese</h2><p><a href="/ja/guides/endfield-pc-installation" hreflang="ja" lang="ja">エンドフィールドPC版の始め方：ダウンロード・必要スペック</a></p></aside>'
WHERE slug = 'arknights-endfield-complete-guide'
AND instr(body_html, '/ja/guides/endfield-pc-installation') = 0;
