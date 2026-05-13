import LiveMap from './LiveMap';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useGoogleMaps } from '../../utils/googleMapsLoader';
import { ArrowLeft, Loader } from 'lucide-react';

function StationDirectionPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const latitude = parseFloat(searchParams.get('lat'));
    const longitude = parseFloat(searchParams.get('lng'));
    const { isLoaded, error } = useGoogleMaps();

  const destination = {
    lat: latitude,
    lng: longitude,
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-black mb-6"
        >
          <ArrowLeft className="w-5 h-5" /> Back
        </button>
        
        <div className="bg-white p-6 rounded-xl shadow-sm mb-6 flex justify-between items-center relative z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Real-time Route to Station</h2>
            <p className="text-gray-500 text-sm">Follow the highlighted path from your current location.</p>
          </div>
          <div className="text-right text-sm text-gray-500">
            <p>Target Lat: {latitude.toFixed(4)}</p>
            <p>Target Lng: {longitude.toFixed(4)}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200 relative h-[60vh] w-full">
          {error ? (
            <div className="absolute inset-0 flex items-center justify-center bg-red-50 text-red-600">
              Failed to load maps API. Please check your connection.
            </div>
          ) : !isLoaded ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50">
              <Loader className="w-8 h-8 text-blue-600 animate-spin mb-4" />
              <p className="text-gray-600 font-medium">Loading Interactive Map...</p>
            </div>
          ) : isNaN(latitude) || isNaN(longitude) ? (
            <div className="absolute inset-0 flex items-center justify-center bg-yellow-50 text-yellow-700">
              Invalid station coordinates provided.
            </div>
          ) : (
            <div className="absolute inset-0">
              <LiveMap destination={destination} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StationDirectionPage;