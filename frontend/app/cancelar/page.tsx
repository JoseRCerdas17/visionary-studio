"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

interface ReservaDetalle {
  id: number;
  nombre: string;
  servicio: string;
  fecha: string;
  hora: string;
  barbero: string;
  estado: string;
  cancel_token?: string | null;
}

function CancelarContenido() {
  const [estado, setEstado] = useState<"cargando" | "confirmar" | "cancelando" | "exito" | "ya_cancelada" | "error">("cargando");
  const [reserva, setReserva] = useState<ReservaDetalle | null>(null);
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const legacyId = searchParams.get("id");

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  // Cargar detalles de la reserva
  useEffect(() => {
    const loadReserva = async () => {
      if (!token && !legacyId) {
        setEstado("error");
        return;
      }

      try {
        let url: string;
        if (token) {
          url = `${API}/reservas/cancelar/token/${token}`;
        } else {
          // Legacy: usar endpoint de solo lectura por ID
          url = `${API}/reservas/cancelar/${legacyId}`;
        }

        const res = await fetch(url);
        if (!res.ok) {
          if (res.status === 400) {
            setEstado("ya_cancelada");
            return;
          }
          throw new Error("Error al cargar la reserva");
        }

        const data = await res.json();
        setReserva(data);

        // Si ya está cancelada, mostrar estado
        if (data.estado === "cancelada") {
          setEstado("ya_cancelada");
        } else {
          setEstado("confirmar");
        }
      } catch {
        setEstado("error");
      }
    };

    loadReserva();
  }, [token, legacyId, API]);

  const handleCancelar = async () => {
    const effectiveToken = token || reserva?.cancel_token;
    if (!effectiveToken || !reserva) return;
    setEstado("cancelando");

    try {
      const res = await fetch(`${API}/reservas/cancelar/${effectiveToken}`, {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error("Error al cancelar");
      }

      setEstado("exito");
    } catch {
      setEstado("error");
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4">
      <div className="bg-dark-card border border-dark-border rounded-xl p-8 max-w-md w-full text-center">

        {estado === "cargando" && (
          <>
            <div className="w-16 h-16 rounded-full border-2 border-gold border-t-transparent animate-spin mx-auto mb-6" />
            <p className="text-gray-500 text-sm">Cargando tu cita...</p>
          </>
        )}

        {estado === "confirmar" && reserva && (
          <>
            <div className="w-16 h-16 rounded-full bg-dark-surface border border-gold flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl">⚠️</span>
            </div>
            <h1 className="text-white font-black text-2xl uppercase mb-2" style={{fontFamily: "Georgia, serif"}}>
              Confirmar <span className="text-gold">Cancelación</span>
            </h1>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              ¿Estás seguro de que quieres cancelar esta cita?
            </p>

            {/* Detalles de la reserva */}
            <div className="bg-dark-surface border border-dark-border rounded-lg p-5 mb-6 text-left">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Nombre</span>
                  <span className="text-white font-medium">{reserva.nombre}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Servicio</span>
                  <span className="text-white font-medium">{reserva.servicio}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Fecha</span>
                  <span className="text-white font-medium">{reserva.fecha}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Hora</span>
                  <span className="text-white font-medium">{reserva.hora}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Barbero</span>
                  <span className="text-white font-medium">{reserva.barbero}</span>
                </div>
              </div>
            </div>

            <p className="text-gray-600 text-xs mb-6">
              Esta acción no se puede deshacer. El horario quedará disponible para otros clientes.
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleCancelar}
                className="bg-red-600 hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest py-3 rounded-lg transition-colors"
              >
                Sí, cancelar mi cita
              </button>
              <Link href="/reservar" className="btn-outline w-full uppercase tracking-widest text-sm py-3 block text-center">
                Volver sin cancelar
              </Link>
            </div>
          </>
        )}

        {estado === "cancelando" && (
          <>
            <div className="w-16 h-16 rounded-full border-2 border-gold border-t-transparent animate-spin mx-auto mb-6" />
            <p className="text-gray-500 text-sm">Cancelando tu cita...</p>
          </>
        )}

        {estado === "exito" && (
          <>
            <div className="w-16 h-16 rounded-full bg-dark-surface border border-dark-border flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl">✓</span>
            </div>
            <h1 className="text-white font-black text-2xl uppercase mb-2" style={{fontFamily: "Georgia, serif"}}>
              Cita <span className="text-gold">Cancelada</span>
            </h1>
            <p className="text-gray-500 text-sm leading-relaxed mb-8">
              Tu cita ha sido cancelada exitosamente. El horario quedará disponible para otros clientes.
              Recibirás un email de confirmación.
            </p>
            <div className="flex flex-col gap-3">
              <Link href="/reservar" className="btn-gold w-full uppercase tracking-widest text-sm py-3 block text-center">
                Agendar Nueva Cita
              </Link>
              <a href="https://wa.me/50662009558" target="_blank" className="btn-outline w-full uppercase tracking-widest text-sm py-3 block text-center">
                Contactar por WhatsApp
              </a>
              <Link href="/" className="text-gray-600 text-xs uppercase tracking-wider hover:text-gold transition-colors">
                Volver al inicio
              </Link>
            </div>
          </>
        )}

        {estado === "ya_cancelada" && (
          <>
            <div className="w-16 h-16 rounded-full bg-dark-surface border border-dark-border flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl">ℹ️</span>
            </div>
            <h1 className="text-white font-black text-2xl uppercase mb-2" style={{fontFamily: "Georgia, serif"}}>
              Ya <span className="text-gold">Cancelada</span>
            </h1>
            <p className="text-gray-500 text-sm leading-relaxed mb-8">
              Esta cita ya fue cancelada anteriormente.
            </p>
            <div className="flex flex-col gap-3">
              <Link href="/reservar" className="btn-gold w-full uppercase tracking-widest text-sm py-3 block text-center">
                Agendar Nueva Cita
              </Link>
              <Link href="/" className="text-gray-600 text-xs uppercase tracking-wider hover:text-gold transition-colors">
                Volver al inicio
              </Link>
            </div>
          </>
        )}

        {estado === "error" && (
          <>
            <div className="w-16 h-16 rounded-full bg-dark-surface border border-red-900 flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl">✕</span>
            </div>
            <h1 className="text-white font-black text-2xl uppercase mb-2" style={{fontFamily: "Georgia, serif"}}>
              Error
            </h1>
            <p className="text-gray-500 text-sm leading-relaxed mb-8">
              No pudimos procesar tu solicitud. Por favor contáctanos directamente por WhatsApp.
            </p>
            <div className="flex flex-col gap-3">
              <a href="https://wa.me/50662009558" target="_blank" className="btn-gold w-full uppercase tracking-widest text-sm py-3 block text-center">
                Contactar por WhatsApp
              </a>
              <Link href="/" className="text-gray-600 text-xs uppercase tracking-wider hover:text-gold transition-colors">
                Volver al inicio
              </Link>
            </div>
          </>
        )}

        <div className="mt-8 pt-6 border-t border-dark-border">
          <p className="text-gold font-black text-sm tracking-widest uppercase">Visionary Studio</p>
          <p className="text-gray-600 text-xs mt-1">Barber Shop · Liberia, Guanacaste</p>
        </div>

      </div>
    </div>
  );
}

export default function CancelarCita() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-2 border-gold border-t-transparent animate-spin" />
      </div>
    }>
      <CancelarContenido />
    </Suspense>
  );
}