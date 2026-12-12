"""Fuente única de verdad para los barberos activos en el backend.

El frontend lleva su propia lista en ``frontend/lib/barberos.ts``
(``activo: true/false`` + ``getBarberosActivos()``); ambos lados deben
mantenerse en sync. Aquí la lista activa se controla por la variable de
entorno ``BARBEROS_ACTIVOS`` (nombres completos separados por comas,
exactamente como aparecen en ``barberos.ts``), con default ``"Alonso Lobo"``.

Todas las funciones leen el entorno en cada llamada (no al importar) para
que un cambio de env + reinicio del proceso surta efecto sin tocar código.
"""

import os

_ENV_ON = frozenset({"1", "true", "yes", "on"})

BARBERO_PRINCIPAL_DEFAULT = "Alonso Lobo"

# Identificadores cortos que usa el flujo de sellos (GET /stamps/qr?barbero=...).
# Para barberos nuevos sin alias conocido se acepta el primer y el último
# token del nombre completo (p. ej. "Juan" o "Pérez" para "Juan Pérez").
_ALIAS_STAMP_CONOCIDOS = {
    "Alonso Lobo": "Lobo",
    "Ian Bustos Navarrete": "Ian",
}


def get_barberos_activos() -> list[str]:
    """Nombres completos de barberos activos según ``BARBEROS_ACTIVOS``."""
    raw = os.getenv("BARBEROS_ACTIVOS", BARBERO_PRINCIPAL_DEFAULT).strip()
    nombres = [b.strip() for b in raw.split(",") if b.strip()]
    return nombres or [BARBERO_PRINCIPAL_DEFAULT]


def es_barbero_activo(barbero: str | None) -> bool:
    """True si ``barbero`` (nombre completo) está en la lista activa."""
    if not barbero:
        return False
    return barbero.strip() in get_barberos_activos()


def get_barberos_stamp_validos() -> set[str]:
    """Valores aceptados por /stamps/qr derivados de los barberos activos."""
    validos: set[str] = set()
    for nombre in get_barberos_activos():
        validos.add(nombre)
        alias = _ALIAS_STAMP_CONOCIDOS.get(nombre)
        if alias:
            validos.add(alias)
        else:
            partes = nombre.split()
            if partes:
                validos.add(partes[0])
                validos.add(partes[-1])
    return validos


def es_barbero_stamp_valido(barbero: str | None) -> bool:
    """True si ``barbero`` es un valor válido de sellos para un barbero activo."""
    if not barbero:
        return False
    return barbero.strip() in get_barberos_stamp_validos()


def es_barber_2_activo() -> bool:
    """Segundo barbero (cuenta ADMIN2_*) activo según ``BARBER_2_ACTIVO``.

    Default ``"false"``: mientras esté inactivo, el login de la segunda
    cuenta se rechaza aunque la cuenta exista en la BD.
    """
    return os.getenv("BARBER_2_ACTIVO", "false").strip().lower() in _ENV_ON
