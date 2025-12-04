'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export default function InstructorDashboard() {
  const { profile } = useAuth();
  const router = useRouter();
  const [status, setStatus] = useState<'pending' | 'active' | 'rejected' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      const checkStatus = async () => {
        const { data } = await supabase
          .from('instructors')
          .select('status')
          .eq('id', profile.id)
          .single();
        
        if (data) {
          setStatus((data as any).status);
        } else {
            // If no instructor record found, maybe just created, but trigger should handle.
            // Or if manual, redirect to onboarding.
        }
        setLoading(false);
      };
      checkStatus();
    } else if (profile === null && loading === false) {
        // Not logged in
        router.push('/login');
    }
  }, [profile, loading, router]);

  if (loading) return <div className="p-8 text-center">Carregando...</div>;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Painel do Instrutor</h1>

      <div className="bg-white overflow-hidden shadow rounded-lg mb-8">
        <div className="p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {status === 'active' ? (
                <CheckCircle className="h-10 w-10 text-green-500" />
              ) : status === 'pending' ? (
                <Clock className="h-10 w-10 text-yellow-500" />
              ) : (
                <AlertTriangle className="h-10 w-10 text-red-500" />
              )}
            </div>
            <div className="ml-4">
              <h2 className="text-lg font-medium text-gray-900">Status da Conta</h2>
              <p className="text-gray-500">
                {status === 'active' 
                  ? 'Sua conta está ativa! Você já pode receber solicitações de aula.' 
                  : status === 'pending'
                  ? 'Sua conta está em análise. Verificaremos seus documentos em breve.'
                  : 'Sua conta precisa de atenção. Verifique seus documentos.'}
              </p>
            </div>
            <div className="ml-auto">
               <Link href="/instructor/onboarding" className="text-blue-600 hover:text-blue-800 font-medium">
                 Editar Perfil / Documentos
               </Link>
            </div>
          </div>
        </div>
      </div>

      {status === 'active' && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Stats Placeholders */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Solicitações Pendentes</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">0</dd>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Aulas Agendadas</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">0</dd>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Ganhos do Mês</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">R$ 0,00</dd>
            </div>
          </div>
        </div>
      )}
      
      {status === 'active' && (
        <div className="mt-8 bg-white shadow rounded-lg p-6 text-center text-gray-500">
          <p>Nenhuma solicitação de aula no momento.</p>
        </div>
      )}
    </div>
  );
}

