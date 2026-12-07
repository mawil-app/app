import sys
from PIL import Image
fs=sys.argv[2:]; out=sys.argv[1]
ims=[Image.open(f'out/stills/f{f}.png') for f in fs]
w,h=ims[0].size
cols=2; rows=(len(ims)+1)//2
m=Image.new('RGB',(w*cols,h*rows),'white')
for i,im in enumerate(ims): m.paste(im,((i%cols)*w,(i//cols)*h))
m.save(out)
