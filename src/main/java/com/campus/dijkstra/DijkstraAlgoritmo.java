package com.campus.dijkstra;

import java.util.*;

public class DijkstraAlgoritmo {

    public static ResultadoDijkstra calcularRutaMasCorta(Grafo grafo, String origenId, String destinoId) {
        Map<String, Integer> distancias = new HashMap<>();
        Map<String, String> predecesores = new HashMap<>();
        Set<String> visitados = new HashSet<>();
        PriorityQueue<NodoDistancia> colaPrioridad = new PriorityQueue<>();

        // Inicializar distancias
        for (Nodo nodo : grafo.getTodosLosNodos()) {
            distancias.put(nodo.getId(), Integer.MAX_VALUE);
            predecesores.put(nodo.getId(), null);
        }
        distancias.put(origenId, 0);
        colaPrioridad.add(new NodoDistancia(origenId, 0));

        // Algoritmo de Dijkstra
        while (!colaPrioridad.isEmpty()) {
            NodoDistancia actual = colaPrioridad.poll();
            String actualId = actual.nodoId;

            if (visitados.contains(actualId)) {
                continue;
            }
            visitados.add(actualId);

            // Si llegamos al destino, podemos terminar
            if (actualId.equals(destinoId)) {
                break;
            }

            Nodo nodoActual = grafo.getNodo(actualId);
            List<Arista> aristasVecinas = grafo.getAristasDesde(nodoActual);

            for (Arista arista : aristasVecinas) {
                String vecinoId = arista.getDestino().getId();

                if (!visitados.contains(vecinoId)) {
                    int nuevaDistancia = distancias.get(actualId) + arista.getCosto();

                    if (nuevaDistancia < distancias.get(vecinoId)) {
                        distancias.put(vecinoId, nuevaDistancia);
                        predecesores.put(vecinoId, actualId);
                        colaPrioridad.add(new NodoDistancia(vecinoId, nuevaDistancia));
                    }
                }
            }
        }

        // Reconstruir la ruta
        List<String> ruta = reconstruirRuta(predecesores, origenId, destinoId);
        int costoTotal = distancias.get(destinoId);

        return new ResultadoDijkstra(distancias, predecesores, ruta, costoTotal);
    }

    private static List<String> reconstruirRuta(Map<String, String> predecesores,
                                                String origen, String destino) {
        List<String> ruta = new ArrayList<>();
        String actual = destino;

        while (actual != null) {
            ruta.add(0, actual);
            actual = predecesores.get(actual);
        }

        // Si la ruta no comienza con el origen, no hay camino
        if (ruta.isEmpty() || !ruta.get(0).equals(origen)) {
            return new ArrayList<>();
        }

        return ruta;
    }

    // Clase interna para la cola de prioridad
    private static class NodoDistancia implements Comparable<NodoDistancia> {
        String nodoId;
        int distancia;

        NodoDistancia(String nodoId, int distancia) {
            this.nodoId = nodoId;
            this.distancia = distancia;
        }

        @Override
        public int compareTo(NodoDistancia otro) {
            return Integer.compare(this.distancia, otro.distancia);
        }
    }
}