from sqlalchemy import Column, Integer, String, DateTime, Boolean
from database.connection import Base
from datetime import datetime
import secrets

class Reserva(Base):
    __tablename__ = "reservas"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    telefono = Column(String, nullable=False)
    email = Column(String, nullable=False)
    barbero = Column(String, nullable=False)
    servicio = Column(String, nullable=False)
    precio = Column(String, nullable=False)
    fecha = Column(String, nullable=False)
    hora = Column(String, nullable=False)
    estado = Column(String, default="pendiente")
    metodo_pago = Column(String, nullable=True)
    adicionales = Column(String, nullable=True)
    adicionales_precio = Column(Integer, nullable=True)
    creado_en = Column(DateTime, default=datetime.utcnow)
    recordatorio_dia_previo_enviado = Column(Boolean, default=False, nullable=False)
    recordatorio_1h_enviado = Column(Boolean, default=False, nullable=False)
    es_miembro_club = Column(Boolean, default=False, nullable=False)
    cancelada_en = Column(DateTime, nullable=True)
    cancel_token = Column(String, unique=True, nullable=True, index=True)
    cancelada_por = Column(String, nullable=True)  # "cliente" o "admin"

    @staticmethod
    def generar_cancel_token() -> str:
        """Genera un token aleatorio de 32+ caracteres para cancelación segura."""
        return secrets.token_urlsafe(32)