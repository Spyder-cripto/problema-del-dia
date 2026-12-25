"""Calcula el recorrido del Bolts Loop (los DATOS de index.html). Necesita numpy y scipy.

Unidades: lado del cubo = 1. En cada pieza: x = eje del agujero (hacia la cara con los
dientes cerca), z = eje del tornillo. Imprime el JSON: [separación entre centros, ángulo de
ranura en grados de rojo/verde, morado/amarillo y azul/naranja, cuaternión del conjunto].
"""
import json
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

# Medido en la foto: zigzag redondeado de ciclo 2, de -204° a 24°; altura del máximo de cada pareja
MAXIMO = [1049 / 478, 729 / 478, 409 / 478]
DIENTE = .303  # del centro del cubo al plano de los dientes


def zigzag(p):
    q = np.linspace(-.5, .5, 21) * .18
    onda = lambda p: np.mean(4 * np.abs((p + q) % 1 - .5) - 1)
    return onda(p) / onda(0)


def ranura(k, D):
    return np.radians(-90 + 114 * zigzag((D - MAXIMO[k]) / 2))


def paso(d, a):
    M = np.eye(4)
    M[:3, 0] = [0, 0, -1]
    M[:3, 1] = [-np.cos(a), -np.sin(a), 0]
    M[:3, 2] = np.cross(M[:3, 0], M[:3, 1])
    M[2, 3] = d
    return M


def cadena(d, a):
    F = [np.eye(4)]
    for i in range(6):
        F.append(F[-1] @ paso(d, a[i % 3]))
    return F


def cierre(d, a):
    M = cadena(d, a)[-1]
    return np.r_[M[:3, 3], M[2, 1] - M[1, 2], M[0, 2] - M[2, 0], M[1, 0] - M[0, 1]]


filas = []
for d in np.arange(2.82, .995, -.02):
    foto = np.array([ranura(k, d - DIENTE) for k in range(3)])
    a = least_squares(lambda a: np.r_[100 * cierre(d, a), .01 * (a - foto)], foto).x
    assert np.abs(cierre(d, a)).max() < 1e-6, "el anillo no cierra"
    assert np.degrees(np.abs(a - foto)).max() < 7, "se aparta de la foto"
    filas.append([round(float(d), 3), *np.degrees(a)])
filas[-1] = [1.0, -90, -180, 0]  # cubos juntos: ángulos rectos exactos

previo, salida = None, []
for d, *g in filas[::-1]:  # desde el final, para que el conjunto gire lo mínimo en pantalla
    F = cadena(d, np.radians(g))[:6]
    c = np.mean([m[:3, 3] for m in F], 0)
    V = np.array([v for m in F for v in (m[:3, 3] - c, m[:3, 2])])
    Q = Rotation.identity() if previo is None else Rotation.align_vectors(previo, V)[0]
    previo = Q.apply(V)
    salida.append([d, *[round(float(x), 1) for x in g], *[round(float(x), 4) for x in Q.as_quat()]])
print(json.dumps(salida[::-1], separators=(",", ":")))
