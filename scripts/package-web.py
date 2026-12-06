"""Build a minimal, exact-commit web distribution from tracked shell files."""
import json
import re
import subprocess
from pathlib import Path
import zipfile

def git(*args):
    return subprocess.check_output(["git", *args])

def web_paths(worker):
    match = re.search(r"const ASSETS=(\[[^\]]+\]);", worker)
    if not match:
        raise ValueError("Missing shell asset list")
    paths = json.loads(match.group(1).replace("'", '"'))
    if not isinstance(paths, list) or len(paths) != len(set(paths)) or "./" not in paths or "./index.html" not in paths:
        raise ValueError("Invalid shell asset list")
    for path in paths:
        if not re.fullmatch(r"\./(?:[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_-]+)*\.[a-zA-Z0-9]+)?", path):
            raise ValueError(f"Invalid shell path: {path}")
    return sorted({p[2:] for p in paths if p != "./"} | {"sw.js", "LICENSE", ".nojekyll"})

def main():
    paths = web_paths(git("show", "HEAD:sw.js").decode("utf-8"))
    target = Path("dist/ChromaBridge-web.zip")
    target.parent.mkdir(exist_ok=True)
    # Git archive preserves committed bytes and timestamps, rather than mutable working files.
    target.write_bytes(git("archive", "--format=zip", "HEAD", "--", *paths))
    with zipfile.ZipFile(target) as archive:
        names = [i.filename for i in archive.infolist() if not i.is_dir()]
        if len(names) != len(set(names)) or set(names) != set(paths):
            raise ValueError("Unexpected web archive files")
        for name in names:
            if archive.read(name) != git("show", "HEAD:" + name):
                raise ValueError(f"Unexpected bytes: {name}")
        if archive.testzip() is not None:
            raise ValueError("Corrupt web archive")
    print(f"Verified {target}: {len(paths)} tracked files, exact bytes")

if __name__ == "__main__":
    main()
