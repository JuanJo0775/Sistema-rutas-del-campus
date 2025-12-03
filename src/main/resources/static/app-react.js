const { useState, useEffect, useRef } = React;

const DijkstraCampusApp = () => {
    const [grafoData, setGrafoData] = useState(null);
    const [origen, setOrigen] = useState('EP');
    const [destino, setDestino] = useState('RE');
    const [resultado, setResultado] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);
    const canvasRef = useRef(null);

    // Cargar datos del grafo al iniciar
    useEffect(() => {
        cargarGrafo();
    }, []);

    // Redibujar canvas cuando cambie el resultado
    useEffect(() => {
        if (grafoData && canvasRef.current) {
            dibujarGrafo();
        }
    }, [grafoData, resultado, origen, destino]);

    const cargarGrafo = async () => {
        try {
            const response = await fetch('http://localhost:4567/api/grafo');
            const data = await response.json();
            setGrafoData(data);
            setError(null);
        } catch (err) {
            setError('Error al conectar con el servidor. Asegúrese de que está ejecutándose.');
            console.error('Error:', err);
        }
    };

    const calcularRuta = async () => {
        if (!origen || !destino) {
            alert('Por favor seleccione origen y destino');
            return;
        }

        if (origen === destino) {
            alert('El origen y destino no pueden ser iguales');
            return;
        }

        setCargando(true);
        setError(null);

        try {
            const response = await fetch(
                `http://localhost:4567/api/dijkstra?origen=${origen}&destino=${destino}`
            );
            const data = await response.json();

            if (data.error) {
                setError(data.error);
                setResultado(null);
            } else {
                setResultado(data);
            }
        } catch (err) {
            setError('Error al calcular la ruta');
            console.error('Error:', err);
        } finally {
            setCargando(false);
        }
    };

    const getNombreNodo = (id) => {
        if (!grafoData) return id;
        const nodo = grafoData.nodos.find(n => n.id === id);
        return nodo ? nodo.nombre : id;
    };

    const getPosNodo = (id) => {
        if (!grafoData) return { x: 0, y: 0 };
        const nodo = grafoData.nodos.find(n => n.id === id);
        return nodo ? { x: nodo.x, y: nodo.y } : { x: 0, y: 0 };
    };

    const dibujarGrafo = () => {
        const canvas = canvasRef.current;
        if (!canvas || !grafoData) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        // Dibujar todas las conexiones en gris claro
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;

        grafoData.aristas.forEach(arista => {
            const from = getPosNodo(arista.origen);
            const to = getPosNodo(arista.destino);

            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
            ctx.stroke();

            // Etiqueta de costo
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(midX - 12, midY - 10, 24, 20);
            ctx.fillStyle = '#64748b';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(arista.costo, midX, midY + 4);
        });

        // Dibujar ruta resaltada si existe
        if (resultado && resultado.ruta && resultado.ruta.length > 1) {
            // Línea principal de la ruta
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            for (let i = 0; i < resultado.ruta.length - 1; i++) {
                const from = getPosNodo(resultado.ruta[i]);
                const to = getPosNodo(resultado.ruta[i + 1]);

                ctx.beginPath();
                ctx.moveTo(from.x, from.y);
                ctx.lineTo(to.x, to.y);
                ctx.stroke();
            }

            // Línea animada sobre la ruta
            ctx.strokeStyle = '#60a5fa';
            ctx.lineWidth = 4;
            ctx.setLineDash([10, 10]);

            for (let i = 0; i < resultado.ruta.length - 1; i++) {
                const from = getPosNodo(resultado.ruta[i]);
                const to = getPosNodo(resultado.ruta[i + 1]);

                ctx.beginPath();
                ctx.moveTo(from.x, from.y);
                ctx.lineTo(to.x, to.y);
                ctx.stroke();
            }
            ctx.setLineDash([]);

            // Dibujar flechas de dirección en la ruta
            ctx.fillStyle = '#3b82f6';
            for (let i = 0; i < resultado.ruta.length - 1; i++) {
                const from = getPosNodo(resultado.ruta[i]);
                const to = getPosNodo(resultado.ruta[i + 1]);

                const midX = (from.x + to.x) / 2;
                const midY = (from.y + to.y) / 2;
                const angle = Math.atan2(to.y - from.y, to.x - from.x);

                ctx.save();
                ctx.translate(midX, midY);
                ctx.rotate(angle);
                ctx.beginPath();
                ctx.moveTo(-8, -6);
                ctx.lineTo(0, 0);
                ctx.lineTo(-8, 6);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
        }

        // Dibujar nodos
        grafoData.nodos.forEach(nodo => {
            const isInRoute = resultado?.ruta?.includes(nodo.id);
            const isOrigen = nodo.id === origen;
            const isDestino = nodo.id === destino;

            // Círculo del nodo
            ctx.beginPath();
            ctx.arc(nodo.x, nodo.y, 28, 0, 2 * Math.PI);

            if (isOrigen) {
                ctx.fillStyle = '#10b981';
            } else if (isDestino) {
                ctx.fillStyle = '#ef4444';
            } else if (isInRoute) {
                ctx.fillStyle = '#3b82f6';
            } else {
                ctx.fillStyle = '#ffffff';
            }
            ctx.fill();

            ctx.strokeStyle = isInRoute ? '#2563eb' : '#94a3b8';
            ctx.lineWidth = isInRoute ? 3 : 2;
            ctx.stroke();

            // Sombra para nodos importantes
            if (isOrigen || isDestino) {
                ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
                ctx.shadowBlur = 10;
                ctx.shadowOffsetX = 2;
                ctx.shadowOffsetY = 2;
                ctx.arc(nodo.x, nodo.y, 28, 0, 2 * Math.PI);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.shadowBlur = 0;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 0;
            }

            // Texto del ID del nodo
            ctx.fillStyle = (isOrigen || isDestino || isInRoute) ? '#ffffff' : '#1e293b';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(nodo.id, nodo.x, nodo.y);

            // Nombre del nodo debajo
            ctx.fillStyle = '#1e293b';
            ctx.font = '11px sans-serif';
            const maxWidth = 120;
            const lines = wrapText(ctx, nodo.nombre, maxWidth);
            lines.forEach((line, index) => {
                ctx.fillText(line, nodo.x, nodo.y + 45 + (index * 12));
            });
        });
    };

    const wrapText = (ctx, text, maxWidth) => {
        const words = text.split(' ');
        const lines = [];
        let currentLine = words[0];

        for (let i = 1; i < words.length; i++) {
            const word = words[i];
            const width = ctx.measureText(currentLine + " " + word).width;
            if (width < maxWidth) {
                currentLine += " " + word;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        }
        lines.push(currentLine);
        return lines;
    };

    // Iconos SVG como componentes
    const NavigationIcon = () => (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
    );

    const MapPinIcon = () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    );

    const ClockIcon = () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );

    const RouteIcon = () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
    );

    if (error && !grafoData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center">
                <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
                    <div className="text-red-600 text-center">
                        <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <h2 className="text-xl font-bold mb-2">Error de Conexión</h2>
                        <p className="text-gray-600 mb-4">{error}</p>
                        <button
                            onClick={cargarGrafo}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
                        >
                            Reintentar
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!grafoData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600">Cargando datos del campus...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="text-blue-600">
                            <NavigationIcon />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">
                                Sistema de Rutas Campus Universitario San Marcos
                            </h1>
                            <p className="text-sm text-gray-600">Algoritmo de Dijkstra - Optimización de Rutas de Buses Eléctricos</p>
                        </div>
                    </div>

                    {/* Controles */}
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                        <div>
                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <span className="text-green-600">
                  <MapPinIcon />
                </span>
                                Nodo de Origen
                            </label>
                            <select
                                value={origen}
                                onChange={(e) => setOrigen(e.target.value)}
                                className="w-full p-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-sm"
                            >
                                {grafoData.nodos.map(nodo => (
                                    <option key={nodo.id} value={nodo.id}>
                                        {nodo.id} - {nodo.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <span className="text-red-600">
                  <MapPinIcon />
                </span>
                                Nodo de Destino
                            </label>
                            <select
                                value={destino}
                                onChange={(e) => setDestino(e.target.value)}
                                className="w-full p-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-sm"
                            >
                                {grafoData.nodos.map(nodo => (
                                    <option key={nodo.id} value={nodo.id}>
                                        {nodo.id} - {nodo.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-end">
                            <button
                                onClick={calcularRuta}
                                disabled={cargando}
                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                            >
                                {cargando ? (
                                    <>
                                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                        Calculando...
                                    </>
                                ) : (
                                    <>
                                        <RouteIcon />
                                        Calcular Ruta
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                            <p className="text-red-700 font-semibold">{error}</p>
                        </div>
                    )}
                </div>

                {/* Contenido Principal */}
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Mapa */}
                    <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">Mapa de Rutas del Campus</h2>
                        <div className="border-2 border-gray-200 rounded-lg overflow-hidden bg-slate-50">
                            <canvas ref={canvasRef} width={800} height={600} />
                        </div>
                        <div className="mt-4 flex gap-6 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-green-500 border-2 border-green-600"></div>
                                <span className="text-gray-700">Nodo Origen</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-red-500 border-2 border-red-600"></div>
                                <span className="text-gray-700">Nodo Destino</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-1 bg-blue-500 rounded"></div>
                                <span className="text-gray-700">Ruta Óptima</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-blue-500 border-2 border-blue-600"></div>
                                <span className="text-gray-700">En Ruta</span>
                            </div>
                        </div>
                    </div>

                    {/* Panel de Resultados */}
                    <div className="space-y-6">
                        {resultado && (
                            <>
                                <div className="bg-white rounded-lg shadow-lg p-6">
                                    <h3 className="text-lg font-bold text-gray-800 mb-4">Resultado del Cálculo</h3>

                                    {resultado.costoTotal !== Infinity && resultado.costoTotal !== null ? (
                                        <>
                                            <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-500 p-4 mb-4 rounded-r-lg">
                                                <div className="flex items-center gap-2 mb-2">
                          <span className="text-blue-600">
                            <ClockIcon />
                          </span>
                                                    <span className="font-semibold text-gray-700">Tiempo Total de Viaje</span>
                                                </div>
                                                <div className="text-4xl font-bold text-blue-600">
                                                    {resultado.costoTotal} <span className="text-xl">min</span>
                                                </div>
                                            </div>

                                            <div className="mb-4">
                                                <div className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                                    </svg>
                                                    Ruta a seguir:
                                                </div>
                                                <div className="space-y-2">
                                                    {resultado.ruta.map((nodo, idx) => (
                                                        <div key={idx} className="flex items-start gap-3">
                                                            <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1">
                                                                {idx + 1}
                                                            </div>
                                                            <div className="flex-1 bg-gradient-to-r from-gray-50 to-white p-3 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                                                                <div className="font-bold text-gray-800 text-base">{nodo}</div>
                                                                <div className="text-xs text-gray-600 mt-1">{getNombreNodo(nodo)}</div>
                                                            </div>
                                                            {idx < resultado.ruta.length - 1 && (
                                                                <div className="text-gray-400 flex-shrink-0 mt-2">
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                                    </svg>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                                <div className="text-sm text-gray-600 mb-2">
                                                    <strong>Paradas:</strong> {resultado.ruta.length} nodos
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <strong>Recorrido:</strong> {resultado.nombresRuta.join(' → ')}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
                                            <p className="text-red-700 font-semibold">No existe ruta entre los nodos seleccionados</p>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-white rounded-lg shadow-lg p-6">
                                    <h3 className="text-lg font-bold text-gray-800 mb-4">
                                        Distancias desde {origen}
                                    </h3>
                                    <div className="text-xs text-gray-500 mb-3">Tiempo mínimo a cada nodo del campus</div>
                                    <div className="space-y-2 max-h-96 overflow-y-auto">
                                        {Object.entries(resultado.distancias)
                                            .sort((a, b) => a[1] - b[1])
                                            .map(([nodo, dist]) => (
                                                <div
                                                    key={nodo}
                                                    className={`p-3 rounded-lg flex justify-between items-center transition-all ${
                                                        nodo === destino
                                                            ? 'bg-gradient-to-r from-blue-100 to-blue-50 border-2 border-blue-300 shadow-sm'
                                                            : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                                                    }`}
                                                >
                                                    <div>
                            <span className={`font-bold ${nodo === destino ? 'text-blue-800' : 'text-gray-800'}`}>
                              {nodo}
                            </span>
                                                        <div className="text-xs text-gray-600 mt-0.5">{getNombreNodo(nodo)}</div>
                                                    </div>
                                                    <div className="text-right">
                            <span className={`font-bold text-lg ${nodo === destino ? 'text-blue-600' : 'text-gray-700'}`}>
                              {dist === Infinity ? '∞' : dist}
                            </span>
                                                        {dist !== Infinity && <span className="text-xs text-gray-500 ml-1">min</span>}
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            </>
                        )}

                        {!resultado && (
                            <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                </svg>
                                <h3 className="text-lg font-semibold text-gray-700 mb-2">Sin Ruta Calculada</h3>
                                <p className="text-sm text-gray-500">Seleccione origen y destino, luego presione "Calcular Ruta"</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Renderizar la aplicación
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<DijkstraCampusApp />);