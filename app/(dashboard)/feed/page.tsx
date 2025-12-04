"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Database } from "@/types/supabase";
import { AnimatePresence, motion } from "framer-motion";
import {
  Car,
  MapPin,
  MessageCircle,
  SlidersHorizontal,
  Star,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

type InstructorWithProfile = Database["public"]["Tables"]["instructors"]["Row"];

export default function FeedPage() {
  const { profile } = useAuth();
  const [instructors, setInstructors] = useState<InstructorWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedInstructor, setSelectedInstructor] =
    useState<InstructorWithProfile | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minPrice: "",
    maxPrice: "",
    city: "",
    hasCar: null as boolean | null,
  });

  useEffect(() => {
    const fetchInstructors = async () => {
      const { data, error } = await supabase
        .from("instructors")
        .select("*")
        .eq("status", "active");

      console.log(data);
      if (error) {
        console.error("Error fetching instructors:", error);
      } else {
        setInstructors(data as any);
      }
      setLoading(false);
    };

    fetchInstructors();
  }, []);

  // Set initial city filter based on user's city
  useEffect(() => {
    if (profile?.city && !filters.city) {
      setFilters((prev) => ({ ...prev, city: profile.city || "" }));
    }
  }, [profile, filters.city]);

  const filteredInstructors = instructors.filter((instructor) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      instructor.service_area?.toLowerCase().includes(searchLower) ||
      instructor.full_name?.toLowerCase().includes(searchLower) ||
      instructor.city?.toLowerCase().includes(searchLower) ||
      instructor.car_model?.toLowerCase().includes(searchLower);

    const matchesCity =
      !filters.city ||
      instructor.city?.toLowerCase().includes(filters.city.toLowerCase()) ||
      instructor.service_area
        ?.toLowerCase()
        .includes(filters.city.toLowerCase());

    const matchesMinPrice =
      !filters.minPrice ||
      (instructor.hourly_rate &&
        instructor.hourly_rate >= parseFloat(filters.minPrice));

    const matchesMaxPrice =
      !filters.maxPrice ||
      (instructor.hourly_rate &&
        instructor.hourly_rate <= parseFloat(filters.maxPrice));

    const matchesCar =
      filters.hasCar === null ||
      (filters.hasCar ? instructor.has_car : !instructor.has_car);

    return (
      matchesSearch &&
      matchesCity &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesCar
    );
  });

  const activeFiltersCount = [
    filters.city,
    filters.minPrice,
    filters.maxPrice,
    filters.hasCar !== null,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Floating Filter Bar */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-16 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-xl border-b border-slate-800 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-white transition-colors border border-slate-700"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="font-medium">Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Buscar instrutores..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {activeFiltersCount > 0 && (
              <button
                onClick={() => {
                  setFilters({
                    minPrice: "",
                    maxPrice: "",
                    city: "",
                    hasCar: null,
                  });
                  setSearchTerm("");
                }}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors text-sm"
              >
                Limpar
              </button>
            )}
          </div>

          {/* Expanded Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-4 pt-4 border-t border-slate-800 overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-2">
                      Cidade
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="Ex: São Paulo"
                      value={filters.city}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          city: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-2">
                      Preço Mínimo
                    </label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="R$ 0"
                      value={filters.minPrice}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          minPrice: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-2">
                      Preço Máximo
                    </label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="R$ 200"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          maxPrice: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-2">
                      Veículo
                    </label>
                    <select
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      value={
                        filters.hasCar === null
                          ? ""
                          : filters.hasCar
                          ? "yes"
                          : "no"
                      }
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          hasCar:
                            e.target.value === ""
                              ? null
                              : e.target.value === "yes",
                        }))
                      }
                    >
                      <option value="">Todos</option>
                      <option value="yes">Com carro</option>
                      <option value="no">Sem carro</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Feed Content */}
      <div className="pt-32 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-slate-400">Carregando instrutores...</p>
            </div>
          ) : filteredInstructors.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/30 rounded-3xl border border-slate-800 border-dashed">
              <div className="bg-slate-800/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-slate-500" />
              </div>
              <h3 className="text-lg font-medium text-white mb-1">
                Nenhum instrutor encontrado
              </h3>
              <p className="text-slate-500 mb-6">
                Tente ajustar os filtros ou buscar por outro termo.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({
                    minPrice: "",
                    maxPrice: "",
                    city: "",
                    hasCar: null,
                  });
                  setSearchTerm("");
                }}
                className="border-slate-700 hover:bg-slate-800 text-slate-300"
              >
                Limpar filtros
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredInstructors.map((instructor, index) => (
                <motion.div
                  key={instructor.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1"
                >
                  <div className="p-6">
                    <div className="flex items-center mb-6">
                      <div className="h-14 w-14 rounded-full bg-gradient-to-br from-blue-600 to-blue-400 p-[2px]">
                        <div className="h-full w-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden relative">
                          {instructor.avatar_url ? (
                            <img
                              src={instructor.avatar_url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <User className="h-6 w-6 text-blue-400" />
                          )}
                        </div>
                      </div>
                      <div className="ml-4 flex-1">
                        <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                          {instructor.full_name}
                        </h3>
                        <div className="flex items-center text-yellow-400 mt-1">
                          <Star className="h-4 w-4 fill-current" />
                          <span className="ml-1 text-sm font-medium text-slate-300">
                            5.0{" "}
                            <span className="text-slate-500 text-xs font-normal">
                              (Novo)
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-sm text-slate-400 bg-slate-950/50 py-2 px-3 rounded-lg">
                        <Car className="h-4 w-4 mr-3 text-blue-500" />
                        {instructor.has_car
                          ? instructor.car_model
                          : "Não possui carro"}
                      </div>
                      <div className="flex items-center text-sm text-slate-400 bg-slate-950/50 py-2 px-3 rounded-lg">
                        <MapPin className="h-4 w-4 mr-3 text-blue-500" />
                        {instructor.service_area || instructor.city}
                      </div>
                    </div>

                    <p className="text-sm text-slate-400 line-clamp-2 mb-6 leading-relaxed">
                      {instructor.bio ||
                        "Instrutor experiente focado em direção defensiva e aprovação no exame prático."}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                      <div>
                        <span className="text-2xl font-bold text-white">
                          R$ {instructor.hourly_rate?.toFixed(0)}
                        </span>
                        <span className="text-xs text-slate-500 font-medium uppercase ml-1">
                          /hora
                        </span>
                      </div>
                      <Button
                        onClick={() => setSelectedInstructor(instructor)}
                        variant="glow"
                        size="sm"
                        className="rounded-lg"
                      >
                        Ver Detalhes
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal for Instructor Details */}
      <AnimatePresence>
        {selectedInstructor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto"
            aria-labelledby="modal-title"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
              <div
                className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
                aria-hidden="true"
                onClick={() => setSelectedInstructor(null)}
              ></div>

              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="inline-block align-bottom bg-slate-900 rounded-3xl text-left overflow-hidden shadow-2xl shadow-blue-900/20 transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full border border-slate-800"
              >
                <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                      <div className="flex items-center justify-between mb-6">
                        <h3
                          className="text-2xl leading-6 font-bold text-white"
                          id="modal-title"
                        >
                          {selectedInstructor.full_name}
                        </h3>
                        <button
                          onClick={() => setSelectedInstructor(null)}
                          className="text-slate-500 hover:text-white transition-colors"
                        >
                          <X className="h-6 w-6" />
                        </button>
                      </div>

                      <div className="space-y-4">
                        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                          <p className="text-slate-300 leading-relaxed">
                            {selectedInstructor.bio ||
                              "Sem descrição disponível."}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                            <span className="block text-xs text-slate-500 uppercase font-bold mb-1">
                              Veículo
                            </span>
                            <span className="text-white font-medium flex items-center gap-2">
                              <Car className="w-4 h-4 text-blue-500" />
                              {selectedInstructor.has_car
                                ? selectedInstructor.car_model
                                : "Não possui carro"}
                            </span>
                          </div>
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                            <span className="block text-xs text-slate-500 uppercase font-bold mb-1">
                              Preço
                            </span>
                            <span className="text-white font-medium flex items-center gap-2">
                              R$ {selectedInstructor.hourly_rate?.toFixed(2)}/h
                            </span>
                          </div>
                        </div>

                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                          <span className="block text-xs text-slate-500 uppercase font-bold mb-1">
                            Região de Atendimento
                          </span>
                          <span className="text-white font-medium flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-red-500" />
                            {selectedInstructor.service_area ||
                              selectedInstructor.city}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-950/50 px-4 py-4 sm:px-6 flex flex-row-reverse gap-3 border-t border-slate-800">
                  <a
                    href={`https://wa.me/?text=Olá, vi seu perfil no Aula Fácil e gostaria de agendar uma aula.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex justify-center items-center rounded-xl border border-transparent shadow-lg px-4 py-3 bg-green-600 text-base font-medium text-white hover:bg-green-500 focus:outline-none sm:w-auto sm:text-sm transition-all"
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Solicitar via WhatsApp
                  </a>
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-xl border border-slate-700 shadow-sm px-4 py-3 bg-transparent text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white focus:outline-none sm:mt-0 sm:w-auto sm:text-sm transition-all"
                    onClick={() => setSelectedInstructor(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
