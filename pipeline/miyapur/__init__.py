"""The recipes of Miyapur (pipeline/miyapur_bake.py runs them in order). Its general parts (boards, names, heights) serve other areas too; whatever holds places of
Miyapur comes with frame.py, which insists on the right area."""
import os

os.environ.setdefault('HYD_AREA', 'miyapur')      # geo.py must know it before it is loaded
