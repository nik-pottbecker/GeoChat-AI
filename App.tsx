import React, { useState, useEffect, useCallback } from 'react';
import type { ChatMessage, ChatMode, UserLocation } from './types';
import ChatPanel from './components/ChatPanel';
import MapDisplay from './components/MapDisplay';
import { generateResponse } from './services/geminiService';
import { SearchIcon, MapIcon } from './components/icons';

const App: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [chatMode, setChatMode] = useState<ChatMode>('search');
    
    const [location, setLocation] = useState<UserLocation | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [isGettingLocation, setIsGettingLocation] = useState<boolean>(true);
    
    const requestLocation = useCallback(() => {
        setIsGettingLocation(true);
        setLocationError(null);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
                setIsGettingLocation(false);
            },
            (err) => {
                setLocationError(err.message);
                setIsGettingLocation(false);
                setChatMode('search'); // Fallback to search mode if location fails
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    }, []);

    useEffect(() => {
        requestLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSendMessage = async (input: string) => {
        const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);
        setError(null);

        try {
            const { text, sources } = await generateResponse(input, chatMode, location);
            const modelMessage: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                content: text,
                sources: sources
            };
            setMessages(prev => [...prev, modelMessage]);
        } catch (err: any) {
            setError(err.message || "An unknown error occurred.");
            const errorMessage: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                content: `Error: ${err.message || "Could not get a response."}`
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    const isMapModeDisabled = isGettingLocation || !!locationError;
    let chatDisabledPlaceholder = "Ask anything...";
    if (chatMode === 'maps' && isGettingLocation) {
        chatDisabledPlaceholder = "Getting your location...";
    } else if (chatMode === 'maps' && locationError) {
        chatDisabledPlaceholder = "Location access denied. Maps mode is disabled.";
    }


    return (
        <div className="h-screen w-screen p-4 flex flex-col bg-slate-900 text-white gap-4">
            <header className="flex-shrink-0 flex justify-between items-center">
                 <h1 className="text-2xl font-bold text-slate-200">GeoChat AI</h1>
                 <div className="flex items-center p-1 bg-slate-800 rounded-full">
                    <button
                        onClick={() => setChatMode('search')}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full transition-colors ${chatMode === 'search' ? 'bg-brand-primary text-white' : 'text-slate-400 hover:bg-slate-700'}`}
                    >
                        <SearchIcon /> Web Search
                    </button>
                    <button
                        onClick={() => setChatMode('maps')}
                        disabled={isMapModeDisabled}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full transition-colors ${chatMode === 'maps' ? 'bg-brand-primary text-white' : 'text-slate-400 hover:bg-slate-700'} disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        <MapIcon /> Map Search
                    </button>
                </div>
            </header>
            
            <main className="flex-grow flex gap-4 overflow-hidden">
                <div className={`transition-all duration-500 ${chatMode === 'maps' && location ? 'w-full md:w-1/2' : 'w-full'}`}>
                    <ChatPanel 
                        messages={messages} 
                        onSendMessage={handleSendMessage} 
                        isLoading={isLoading} 
                        disabled={chatMode === 'maps' && isMapModeDisabled}
                        disabledPlaceholder={chatDisabledPlaceholder}
                    />
                </div>
                <div className={`transition-all duration-500 ${chatMode === 'maps' && location ? 'w-full md:w-1/2' : 'w-0'} overflow-hidden`}>
                    {isGettingLocation && (
                        <div className="h-full w-full bg-slate-800 rounded-lg flex items-center justify-center">
                            <p className="text-slate-400">Fetching your location...</p>
                        </div>
                    )}
                    {locationError && (
                        <div className="h-full w-full bg-slate-800 rounded-lg flex flex-col items-center justify-center p-4">
                            <p className="text-red-400 text-center mb-4">Could not get location: {locationError}</p>
                            <button onClick={requestLocation} className="px-4 py-2 bg-brand-primary rounded-md hover:bg-brand-secondary">
                                Retry
                            </button>
                        </div>
                    )}
                    {location && (
                        <MapDisplay location={location} />
                    )}
                </div>
            </main>
        </div>
    );
};

export default App;
