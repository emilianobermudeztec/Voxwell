import { useParams, Link } from "wouter";
import { PATIENTS } from "@/data/patients";
import { ArrowLeft, Phone, Keyboard, Heart, Wind, Eye, Droplets, Utensils, Sun, RefreshCw, Smile } from "lucide-react";

export default function CaretakerView() {
  const { patientId } = useParams();
  
  const patientKey = patientId as keyof typeof PATIENTS;
  const patient = PATIENTS[patientKey];

  if (!patient) {
    return <div className="p-8 text-xl">Perfil no encontrado</div>;
  }

  // Map icon strings to Lucide components
  const renderIcon = (name: string) => {
    switch(name) {
      case 'keyboard': return <Keyboard className="w-10 h-10 text-gray-500" />;
      case 'heart': return <Heart className="w-10 h-10 text-rose-500" />;
      case 'wind': return <Wind className="w-10 h-10 text-sky-500" />;
      case 'eye': return <Eye className="w-10 h-10 text-indigo-500" />;
      case 'droplets': return <Droplets className="w-10 h-10 text-blue-500" />;
      case 'utensils': return <Utensils className="w-10 h-10 text-amber-500" />;
      case 'sun': return <Sun className="w-10 h-10 text-amber-400" />;
      case 'refresh-cw': return <RefreshCw className="w-10 h-10 text-emerald-500" />;
      case 'smile': return <Smile className="w-10 h-10 text-green-500" />;
      default: return <Heart className="w-10 h-10 text-gray-500" />;
    }
  };

  const getBannerStyles = (color: string) => {
    switch(color) {
      case 'red': return "bg-red-50 border-b-4 border-red-300 text-red-900";
      case 'yellow': return "bg-amber-50 border-b-4 border-amber-300 text-amber-900";
      case 'green': return "bg-emerald-50 border-b-4 border-emerald-300 text-emerald-900";
      default: return "bg-gray-50 border-b-4 border-gray-300 text-gray-900";
    }
  };

  const getBannerPrefix = (color: string) => {
    switch(color) {
      case 'red': return "🚨";
      case 'yellow': return "⚠️";
      case 'green': return "✅";
      default: return "ℹ️";
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-white flex flex-col">
      {/* Top Banner */}
      <div className={`w-full py-8 px-6 text-center ${getBannerStyles(patient.caretakerBanner)}`}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/caretaker" className="p-4 bg-white/50 hover:bg-white rounded-2xl transition-colors">
            <ArrowLeft className="w-8 h-8" />
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            {getBannerPrefix(patient.caretakerBanner)} Estado de {patient.name}: {patient.caretakerStatus.toUpperCase()}
          </h1>
          <div className="w-16"></div> {/* Spacer for balance */}
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12 flex flex-col gap-12">
        {/* Recommendation Card */}
        <div className="bg-white rounded-3xl border-4 border-gray-100 shadow-2xl p-10 md:p-16">
          <h2 className="text-2xl text-gray-500 font-bold mb-6 uppercase tracking-wider">Recomendación Médica</h2>
          <p className="text-3xl md:text-4xl font-semibold leading-relaxed text-gray-800">
            {patient.recommendation}
          </p>
        </div>

        {/* Signals */}
        <div>
          <h2 className="text-2xl text-gray-500 font-bold mb-8 uppercase tracking-wider px-4">Lo que estamos notando</h2>
          <div className="flex flex-col gap-6">
            {patient.signals.map((signal, idx) => (
              <div key={idx} className="flex items-center gap-8 bg-gray-50 rounded-2xl p-8 border border-gray-100">
                <div className="bg-white p-4 rounded-xl shadow-sm">
                  {renderIcon(signal.icon)}
                </div>
                <p className="text-2xl md:text-3xl text-gray-700 font-medium">{signal.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Button */}
        <div className="mt-auto pt-12 pb-8">
          <button className="w-full py-8 bg-red-600 hover:bg-red-700 text-white rounded-3xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-6 group">
            <Phone className="w-12 h-12 group-hover:scale-110 transition-transform" />
            <span className="text-4xl font-bold tracking-wide">Llamar al equipo médico</span>
          </button>
        </div>
      </main>
    </div>
  );
}
