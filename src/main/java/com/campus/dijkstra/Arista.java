package com.campus.dijkstra;

public class Arista {
    private Nodo origen;
    private Nodo destino;
    private int costo;

    public Arista(Nodo origen, Nodo destino, int costo) {
        this.origen = origen;
        this.destino = destino;
        this.costo = costo;
    }

    public Nodo getOrigen() {
        return origen;
    }

    public Nodo getDestino() {
        return destino;
    }

    public int getCosto() {
        return costo;
    }

    @Override
    public String toString() {
        return origen.getId() + " -> " + destino.getId() + " (costo: " + costo + ")";
    }
}