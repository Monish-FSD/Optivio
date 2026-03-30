package com.optivio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class OptivioApplication {

    public static void main(String[] args) {
        SpringApplication.run(OptivioApplication.class, args);
        System.out.println("🔥 Optivio Backend Server is Running on port 8080! 🔥");
    }

}
