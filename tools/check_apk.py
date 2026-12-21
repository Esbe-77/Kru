"""Things that would only go wrong on the phone: file names, sounds packed unsqueezed, alignment."""
import zipfile, sys, struct, os
z=zipfile.ZipFile('Kru.apk');names=z.namelist();bad=[n for n in names if '\\' in n]
want=['assets/'+os.path.relpath(os.path.join(d,f),'web').replace('\\','/') for d,_,fs in os.walk('web') for f in fs]+['classes.dex','resources.arsc','AndroidManifest.xml']
bad+=['missing '+w for w in want if w not in names]
raw=open('Kru.apk','rb').read()
for i in z.infolist():
    if i.filename.endswith('.wav') or i.filename=='resources.arsc':
        if i.compress_type: bad.append('squeezed '+i.filename)
        n,e=struct.unpack('<HH',raw[i.header_offset+26:i.header_offset+30])
        if (i.header_offset+30+n+e)%4: bad.append('misaligned '+i.filename)
for w in want:
    if w.startswith('assets/') and w in names and z.read(w)!=open('web/'+w[7:],'rb').read(): bad.append('differs '+w)
print('package check:',bad or 'fine',len(names),'files');sys.exit(bool(bad))
