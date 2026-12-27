s = {"css": "abcdefgh", "js": "123", "png": "xyzxyzxyz"}
w = mix(s); assert unmix(w) == s and [k for k, _ in w[:3]] == ["css", "js", "png"]
