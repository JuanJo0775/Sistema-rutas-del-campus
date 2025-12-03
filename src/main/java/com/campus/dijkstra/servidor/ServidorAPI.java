package com.campus.dijkstra.servidor;

import com.campus.dijkstra.*;
import com.google.gson.Gson;
import spark.Spark;

import java.util.*;

import static spark.Spark.*;

public class ServidorAPI {
    private static Grafo grafo;
    private static Gson gson = new Gson();

    public static void iniciar() {
        // Configurar puerto
        port(4567);

        // Configurar carpeta de archivos estáticos
        staticFiles.location("/static");

        // Habilitar CORS
        before((request, response) -> {
            response.header("Access-Control-Allow-Origin", "*");
            response.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
            response.header("Access-Control-Allow-Headers", "Content-Type");
        });

        // Inicializar el grafo del campus
        inicializarGrafo();

        // Endpoint para obtener el grafo completo
        get("/api/grafo", (req, res) -> {
            res.type("application/json");
            Map<String, Object> resultado = new HashMap<>();
            resultado.put("nodos", grafo.getTodosLosNodos());
            resultado.put("aristas", obtenerAristasUnicas());
            return gson.toJson(resultado);
        });

        // Endpoint para calcular ruta más corta
        get("/api/dijkstra", (req, res) -> {
            res.type("application/json");
            String origen = req.queryParams("origen");
            String destino = req.queryParams("destino");

            if (origen == null || destino == null) {
                res.status(400);
                return gson.toJson(Map.of("error", "Parámetros origen y destino requeridos"));
            }

            ResultadoDijkstra resultado = DijkstraAlgoritmo.calcularRutaMasCorta(grafo, origen, destino);

            Map<String, Object> respuesta = new HashMap<>();
            respuesta.put("ruta", resultado.getRuta());
            respuesta.put("costoTotal", resultado.getCostoTotal());
            respuesta.put("distancias", resultado.getDistancias());

            // Agregar nombres de nodos en la ruta
            List<String> nombresRuta = new ArrayList<>();
            for (String nodoId : resultado.getRuta()) {
                Nodo nodo = grafo.getNodo(nodoId);
                nombresRuta.add(nodo.getNombre());
            }
            respuesta.put("nombresRuta", nombresRuta);

            return gson.toJson(respuesta);
        });

        System.out.println("Servidor iniciado en http://localhost:4567");
    }

    private static void inicializarGrafo() {
        grafo = new Grafo();

        // Crear nodos con posiciones (x, y) para visualización
        grafo.agregarNodo(new Nodo("EP", "Entrada Principal", 100, 300));
        grafo.agregarNodo(new Nodo("BC", "Biblioteca Central", 250, 200));
        grafo.agregarNodo(new Nodo("EI", "Edificio de Ingeniería", 400, 150));
        grafo.agregarNodo(new Nodo("CC", "Cafetería Central", 250, 350));
        grafo.agregarNodo(new Nodo("EC", "Edificio de Ciencias", 400, 350));
        grafo.agregarNodo(new Nodo("AP", "Auditorio Principal", 400, 500));
        grafo.agregarNodo(new Nodo("CD", "Centro Deportivo", 600, 500));
        grafo.agregarNodo(new Nodo("EA", "Edificio de Administración", 100, 150));
        grafo.agregarNodo(new Nodo("LA", "Laboratorios", 600, 150));
        grafo.agregarNodo(new Nodo("RE", "Residencias Estudiantiles", 700, 350));

        // Agregar aristas según el documento (costos en minutos)
        grafo.agregarArista("EP", "BC", 4);
        grafo.agregarArista("EP", "CC", 5);
        grafo.agregarArista("EP", "EA", 6);
        grafo.agregarArista("BC", "EI", 3);
        grafo.agregarArista("BC", "CC", 2);
        grafo.agregarArista("CC", "EI", 4);
        grafo.agregarArista("CC", "AP", 3);
        grafo.agregarArista("CC", "EC", 4);
        grafo.agregarArista("EI", "LA", 5);
        grafo.agregarArista("EI", "EC", 3);
        grafo.agregarArista("EC", "EA", 4);
        grafo.agregarArista("EC", "AP", 5);
        grafo.agregarArista("EC", "RE", 6);
        grafo.agregarArista("AP", "CD", 4);
        grafo.agregarArista("CD", "RE", 3);
        grafo.agregarArista("LA", "RE", 5);
    }

    private static List<Map<String, Object>> obtenerAristasUnicas() {
        List<Map<String, Object>> aristasUnicas = new ArrayList<>();
        Set<String> aristasVistas = new HashSet<>();

        for (Arista arista : grafo.getTodasLasAristas()) {
            String key1 = arista.getOrigen().getId() + "-" + arista.getDestino().getId();
            String key2 = arista.getDestino().getId() + "-" + arista.getOrigen().getId();

            if (!aristasVistas.contains(key1) && !aristasVistas.contains(key2)) {
                Map<String, Object> aristaData = new HashMap<>();
                aristaData.put("origen", arista.getOrigen().getId());
                aristaData.put("destino", arista.getDestino().getId());
                aristaData.put("costo", arista.getCosto());
                aristasUnicas.add(aristaData);
                aristasVistas.add(key1);
            }
        }

        return aristasUnicas;
    }

    public static void detener() {
        Spark.stop();
    }
}