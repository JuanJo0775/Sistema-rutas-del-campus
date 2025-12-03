package com.campus.dijkstra;

import com.campus.dijkstra.servidor.ServidorAPI;

public class Main {
    public static void main(String[] args) {
        System.out.println("==============================================");
        System.out.println("Sistema de Rutas de Bus - Campus Universitario");
        System.out.println("==============================================");

        // Iniciar servidor web
        ServidorAPI.iniciar();

        System.out.println("\nAbra su navegador en: http://localhost:4567");
        System.out.println("Presione Ctrl+C para detener el servidor");
    }
}