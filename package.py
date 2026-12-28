from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib,json,sys
root=Path(__file__).resolve().parent
files=['manifest.json','main.js','styles.css','backend.cjs','assets/flight.png']
dest=root.parent/'stardust-alchemy-0.10.0.zip'
with ZipFile(dest,'w',compression=ZIP_DEFLATED,allowZip64=False) as z:
 for f in files:z.write(root/'dist'/f,f)
with ZipFile(dest) as z:
 assert z.testzip() is None and z.namelist()==files
 assert dest.stat().st_size<16*1024**2 and sum(i.file_size for i in z.infolist())<48*1024**2
 assert all(0<i.file_size<16*1024**2 for i in z.infolist())
 assert len(z.read(files[0]))<32768
 m=json.loads(z.read(files[0]))
 assert [m[k] for k in ('id','apiVersion','version','minAppVersion','main','styles','backend')]==['stardust-alchemy',1,'0.10.0','0.9.3',*files[1:4]]
 assert hashlib.sha256(z.read(files[-1])).hexdigest()=='de86606292fe3df4c7c2dbf6fdb6a411ab81a2094d838e89a70adc2a88b0ec41'
 if '--extract-test' in sys.argv:z.extractall(root.parent/'test/dist')
digest=hashlib.sha256(dest.read_bytes()).hexdigest()
dest.with_suffix('.zip.sha256').write_text(digest+'  '+dest.name+'\n',encoding='ascii')
print(dest.stat().st_size,digest)


