#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _site
mkdir -p _site/models _site/vendor/three _site/environment
cp index.html app.js scene.js style.css LICENSES.md .nojekyll _site/
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
npm pack three@0.169.0 --pack-destination "$work" >/dev/null
tar -xzf "$work/three-0.169.0.tgz" -C "$work"
cp -r "$work/package/build" "$work/package/examples" "$work/package/LICENSE" _site/vendor/three/
fetch() { local name="$1" url="$2"; if [[ -f "models/$name.glb" ]]; then cp "models/$name.glb" "_site/models/$name.glb"; else curl --fail --location --retry 3 --connect-timeout 20 --max-time 180 "$url" -o "_site/models/$name.glb"; fi; }
fetch m4 https://raw.githubusercontent.com/lukaizj/car-mod-saas/main/public/models/bmw-m4.optimized.glb
if [[ ! -f models/m4.glb ]]; then echo '9379539798ba1a3d79ebe52d52469778af6334e8261e834536d5cd4726c720a5  _site/models/m4.glb' | sha256sum -c -; fi
fetch csl https://raw.githubusercontent.com/AshishB2000/bmw-m4-csl-configurator/main/public/models/car.glb
fetch e30 https://raw.githubusercontent.com/ahnuchen/auto-atlas/master/public/models/free_bmw_m3_e30.glb
fetch m2 https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/bmw/m2/m2.glb
fetch m3 https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/bmw/m3/m3.glb
fetch m5 https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/bmw/m5/m5.glb
curl --fail --location --retry 3 --connect-timeout 20 --max-time 180 https://raw.githubusercontent.com/AshishB2000/bmw-m4-csl-configurator/main/public/hdr/studio_small_09_2k.hdr -o _site/environment/studio.hdr
python3 - <<'PY'
import json,struct,pathlib
root=pathlib.Path('_site')
for p in (root/'models').glob('*.glb'):
    b=p.read_bytes(); magic,version,length=struct.unpack_from('<4sII',b)
    assert magic==b'glTF' and version==2 and length==len(b), f'Invalid GLB: {p}'
    size,kind=struct.unpack_from('<I4s',b,12); assert kind==b'JSON'
    data=json.loads(b[20:20+size]); assert data.get('meshes'),f'No meshes: {p}'
    print(p, len(b), 'bytes',len(data['meshes']),'meshes', 'materials:',[m.get('name','') for m in data.get('materials',[])])
p=root/'index.html'; s=p.read_text(); s=s.replace('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js','./vendor/three/build/three.module.js').replace('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/','./vendor/three/examples/jsm/'); p.write_text(s)
PY
node --check _site/app.js
node --input-type=module --check < _site/scene.js
