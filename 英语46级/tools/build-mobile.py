# -*- coding: utf-8 -*-
"""把 电脑版.html + css + js 打包成 手机版.html（单文件，样式和脚本全部内联）。

手机版仍需和 audio/ 文件夹放在同一目录，听力才能播放内置音频。
每次改完 js/css 后重新运行本脚本即可：
    python tools/build-mobile.py
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "电脑版.html"
OUT = ROOT / "手机版.html"

html = SRC.read_text(encoding="utf-8")

css_tag = '<link rel="stylesheet" href="css/style.css">'
if css_tag not in html:
    raise SystemExit("找不到样式表引用，电脑版.html 结构可能已改动")
css = (ROOT / "css" / "style.css").read_text(encoding="utf-8")
html = html.replace(css_tag, "<style>\n" + css + "\n</style>")

for src in re.findall(r'<script src="(js/[^"]+)"></script>', html):
    code = (ROOT / src).read_text(encoding="utf-8")
    # 内联脚本里出现 </script 会提前闭合标签，做标准转义
    code = code.replace("</script", "<\\/script")
    html = html.replace('<script src="%s"></script>' % src, "<script>\n" + code + "\n</script>")

if re.search(r'src="js/', html):
    raise SystemExit("仍有未内联的脚本引用")

OUT.write_text(html, encoding="utf-8")
print("已生成:", OUT.name, round(OUT.stat().st_size / 1024 / 1024, 2), "MB")
