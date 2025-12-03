package com.campus.dijkstra;

import java.util.*;

public class Grafo {
    private Map<String, Nodo> nodos;
    private List<Arista> aristas;

    public Grafo() {
        this.nodos = new HashMap<>();
        this.aristas = new ArrayList<>();
    }

    public void agregarNodo(Nodo nodo) {
        nodos.put(nodo.getId(), nodo);
    }

    public void agregarArista(String origenId, String destinoId, int costo) {
        Nodo origen = nodos.get(origenId);
        Nodo destino = nodos.get(destinoId);

        if (origen != null && destino != null) {
            aristas.add(new Arista(origen, destino, costo));
            // Grafo no dirigido: agregar arista en ambas direcciones
            aristas.add(new Arista(destino, origen, costo));
        }
    }

    public Nodo getNodo(String id) {
        return nodos.get(id);
    }

    public Collection<Nodo> getTodosLosNodos() {
        return nodos.values();
    }

    public List<Arista> getAristasDesde(Nodo nodo) {
        List<Arista> aristasDesdeNodo = new ArrayList<>();
        for (Arista arista : aristas) {
            if (arista.getOrigen().equals(nodo)) {
                aristasDesdeNodo.add(arista);
            }
        }
        return aristasDesdeNodo;
    }

    public List<Arista> getTodasLasAristas() {
        return aristas;
    }

    public Map<String, Nodo> getNodos() {
        return nodos;
    }
}