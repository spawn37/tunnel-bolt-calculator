import React, { useState } from 'react';
import { Calculator, FileText, Download } from 'lucide-react';

const TunnelBoltCalculator = () => {
  const [inputs, setInputs] = useState({
    profundidad: 800,
    pesoEspecifico: 27,
    relacionK: 1.6,
    resistenciaRoca: 100,
    basetunel: 6,
    alturatunel: 6,
    longitudTunel: 300,
    diametroPerno: 19,
    fyPerno: 5270,
    longitudPerno: 2.0,
    factorSeguridad: 2
  });

  const [results, setResults] = useState(null);
  const [showGraphs, setShowGraphs] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInputs(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
  };

  const calcular = () => {
    const { profundidad, pesoEspecifico, relacionK, resistenciaRoca, 
            basetunel, alturatunel, longitudTunel, diametroPerno, 
            fyPerno, longitudPerno, factorSeguridad } = inputs;

    // a) Tensiones principales
    const sigmaV = (pesoEspecifico * profundidad) / 1000; // MPa
    const sigmaH = relacionK * sigmaV;
    const sigma1 = Math.max(sigmaH, sigmaV);
    const sigma2 = Math.min(sigmaH, sigmaV);
    const sigmaMax = 3 * sigma1 - sigma2;

    // b) Carga del macizo rocoso
    const r = basetunel / 2;
    const areaCirculo = Math.PI * r * r / 2;
    const areaRectangulo = (basetunel * alturatunel) / 2;
    const piA2 = areaCirculo + areaRectangulo;
    const a = Math.sqrt(piA2 / Math.PI);
    
    const rfSobreA = 0.49 + 1.25 * (sigmaMax / resistenciaRoca);
    const rf = rfSobreA * a;
    const sobreExcavacion = rf - a;

    const areaAnillo = Math.PI * (rf * rf - a * a);
    const volumenM3 = areaAnillo;
    const densidad = pesoEspecifico * 1000 / 9.81; // kg/m³
    const masaTotal = volumenM3 * densidad / 1000; // toneladas
    const wCuartoAnillo = masaTotal / 4; // ton/m

    // c) Capacidad portante del perno
    const areaPerno = (Math.PI * Math.pow(diametroPerno / 10, 2)) / 4; // cm²
    const t1 = areaPerno * fyPerno / 1000; // toneladas

    // e) Esfuerzo de adherencia
    const tauMin = (diametroPerno / 10 * fyPerno) / (4 * longitudPerno * 100);

    // f) Número de pernos
    const pernosPorMetro = Math.ceil((factorSeguridad * wCuartoAnillo) / t1);
    const pernosTotales = pernosPorMetro * longitudTunel;

    // g) Pattern de diseño
    const densidadPernos = pernosTotales / (basetunel * longitudTunel);
    const espaciamiento = Math.sqrt(1 / densidadPernos);

    setResults({
      sigma1: sigma1.toFixed(2),
      sigma2: sigma2.toFixed(2),
      sigmaMax: sigmaMax.toFixed(2),
      a: a.toFixed(3),
      rf: rf.toFixed(3),
      sobreExcavacion: sobreExcavacion.toFixed(3),
      areaAnillo: areaAnillo.toFixed(2),
      masaTotal: masaTotal.toFixed(2),
      wCuartoAnillo: wCuartoAnillo.toFixed(2),
      t1: t1.toFixed(2),
      tauMin: tauMin.toFixed(2),
      pernosPorMetro: pernosPorMetro,
      pernosTotales: pernosTotales,
      densidadPernos: densidadPernos.toFixed(4),
      espaciamiento: espaciamiento.toFixed(2)
    });

    setShowGraphs(true);
  };

  const PatternGraph = () => {
    if (!results) return null;
    
    const size = 300;
    const scale = size / inputs.basetunel;
    const spacing = parseFloat(results.espaciamiento) * scale;
    
    const bolts = [];
    for (let x = spacing / 2; x < size; x += spacing) {
      for (let y = spacing / 2; y < size; y += spacing) {
        bolts.push({ x, y });
      }
    }

    return (
      <div className="bg-white p-4 rounded-lg border border-gray-300">
        <h4 className="font-semibold mb-2 text-center">Pattern de Pernos (Sección transversal)</h4>
        <svg width={size} height={size} className="border border-gray-400 mx-auto">
          <rect width={size} height={size} fill="#f0f0f0" stroke="#333" strokeWidth="2"/>
          {bolts.map((bolt, i) => (
            <circle key={i} cx={bolt.x} cy={bolt.y} r="4" fill="#dc2626"/>
          ))}
          <text x={size/2} y={size-10} textAnchor="middle" fontSize="12" fill="#666">
            {inputs.basetunel}m × {inputs.alturatunel}m
          </text>
        </svg>
        <p className="text-sm text-center mt-2 text-gray-600">
          Espaciamiento: {results.espaciamiento}m × {results.espaciamiento}m
        </p>
      </div>
    );
  };

  const LongitudinalGraph = () => {
    if (!results) return null;
    
    const width = 600;
    const height = 200;
    const scaleX = width / inputs.longitudTunel;
    const scaleY = height / inputs.basetunel;
    
    const anillos = 30; // Mostrar 30 anillos representativos
    const paso = inputs.longitudTunel / anillos;
    
    const bolts = [];
    const posicionesY = [0.9, 2.1, 3.9, 5.1];
    
    for (let i = 0; i < anillos; i++) {
      const x = (i * paso + paso/2) * scaleX;
      posicionesY.forEach(yPos => {
        bolts.push({ x, y: yPos * scaleY });
      });
    }

    return (
      <div className="bg-white p-4 rounded-lg border border-gray-300">
        <h4 className="font-semibold mb-2 text-center">Vista en Planta del Túnel</h4>
        <svg width={width} height={height} className="border border-gray-400 mx-auto">
          <rect width={width} height={height} fill="#f9f9f9" stroke="#333" strokeWidth="2"/>
          {bolts.map((bolt, i) => (
            <circle key={i} cx={bolt.x} cy={bolt.y} r="2.5" fill="#dc2626"/>
          ))}
          <text x={width/2} y={height-10} textAnchor="middle" fontSize="12" fill="#666">
            Longitud: {inputs.longitudTunel}m
          </text>
          <text x={10} y={height/2} fontSize="12" fill="#666" transform={`rotate(-90, 10, ${height/2})`}>
            Ancho: {inputs.basetunel}m
          </text>
        </svg>
        <p className="text-sm text-center mt-2 text-gray-600">
          Total: {results.pernosTotales} pernos ({results.pernosPorMetro} pernos/m)
        </p>
      </div>
    );
  };

  const exportarResultados = () => {
    if (!results) return;
    
    const texto = `
RESULTADOS DEL CÁLCULO DE PERNOS DE ANCLAJE
============================================

DATOS DE ENTRADA:
- Profundidad: ${inputs.profundidad} m
- Peso específico: ${inputs.pesoEspecifico} kN/m³
- Relación K: ${inputs.relacionK}
- Resistencia de roca: ${inputs.resistenciaRoca} MPa
- Sección túnel: ${inputs.basetunel}m × ${inputs.alturatunel}m
- Longitud túnel: ${inputs.longitudTunel} m
- Diámetro perno: ${inputs.diametroPerno} mm
- Fy perno: ${inputs.fyPerno} kg/cm²
- Longitud perno: ${inputs.longitudPerno} m
- Factor seguridad: ${inputs.factorSeguridad}

RESULTADOS:
a) Tensiones Principales:
   σ₁ = ${results.sigma1} MPa
   σ₂ = ${results.sigma2} MPa
   σₘₐₓ = ${results.sigmaMax} MPa

b) Carga del Macizo Rocoso:
   Radio equivalente a: ${results.a} m
   Radio de influencia Rf: ${results.rf} m
   Sobre-excavación: ${results.sobreExcavacion} m
   Área de anillo: ${results.areaAnillo} m²
   Carga (1/4 anillo): ${results.wCuartoAnillo} ton/m

c) Capacidad Portante:
   T₁ = ${results.t1} toneladas

d) Longitud de Pernos:
   Lp = ${inputs.longitudPerno} m

e) Esfuerzo de Adherencia:
   τₘᵢₙ = ${results.tauMin} kg/cm²

f) Número de Pernos:
   Pernos por metro: ${results.pernosPorMetro}
   Total pernos (${inputs.longitudTunel}m): ${results.pernosTotales}

g) Pattern de Diseño:
   Espaciamiento: ${results.espaciamiento}m × ${results.espaciamiento}m
   Densidad: ${results.densidadPernos} pernos/m²
`;
    
    const blob = new Blob([texto], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resultados_pernos_anclaje.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Calculator className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">
              Diseño de Pernos de Anclaje para Túneles
            </h1>
          </div>
          <p className="text-gray-600">
            Calculadora para el diseño de sistemas de soporte con pernos helicoidales
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Parámetros del Túnel</h2>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Profundidad (m)
                </label>
                <input
                  type="number"
                  name="profundidad"
                  value={inputs.profundidad}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Peso Específico (kN/m³)
                </label>
                <input
                  type="number"
                  name="pesoEspecifico"
                  value={inputs.pesoEspecifico}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Relación K (σₕ/σᵥ)
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="relacionK"
                  value={inputs.relacionK}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Resistencia Roca σcᵢ (MPa)
                </label>
                <input
                  type="number"
                  name="resistenciaRoca"
                  value={inputs.resistenciaRoca}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Base Túnel (m)
                  </label>
                  <input
                    type="number"
                    name="basetunel"
                    value={inputs.basetunel}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Altura Túnel (m)
                  </label>
                  <input
                    type="number"
                    name="alturatunel"
                    value={inputs.alturatunel}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Longitud Túnel (m)
                </label>
                <input
                  type="number"
                  name="longitudTunel"
                  value={inputs.longitudTunel}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Parámetros del Perno</h2>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Diámetro Perno (mm)
                </label>
                <input
                  type="number"
                  name="diametroPerno"
                  value={inputs.diametroPerno}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fy Perno (kg/cm²)
                </label>
                <input
                  type="number"
                  name="fyPerno"
                  value={inputs.fyPerno}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Longitud Perno (m)
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="longitudPerno"
                  value={inputs.longitudPerno}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Factor de Seguridad
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="factorSeguridad"
                  value={inputs.factorSeguridad}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <button
                onClick={calcular}
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-2"
              >
                <Calculator className="w-5 h-5" />
                Calcular
              </button>
            </div>
          </div>
        </div>

        {results && (
          <>
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-green-600" />
                  Resultados del Cálculo
                </h2>
                <button
                  onClick={exportarResultados}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  Exportar
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-blue-900 mb-2">a) Tensiones Principales</h3>
                    <p className="text-sm">σ₁ = <span className="font-bold">{results.sigma1} MPa</span></p>
                    <p className="text-sm">σ₂ = <span className="font-bold">{results.sigma2} MPa</span></p>
                    <p className="text-sm">σₘₐₓ = <span className="font-bold">{results.sigmaMax} MPa</span></p>
                  </div>

                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-green-900 mb-2">b) Carga del Macizo Rocoso</h3>
                    <p className="text-sm">Radio equivalente (a) = <span className="font-bold">{results.a} m</span></p>
                    <p className="text-sm">Radio influencia (Rf) = <span className="font-bold">{results.rf} m</span></p>
                    <p className="text-sm">Sobre-excavación = <span className="font-bold">{results.sobreExcavacion} m</span></p>
                    <p className="text-sm">Carga (1/4 anillo) = <span className="font-bold">{results.wCuartoAnillo} ton/m</span></p>
                  </div>

                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-purple-900 mb-2">c) Capacidad Portante del Perno</h3>
                    <p className="text-sm">T₁ = <span className="font-bold">{results.t1} toneladas</span></p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-orange-900 mb-2">d) Longitud de Pernos</h3>
                    <p className="text-sm">Lp = <span className="font-bold">{inputs.longitudPerno} m</span></p>
                  </div>

                  <div className="bg-red-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-red-900 mb-2">e) Esfuerzo de Adherencia</h3>
                    <p className="text-sm">τₘᵢₙ = <span className="font-bold">{results.tauMin} kg/cm²</span></p>
                  </div>

                  <div className="bg-indigo-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-indigo-900 mb-2">f) Número de Pernos</h3>
                    <p className="text-sm">Pernos por metro = <span className="font-bold">{results.pernosPorMetro}</span></p>
                    <p className="text-sm">Total pernos = <span className="font-bold">{results.pernosTotales}</span></p>
                  </div>

                  <div className="bg-teal-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-teal-900 mb-2">g) Pattern de Diseño</h3>
                    <p className="text-sm">Espaciamiento = <span className="font-bold">{results.espaciamiento}m × {results.espaciamiento}m</span></p>
                    <p className="text-sm">Densidad = <span className="font-bold">{results.densidadPernos} pernos/m²</span></p>
                  </div>
                </div>
              </div>
            </div>

            {showGraphs && (
              <div className="grid md:grid-cols-2 gap-6">
                <PatternGraph />
                <LongitudinalGraph />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TunnelBoltCalculator;