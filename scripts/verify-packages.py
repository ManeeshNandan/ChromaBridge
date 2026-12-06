"""Verify all ZIPs contain exactly the expected tracked bytes from HEAD."""
import subprocess
import zipfile
from pathlib import Path

def git(*args):
    return subprocess.check_output(["git", *args])

def verify(path, prefix, subset=None):
    entries = {}
    for record in git("ls-tree", "-r", "-z", "HEAD").split(b"\0"):
        if not record:
            continue
        meta, raw_name = record.split(b"\t", 1)
        mode, kind, oid = meta.decode("ascii").split()
        name = raw_name.decode("utf-8")
        if subset is not None and not subset(name):
            continue
        if kind != "blob" or mode not in ("100644", "100755"):
            raise ValueError(f"Unsupported tree entry: {name}")
        entries[prefix + name] = oid
    with zipfile.ZipFile(path) as archive:
        files = [entry for entry in archive.infolist() if not entry.is_dir()]
        names = [entry.filename for entry in files]
        if len(names) != len(set(names)) or set(names) != set(entries):
            raise ValueError(f"Archive entry mismatch: {path}")
        for entry in files:
            if archive.read(entry) != git("cat-file", "blob", entries[entry.filename]):
                raise ValueError(f"Archive byte mismatch: {entry.filename}")
        if archive.testzip() is not None:
            raise ValueError(f"Corrupt ZIP: {path}")
    print(f"Verified {path}: {len(entries)} tracked files, exact bytes")

if __name__ == "__main__":
    verify(Path("dist/ChromaBridge-source.zip"), "ChromaBridge/")
    verify(Path("dist/ChromaBridge-extension.zip"), "",
           lambda name: name == "LICENSE" or name.startswith("extension/"))

    # Independently derive the deployable file set and compare each archived blob.
    from importlib.util import spec_from_file_location, module_from_spec
    spec = spec_from_file_location("package_web", Path(__file__).with_name("package-web.py"))
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    paths = set(module.web_paths(git("show", "HEAD:sw.js").decode("utf-8")))
    verify(Path("dist/ChromaBridge-web.zip"), "", lambda name: name in paths)
