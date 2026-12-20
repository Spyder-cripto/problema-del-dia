from tablero import Tablero
def ascii(tab, dib, marca=()):
    out=[]
    for r in range(tab.R+1):
        s=''
        for c in range(tab.C):
            l=tab.h(r,c); s+='o'+('===' if l in marca else '---' if dib[l] else '   ')
        out.append(s+'o')
        if r<tab.R:
            s=''
            for c in range(tab.C+1):
                l=tab.v(r,c); s+=('#' if l in marca else '|' if dib[l] else ' ')+('   ' if c<tab.C else '')
            out.append(s)
    return '\n'.join(out)
