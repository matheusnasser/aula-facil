'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Upload, Check, AlertCircle, Car, DollarSign, MapPin, Phone, CreditCard, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Onboarding() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [formData, setFormData] = useState({
    phone: '',
    bio: '',
    hourly_rate: '',
    service_area: '',
    car_model: '',
    has_own_vehicle: true,
  });

  const [documents, setDocuments] = useState({
    cnh: null as string | null,
    crlv: null as string | null,
    insurance: null as string | null,
    selfie: null as string | null,
  });

  useEffect(() => {
    if (profile) {
      const loadInstructorData = async () => {
        const { data: instructor } = await supabase
          .from('instructors')
          .select('*')
          .eq('id', profile.id)
          .single();
        
        // Load phone from profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('phone')
          .eq('id', profile.id)
          .single();

        if (instructor) {
          setFormData({
            phone: (profileData as any)?.phone || '',
            bio: instructor.bio || '',
            hourly_rate: instructor.hourly_rate?.toString() || '',
            service_area: instructor.service_area || '',
            car_model: instructor.car_model || '',
            has_own_vehicle: instructor.has_own_vehicle ?? true,
          });
          
          if (instructor.status === 'active') {
            router.push('/instructor/dashboard');
          }
        }

        const { data: docs } = await supabase
          .from('instructor_documents')
          .select('document_type, file_url')
          .eq('instructor_id', profile.id);
        
        if (docs) {
          const newDocs = { ...documents };
          docs.forEach(doc => {
            if (doc.document_type === 'cnh') newDocs.cnh = doc.file_url;
            if (doc.document_type === 'crlv') newDocs.crlv = doc.file_url;
            if (doc.document_type === 'insurance') newDocs.insurance = doc.file_url;
            if (doc.document_type === 'selfie') newDocs.selfie = doc.file_url;
          });
          setDocuments(newDocs);
        }
      };
      loadInstructorData();
    }
  }, [profile, router]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'cnh' | 'crlv' | 'insurance' | 'selfie') => {
    if (!e.target.files || e.target.files.length === 0 || !user) return;
    
    const file = e.target.files[0];
    setUploading(type);
    setMessage(null);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${type}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase
        .from('instructor_documents')
        .upsert({
          instructor_id: user.id,
          document_type: type,
          file_url: fileName,
          status: 'pending'
        }, { onConflict: 'instructor_id, document_type' as any });

      if (dbError) throw dbError;

      // If selfie, also update avatar_url in instructors
      if (type === 'selfie') {
        // Get public URL
        const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(fileName);
        
        const { error: updateAvatarError } = await supabase
          .from('instructors')
          .update({ avatar_url: publicUrl })
          .eq('id', user.id);
          
        if (updateAvatarError) console.error('Error updating avatar:', updateAvatarError);
      }

      setDocuments(prev => ({ ...prev, [type]: fileName }));
      setMessage({ type: 'success', text: `Documento ${type.toUpperCase()} enviado com sucesso!` });

    } catch (error: any) {
      setMessage({ type: 'error', text: 'Erro ao enviar documento: ' + error.message });
    } finally {
      setUploading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.phone) {
      setMessage({ type: 'error', text: 'O telefone é obrigatório.' });
      return;
    }

    if (!documents.cnh) {
      setMessage({ type: 'error', text: 'A CNH é obrigatória.' });
      return;
    }

    if (!documents.selfie) {
      setMessage({ type: 'error', text: 'A Selfie é obrigatória.' });
      return;
    }

    if (formData.has_own_vehicle) {
      if (!documents.insurance) {
        setMessage({ type: 'error', text: 'O Seguro é obrigatório para quem possui veículo próprio.' });
        return;
      }
      if (!documents.crlv) {
        setMessage({ type: 'error', text: 'O CRLV é obrigatório para quem possui veículo próprio.' });
        return;
      }
      if (!formData.car_model) {
        setMessage({ type: 'error', text: 'O modelo do carro é obrigatório.' });
        return;
      }
    }

    setLoading(true);
    try {
      // Update profile phone
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ phone: formData.phone })
        .eq('id', user!.id);

      if (profileError) throw profileError;

      // Update instructor data
      const { error: instructorError } = await supabase
        .from('instructors')
        .update({
          bio: formData.bio,
          hourly_rate: parseFloat(formData.hourly_rate),
          service_area: formData.service_area,
          car_model: formData.has_own_vehicle ? formData.car_model : null,
          has_own_vehicle: formData.has_own_vehicle,
          status: 'pending'
        })
        .eq('id', user!.id);

      if (instructorError) throw instructorError;
      
      router.push('/instructor/dashboard');
    } catch (error: any) {
      setMessage({ type: 'error', text: 'Erro ao salvar perfil: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white">Complete seu Perfil</h1>
          <p className="mt-3 text-slate-400">Para começar a dar aulas, precisamos validar seus documentos e informações.</p>
        </div>

        {message && (
          <div className={`mb-8 p-4 rounded-xl border ${message.type === 'success' ? 'bg-green-950/30 border-green-900 text-green-400' : 'bg-red-950/30 border-red-900 text-red-400'}`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-3xl p-8 shadow-lg">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Car className="w-5 h-5 text-blue-400" />
                Informações do Perfil
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Celular / WhatsApp</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="tel"
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="(11) 99999-9999"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center space-x-3 p-4 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-blue-500/50 transition-colors">
                    <input
                      type="checkbox"
                      className="w-5 h-5 rounded border-slate-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-slate-900 bg-slate-800"
                      checked={formData.has_own_vehicle}
                      onChange={e => setFormData({...formData, has_own_vehicle: e.target.checked})}
                    />
                    <span className="text-white font-medium">Possuo veículo próprio para as aulas</span>
                  </label>
                  <p className="text-xs text-slate-500 mt-2 px-1">
                    Se você não possui veículo, precisará utilizar o carro do aluno ou de parceiros.
                  </p>
                </div>

                {formData.has_own_vehicle && (
                  <div className="animate-accordion-down overflow-hidden">
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-300 mb-2">Modelo do Carro</label>
                      <input
                        type="text"
                        required={formData.has_own_vehicle}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        placeholder="Ex: VW Gol 2020"
                        value={formData.car_model}
                        onChange={e => setFormData({...formData, car_model: e.target.value})}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Preço por Hora (R$)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="number"
                        required
                        min="1"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        placeholder="80"
                        value={formData.hourly_rate}
                        onChange={e => setFormData({...formData, hourly_rate: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Área de Atuação</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        placeholder="Ex: Zona Sul - São Paulo"
                        value={formData.service_area}
                        onChange={e => setFormData({...formData, service_area: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Sobre Você (Bio)</label>
                  <textarea
                    rows={4}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="Conte um pouco sobre sua experiência, anos de CNH, etc..."
                    value={formData.bio}
                    onChange={e => setFormData({...formData, bio: e.target.value})}
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    disabled={loading}
                    size="lg"
                    className="rounded-xl font-bold shadow-lg shadow-blue-900/20"
                  >
                    {loading ? 'Salvando...' : 'Enviar para Análise'}
                  </Button>
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-3xl p-8 shadow-lg">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-400" />
                Documentos
              </h2>
              <div className="space-y-4">
                <div className="group relative bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-blue-500/50 transition-all duration-300">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-white text-sm">
                        Selfie (Foto de Perfil) <span className="text-red-400">*</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {documents.selfie ? 'Arquivo enviado' : 'Pendente'}
                      </p>
                    </div>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${documents.selfie ? 'bg-green-500/10 text-green-400' : 'bg-slate-800 text-slate-400'}`}>
                      {documents.selfie ? <Check className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                    </div>
                  </div>
                  <label className="absolute inset-0 cursor-pointer">
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'selfie')}
                      disabled={uploading !== null}
                    />
                  </label>
                </div>

                <div className="group relative bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-blue-500/50 transition-all duration-300">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-white text-sm">
                        CNH (Com EAR) <span className="text-red-400">*</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {documents.cnh ? 'Arquivo enviado' : 'Pendente'}
                      </p>
                    </div>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${documents.cnh ? 'bg-green-500/10 text-green-400' : 'bg-slate-800 text-slate-400'}`}>
                      {documents.cnh ? <Check className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                    </div>
                  </div>
                  <label className="absolute inset-0 cursor-pointer">
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*,.pdf"
                      onChange={(e) => handleFileUpload(e, 'cnh')}
                      disabled={uploading !== null}
                    />
                  </label>
                </div>

                {formData.has_own_vehicle && (
                  <>
                    <div className="group relative bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-blue-500/50 transition-all duration-300">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-white text-sm">
                            CRLV do Veículo <span className="text-red-400">*</span>
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {documents.crlv ? 'Arquivo enviado' : 'Pendente'}
                          </p>
                        </div>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${documents.crlv ? 'bg-green-500/10 text-green-400' : 'bg-slate-800 text-slate-400'}`}>
                          {documents.crlv ? <Check className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                        </div>
                      </div>
                      <label className="absolute inset-0 cursor-pointer">
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload(e, 'crlv')}
                          disabled={uploading !== null}
                        />
                      </label>
                    </div>

                    <div className="group relative bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-blue-500/50 transition-all duration-300">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-white text-sm">
                            Apólice de Seguro <span className="text-red-400">*</span>
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {documents.insurance ? 'Arquivo enviado' : 'Pendente'}
                          </p>
                        </div>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${documents.insurance ? 'bg-green-500/10 text-green-400' : 'bg-slate-800 text-slate-400'}`}>
                          {documents.insurance ? <Check className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                        </div>
                      </div>
                      <label className="absolute inset-0 cursor-pointer">
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload(e, 'insurance')}
                          disabled={uploading !== null}
                        />
                      </label>
                    </div>
                  </>
                )}
              </div>
              {!formData.has_own_vehicle && (
                <div className="mt-4 p-3 bg-blue-950/30 border border-blue-900/50 rounded-xl flex items-start gap-3">
                  <HelpCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-300 leading-relaxed">
                    Como você não possui veículo próprio, apenas a CNH é necessária para validação.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
