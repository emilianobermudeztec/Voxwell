import { Link } from "wouter";
import { PATIENTS } from "@/data/patients";
import { HeartHandshake, ArrowLeft } from "lucide-react";

export default function CaretakerSelect() {
  return (
    <div className="min-h-[100dvh] w-full bg-orange-50/50 caretakers-portal">
      <header className="bg-white border-b border-orange-100 py-6 px-8 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-gray-400 hover:text-gray-800 transition-colors p-3 bg-gray-50 rounded-xl hover:bg-gray-100">
            <ArrowLeft className="w-8 h-8" />
          </Link>
          <div className="flex items-center gap-3">
            <HeartHandshake className="w-10 h-10 text-orange-500" />
            <h1 className="text-3xl font-bold text-gray-800">Portal Familiar</h1>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-8 py-16">
        <h2 className="text-4xl font-bold text-center text-gray-800 mb-4">¿A quién estamos cuidando hoy?</h2>
        <p className="text-xl text-center text-gray-500 mb-16">Selecciona el perfil para ver recomendaciones sencillas y directas.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {Object.values(PATIENTS).map(patient => {
            // Very simplified view for caretakers
            return (
              <Link key={patient.id} href={`/caretaker/${patient.id}`} className="block focus:outline-none">
                <div className="bg-white rounded-3xl p-10 border-2 border-orange-100 hover:border-orange-300 hover:shadow-2xl transition-all text-center cursor-pointer group">
                  <div className="w-32 h-32 mx-auto rounded-full bg-orange-100 flex items-center justify-center text-4xl font-bold text-orange-600 mb-6 group-hover:scale-110 transition-transform">
                    {patient.name.substring(0, 2).toUpperCase()}
                  </div>
                  <h3 className="text-4xl font-bold text-gray-800 mb-2">{patient.name}</h3>
                  <p className="text-2xl text-gray-500">Tocar para ver estado</p>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
