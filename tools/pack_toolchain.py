# Pack the xcc/wcc browser toolchain (cc.wasm + headers + libs) into one JSON file.
import json, base64, zipfile, sys
src, dst = sys.argv[1], sys.argv[2]
z = zipfile.ZipFile(src)
files = {}
for i in z.infolist():
    if i.is_dir(): continue
    data = z.read(i.filename)
    files['/' + i.filename] = base64.b64encode(data).decode()
json.dump({"version": "xcc/wcc (MIT, github.com/tyfkda/xcc)", "files": files}, open(dst, 'w'), separators=(',', ':'))
print(len(files), 'files')
