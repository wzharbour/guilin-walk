"""Restore the GLB from a Git checkout without requiring Blender."""
from pathlib import Path
import gzip, struct, tempfile

root = Path(__file__).resolve().parent.parent
target = root / 'game' / 'campus.glb'
if target.exists():
    raise SystemExit('已存在 game/campus.glb，保留本地模型。')
packed = root / 'docs' / 'xuhui.glb.gz'
with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as temp:
    staging = Path(temp.name)
    try:
        with gzip.open(packed, 'rb') as source:
            magic, version, size = struct.unpack('<4sII', source.read(12))
            if magic != b'glTF' or version != 2 or not 28 <= size <= 512 * 1024 * 1024:
                raise ValueError('GLB 文件头不正确')
            temp.write(struct.pack('<4sII', magic, version, size))
            while block := source.read(1 << 20):
                if temp.tell() + len(block) > size:
                    raise ValueError('GLB 长度超出文件头声明')
                temp.write(block)
            if temp.tell() != size:
                raise ValueError('GLB 不完整')
        temp.close()
        staging.rename(target)
    finally:
        temp.close()
        staging.unlink(missing_ok=True)
print('模型已还原，运行 node server.cjs 可在本机游玩。')
