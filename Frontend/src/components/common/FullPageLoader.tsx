import { Loader2 } from 'lucide-react';

export default function FullPageLoader() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black">
      <div className="relative">
        {/* Glow Effect */}
        <div className="absolute inset-0 bg-gray-500 rounded-full blur-2xl opacity-20 animate-pulse" />
        
        {/* Logo or Main Icon */}
        <div className="relative flex flex-col items-center gap-6">
          <div className="h-16 w-16 bg-gradient-to-br from-gray-800 to-black border border-gray-700 rounded-2xl flex items-center justify-center shadow-2xl">
            <img src="https://res.cloudinary.com/dnivbb6tf/image/upload/f_auto,q_auto,w_1200,c_limit/D_brhpya.png" alt="Devhoper" className="h-10 w-10" />
          </div>
          
          <div className="flex flex-col items-center gap-2">
            <h2 className="text-xl font-bold text-gradient tracking-tight">Devhoper</h2>
            <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
              <Loader2 className="h-4 w-4 animate-spin" />
              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
