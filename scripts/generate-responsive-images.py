"""Generate display variants; keep originals for zooming. Requires Pillow."""
from pathlib import Path
import json
from PIL import Image
root=Path(__file__).resolve().parents[1]
assets=root/'public/assets'
target=assets/'responsive'
target.mkdir(exist_ok=True)
manifest={}
for source in sorted(assets.iterdir()):
    if source.suffix.lower() not in {'.png','.webp','.jpg','.jpeg'} or source.stat().st_size<150_000:
        continue
    with Image.open(source) as image:
        if image.width<1200:
            continue
        variants=[]
        for width in [640,1280,1920]:
            if width>=image.width:
                continue
            dest=target/(source.stem+'-'+str(width)+'.webp')
            resized=image.resize((width,round(image.height*width/image.width)),Image.Resampling.LANCZOS)
            resized.save(dest,'WEBP',quality=94,method=6)
            if dest.stat().st_size>=source.stat().st_size:
                dest.unlink()
                continue
            variants.append({'src':'/assets/responsive/'+dest.name,'width':width})
        if variants:
            manifest['/assets/'+source.name]={'width':image.width,'height':image.height,'variants':variants}
(root/'editor/responsive-images.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(f'Generated variants for {len(manifest)} images.')
