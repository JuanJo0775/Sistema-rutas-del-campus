package com.campus.dijkstra;

import java.util.List;
import java.util.Map;

public class ResultadoDijkstra {
    private Map<String, Integer> distancias;
    private Map<String, String> predecesores;
    private List<String> ruta;
    private int costoTotal;

    public ResultadoDijkstra(Map<String, Integer> distancias,
                             Map<String, String> predecesores,
                             List<String> ruta,
                             int costoTotal) {
        this.distancias = distancias;
        this.predecesores = predecesores;
        this.ruta = ruta;
        this.costoTotal = costoTotal;
    }

    public Map<String, Integer> getDistancias() {
        return distancias;
    }

    public Map<String, String> getPredecesores() {
        return predecesores;
    }

    public List<String> getRuta() {
        return ruta;
    }

    public int getCostoTotal() {
        return costoTotal;
    }
}