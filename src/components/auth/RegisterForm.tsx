// src/components/auth/RegisterForm.tsx
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

const registerSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio'),
  email: z.string().email('Email inválido'),
  telefono: z.string().min(7, 'Teléfono inválido'),
  zona_cobertura: z.string().min(3, 'Ingresa tu zona de cobertura'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true);
    setError(null);

    // 1. Crear usuario en Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: Math.random().toString(36).slice(-8) + 'A1!', // Contraseña segura temporal
      options: {
        data: {
          nombre: data.nombre,
          telefono: data.telefono,
          zona_cobertura: data.zona_cobertura,
        },
      },
    });

    if (authError) {
      setError('Error: ' + authError.message);
      setLoading(false);
      return;
    }

    // 2. Insertar en tabla `asesores` (usando el ID del usuario)
    if (authData.user) {
      const { error: dbError } = await supabase
        .from('asesores')
        .insert({
          id: authData.user.id, // UUID del usuario
          nombre: data.nombre,
          email: data.email,
          telefono: data.telefono,
          zona_cobertura: data.zona_cobertura,
        });

      if (dbError) {
        setError('Error al guardar perfil: ' + dbError.message);
        setLoading(false);
        return;
      }
    }

    setLoading(false);
    alert('¡Registro exitoso! Revisa tu correo para confirmar tu cuenta.');
    router.push('/auth/login');
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-xl shadow-md border">
      <h1 className="text-2xl font-bold text-center mb-6 text-gray-900">
        Únete a InmoLibre
      </h1>
      {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Input
            {...register('nombre')}
            placeholder="Nombre completo"
            className="w-full"
          />
          {errors.nombre && (
            <p className="text-red-500 text-sm mt-1">{errors.nombre.message}</p>
          )}
        </div>

        <div>
          <Input
            {...register('email')}
            type="email"
            placeholder="Correo electrónico"
            className="w-full"
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <Input
            {...register('telefono')}
            placeholder="Teléfono (ej: +51 999 888 777)"
            className="w-full"
          />
          {errors.telefono && (
            <p className="text-red-500 text-sm mt-1">{errors.telefono.message}</p>
          )}
        </div>

        <div>
          <Input
            {...register('zona_cobertura')}
            placeholder="Zona de cobertura (ej: Lima - Miraflores)"
            className="w-full"
          />
          {errors.zona_cobertura && (
            <p className="text-red-500 text-sm mt-1">
              {errors.zona_cobertura.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700"
          disabled={loading}
        >
          {loading ? 'Creando cuenta...' : 'Crear cuenta gratuita'}
        </Button>
      </form>
      <p className="text-center text-sm text-gray-600 mt-4">
        Al registrarte, aceptas nuestros{' '}
        <a href="#" className="text-blue-600 hover:underline">
          Términos
        </a>
        .
      </p>
    </div>
  );
}