"""수정한 원고에서 사용하는 글자로 WOFF2 폰트를 다시 만든다."""
from pathlib import Path
import subprocess
import sys
root = Path(__file__).resolve().parent
site = root / "public"
text = "".join((site / name).read_text(encoding="utf8") for name in ("index.html", "app.js", "content.js", "story.js", "press.js", "banner.js"))
for name in ("bodonimoda", "gasoekone", "notosanskr", "notoserifkr", "blackhansans"):
    arg = ["--text=SidebrewRPMaker"] if name == "bodonimoda" else ["--text="+''.join(sorted(set(text))), "--unicodes=U+0020-007E"]
    subprocess.run([sys.executable, "-m", "fontTools.subset",str(root/"originals"/(name+".ttf")), *arg, "--layout-features=*", "--flavor=woff2", "--output-file="+str(site/"fonts"/(name+".woff2"))],check=True)
