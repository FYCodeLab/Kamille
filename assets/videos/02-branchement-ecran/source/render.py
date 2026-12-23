import subprocess, pathlib, cairosvg, concurrent.futures
root=pathlib.Path(__file__).resolve().parent
subprocess.run(['node','render.cjs'],cwd=root,check=True)
def convert(p): cairosvg.svg2png(url=str(p),write_to=str(p.with_suffix('.png')))
with concurrent.futures.ProcessPoolExecutor(max_workers=8) as pool: list(pool.map(convert,sorted((root/'frames').glob('*.svg'))))
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','15','-i','frames/%04d.png','-r','30','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart','Branchement_K1000_V3.mp4'],cwd=root,check=True)
