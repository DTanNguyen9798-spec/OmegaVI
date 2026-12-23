# diunen.py <goc> <ra> <bao hoa> <sang>: nen bot mau do choi, tram hon
import sys
from PIL import Image,ImageEnhance as E
i=Image.open(sys.argv[1]).convert('RGB'); i=E.Brightness(E.Color(i).enhance(float(sys.argv[3]))).enhance(float(sys.argv[4])); i=E.Contrast(i).enhance(1.12); i.save(sys.argv[2],quality=62,method=6)
