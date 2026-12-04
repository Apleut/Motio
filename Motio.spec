from PyInstaller.utils.hooks import collect_all
from PyInstaller.building.splash import Splash

block_cipher = None

mediapipe_datas, mediapipe_binaries, mediapipe_hiddenimports = collect_all("mediapipe")


a = Analysis(
    ["app.py"],
    pathex=[],
    binaries=mediapipe_binaries,
    datas=[
        ("assets", "assets"),
        ("ui", "ui"),
        *mediapipe_datas,
    ],
    hiddenimports=[
        *mediapipe_hiddenimports,
        "pyi_splash",
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
)


pyz = PYZ(
    a.pure,
    a.zipped_data,
    cipher=block_cipher,
)

splash = Splash(
    r"assets\motio-splash.png",
    binaries=a.binaries,
    datas=a.datas,
    text_pos=(20, 25),
    text_size=12,
    text_color="#121B3D",
    text_default="Starting Motio...",
    always_on_top=True,
)


exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    splash,
    splash.binaries,
    [],
    name="Motio",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon="assets/favicon.ico",
)